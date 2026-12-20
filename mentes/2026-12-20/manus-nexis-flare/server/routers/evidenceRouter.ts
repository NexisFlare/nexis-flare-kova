import { TRPCError } from "@trpc/server";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../_core/trpc";
import { createEvidenceFile, deleteEvidenceFile, getEvidenceFilesByOwner, getSharedEvidenceFile, updateEvidenceFile } from "../db";
import { storagePut } from "../storage";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["application/pdf", "application/json", "text/plain", "text/markdown", "text/csv", "image/png", "image/jpeg", "image/webp"] as const;
const uploadInput = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().max(5000).optional(),
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.enum(ALLOWED_MIME_TYPES),
  base64: z.string().min(1).max(7_500_000),
});

function decodeBase64Payload(value: string): Buffer {
  const payload = value.includes(",") ? value.slice(value.indexOf(",") + 1) : value;
  if (!/^[A-Za-z0-9+/\s]+=*$/.test(payload)) throw new TRPCError({ code: "BAD_REQUEST", message: "Érvénytelen fájltartalom." });
  const bytes = Buffer.from(payload, "base64");
  if (bytes.length === 0 || bytes.length > MAX_BYTES) throw new TRPCError({ code: "BAD_REQUEST", message: "A fájl mérete 1 bájt és 5 MB között lehet." });
  return bytes;
}

function safeFileName(fileName: string) {
  return fileName.replace(/[^a-zA-Z0-9._-]/g, "-").slice(0, 180) || "evidence";
}

export const evidenceRouter = router({
  upload: protectedProcedure.input(uploadInput).mutation(async ({ input, ctx }) => {
    const bytes = decodeBase64Payload(input.base64);
    const sha256 = createHash("sha256").update(bytes).digest("hex");
    const key = `evidence/${ctx.user.id}/${randomUUID()}-${safeFileName(input.fileName)}`;
    const stored = await storagePut(key, bytes, input.mimeType);
    const record = await createEvidenceFile({ ownerId: ctx.user.id, title: input.title, description: input.description || null, originalName: input.fileName, mimeType: input.mimeType, sizeBytes: bytes.length, storageKey: stored.key, storageUrl: stored.url, sha256, visibility: "private", shareToken: null, revoked: 0 });
    if (!record) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "A bizonyíték mentése nem sikerült." });
    return record;
  }),
  mine: protectedProcedure.query(({ ctx }) => getEvidenceFilesByOwner(ctx.user.id)),
  share: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input, ctx }) => {
    const token = randomUUID().replace(/-/g, "");
    const updated = await updateEvidenceFile(input.id, ctx.user.id, { visibility: "shared", shareToken: token, revoked: 0 });
    if (!updated || updated.ownerId !== ctx.user.id) throw new TRPCError({ code: "NOT_FOUND", message: "A bizonyíték nem található." });
    return { id: updated.id, token, shareUrl: `/evidence/share/${token}` };
  }),
  revokeShare: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input, ctx }) => {
    const updated = await updateEvidenceFile(input.id, ctx.user.id, { visibility: "private", shareToken: null, revoked: 1 });
    if (!updated || updated.ownerId !== ctx.user.id) throw new TRPCError({ code: "NOT_FOUND", message: "A bizonyíték nem található." });
    return { success: true } as const;
  }),
  remove: protectedProcedure.input(z.object({ id: z.number().int().positive() })).mutation(async ({ input, ctx }) => {
    const existing = await getEvidenceFilesByOwner(ctx.user.id);
    if (!existing.some((file) => file.id === input.id)) throw new TRPCError({ code: "NOT_FOUND", message: "A bizonyíték nem található." });
    await deleteEvidenceFile(input.id, ctx.user.id);
    return { success: true } as const;
  }),
  shared: publicProcedure.input(z.object({ token: z.string().regex(/^[a-f0-9]{32}$/) })).query(async ({ input }) => {
    const record = await getSharedEvidenceFile(input.token);
    if (!record) return null;
    return { id: record.id, title: record.title, description: record.description, originalName: record.originalName, mimeType: record.mimeType, sizeBytes: record.sizeBytes, storageUrl: record.storageUrl, sha256: record.sha256, createdAt: record.createdAt };
  }),
});
