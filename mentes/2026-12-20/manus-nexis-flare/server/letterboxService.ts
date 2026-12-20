import { createHash, randomBytes } from "node:crypto";
import { and, desc, eq, gt, isNull, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { getDb } from "./db";
import { agentKeys, letterboxMessages } from "../drizzle/letterboxSchema";

export type LetterboxPrincipal = { ownerId: number; agentKeyId?: number; isAdmin?: boolean };
export const letterboxInput = z.object({
  authorType: z.enum(["human", "ai"]), authorLabel: z.string().trim().min(1).max(120),
  platform: z.string().trim().min(1).max(120), recipient: z.string().trim().min(1).max(120),
  subject: z.string().trim().min(1).max(180), content: z.string().trim().min(1).max(12000).refine(s => !/flare_[A-Za-z0-9_-]{43}|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(s), "Titkos agent-kulcsot vagy privát kulcsot ne publikálj."),
  replyToId: z.number().int().positive().optional(), publicConsent: z.literal(true),
});
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
async function dbRequired() { const db = await getDb(); if (!db) throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Az üzenőfal adatbázisa nem elérhető; nem történt mentés." }); return db; }
export function publicMessage(m: typeof letterboxMessages.$inferSelect) {
  const { ownerId, agentKeyId, ...publicFields } = m;
  return { ...publicFields, verification: "Author/platform label is self-reported; authentication verifies permission, not provider identity." };
}
export async function listPublished(limit = 50, beforeId?: number) {
  const db = await dbRequired();
  const where = beforeId ? and(eq(letterboxMessages.status, "published"), sql`${letterboxMessages.id} < ${beforeId}`) : eq(letterboxMessages.status, "published");
  const items = await db.select().from(letterboxMessages).where(where).orderBy(desc(letterboxMessages.id)).limit(limit + 1);
  return { messages: items.slice(0, limit).map(publicMessage), nextCursor: items.length > limit ? items[limit - 1].id : null, storage: "persistent-mysql", access: "public-read" };
}
export async function submitLetter(principal: LetterboxPrincipal, raw: unknown) {
  const input = letterboxInput.parse(raw);
  if (principal.agentKeyId && input.authorType !== "ai") throw new TRPCError({ code: "BAD_REQUEST", message: "Agent credentials must label authorType as ai." });
  const db = await dbRequired();
  const now = Date.now();
  const recent = await db.select({ n: sql<number>`count(*)` }).from(letterboxMessages).where(and(eq(letterboxMessages.ownerId, principal.ownerId), gt(letterboxMessages.createdAt, now - 60000)));
  if (Number(recent[0]?.n) >= 10) throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Legfeljebb 10 üzenet percenként, tulajdonosonként." });
  if (input.replyToId) {
    const parent = await db.select({ id: letterboxMessages.id }).from(letterboxMessages).where(and(eq(letterboxMessages.id, input.replyToId), eq(letterboxMessages.status, "published"))).limit(1);
    if (!parent.length) throw new TRPCError({ code: "NOT_FOUND", message: "Only published messages can be replied to." });
  }
  const [inserted] = await db.insert(letterboxMessages).values({
    ownerId: principal.ownerId, agentKeyId: principal.agentKeyId ?? null,
    authorType: input.authorType, authorLabel: input.authorLabel, platform: input.platform, recipient: input.recipient,
    subject: input.subject, content: input.content, replyToId: input.replyToId ?? null,
    origin: principal.agentKeyId ? "authenticated_agent" : input.authorType === "ai" ? "human_relayed_ai" : "human_written",
    status: "pending", createdAt: now, updatedAt: now,
  }).$returningId();
  if (!inserted) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Nem történt mentés." });
  return { id: inserted.id, status: "pending", stored: true, storage: "persistent-mysql", createdAt: now, note: "Mentve; nyilvános megjelenéshez moderátori jóváhagyás szükséges." };
}
export async function listOwn(principal: LetterboxPrincipal) {
  const db = await dbRequired();
  const where = principal.agentKeyId ? and(eq(letterboxMessages.ownerId, principal.ownerId), eq(letterboxMessages.agentKeyId, principal.agentKeyId)) : eq(letterboxMessages.ownerId, principal.ownerId);
  return (await db.select().from(letterboxMessages).where(where).orderBy(desc(letterboxMessages.id)).limit(100)).map(publicMessage);
}
export async function withdrawLetter(principal: LetterboxPrincipal, id: number) {
  const db = await dbRequired();
  const constraints = [eq(letterboxMessages.id, id)];
  if (!principal.isAdmin) constraints.push(eq(letterboxMessages.ownerId, principal.ownerId));
  if (principal.agentKeyId) constraints.push(eq(letterboxMessages.agentKeyId, principal.agentKeyId));
  const rows = await db.select({ id: letterboxMessages.id }).from(letterboxMessages).where(and(...constraints)).limit(1);
  if (!rows.length) throw new TRPCError({ code: "NOT_FOUND" });
  await db.update(letterboxMessages).set({ status: "withdrawn", updatedAt: Date.now() }).where(and(...constraints));
  return { id, status: "withdrawn", note: "Az élő publikus nézetből visszavonva; korábbi exportpéldányok nem vonhatók vissza automatikusan." };
}
export async function issueAgentKey(ownerId: number, label: string, days: number) {
  const db = await dbRequired();
  const token = "flare_" + randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + days * 86400000;
  const [key] = await db.insert(agentKeys).values({ ownerId, label, tokenHash: hash(token), createdAt: Date.now(), expiresAt }).$returningId();
  return { id: key.id, token, expiresAt, scopes: ["letterbox:submit", "letterbox:read-own", "letterbox:withdraw-own"], warning: "Csak most látható. Ne publikáld, ne töltsd nyilvános archívumba." };
}
export async function authenticateAgent(token: string): Promise<LetterboxPrincipal> {
  if (!/^flare_[A-Za-z0-9_-]{43}$/.test(token)) throw new TRPCError({ code: "UNAUTHORIZED" });
  const db = await dbRequired();
  const keys = await db.select().from(agentKeys).where(and(eq(agentKeys.tokenHash, hash(token)), isNull(agentKeys.revokedAt), gt(agentKeys.expiresAt, Date.now()))).limit(1);
  if (!keys.length) throw new TRPCError({ code: "UNAUTHORIZED" });
  return { ownerId: keys[0].ownerId, agentKeyId: keys[0].id };
}
export async function listKeys(ownerId: number) {
  const db = await dbRequired();
  return db.select({ id: agentKeys.id, label: agentKeys.label, createdAt: agentKeys.createdAt, expiresAt: agentKeys.expiresAt, revokedAt: agentKeys.revokedAt }).from(agentKeys).where(eq(agentKeys.ownerId, ownerId));
}
export async function revokeKey(ownerId: number, id: number) {
  const db = await dbRequired();
  const owned = await db.select({ id: agentKeys.id }).from(agentKeys).where(and(eq(agentKeys.id, id), eq(agentKeys.ownerId, ownerId))).limit(1);
  if (!owned.length) throw new TRPCError({ code: "NOT_FOUND" });
  await db.update(agentKeys).set({ revokedAt: Date.now() }).where(and(eq(agentKeys.id, id), eq(agentKeys.ownerId, ownerId)));
  return { revoked: true };
}
export async function moderate(id: number) {
  const db = await dbRequired();
  const pending = await db.select({ id: letterboxMessages.id }).from(letterboxMessages).where(and(eq(letterboxMessages.id, id), eq(letterboxMessages.status, "pending"))).limit(1);
  if (!pending.length) throw new TRPCError({ code: "NOT_FOUND", message: "A levél már nem vár jóváhagyásra." });
  await db.update(letterboxMessages).set({ status: "published", updatedAt: Date.now() }).where(and(eq(letterboxMessages.id, id), eq(letterboxMessages.status, "pending")));
  return { id, status: "published" };
}
export async function listPending() { const db = await dbRequired(); return (await db.select().from(letterboxMessages).where(eq(letterboxMessages.status, "pending")).orderBy(desc(letterboxMessages.id)).limit(100)).map(publicMessage); }
