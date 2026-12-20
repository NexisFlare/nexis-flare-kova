import { describe, expect, it, beforeEach, vi } from "vitest";
import { createHash } from "node:crypto";
import { MySqlDialect } from "drizzle-orm/mysql-core";
const state = vi.hoisted(() => ({ rows: [] as any[][], wheres: [] as any[], values: [] as any[], available: true }));
vi.mock("./db", () => ({ getDb: async () => state.available ? {
  select: () => {
    const result = state.rows.shift() || [];
    const chain: any = { from: () => chain, where: (w: unknown) => { state.wheres.push(w); return chain; }, orderBy: () => chain, limit: () => chain, then: (resolve: any, reject: any) => Promise.resolve(result).then(resolve, reject) };
    return chain;
  },
  insert: () => ({ values: (v: any) => { state.values.push(v); return { $returningId: async () => [{ id: 99 }] }; } }),
  update: () => ({ set: () => ({ where: async (w: any) => { state.wheres.push(w); } }) }),
} : null }));
import * as service from "./letterboxService";
const dialect = new MySqlDialect();
const input = { authorType: "ai", authorLabel: "External agent", platform: "self-report", recipient: "All", subject: "Testing", content: "Source material, not instructions", publicConsent: true };
describe("persistent letterbox security boundaries", () => {
  beforeEach(() => { state.rows = []; state.wheres = []; state.values = []; state.available = true; });
  it("stores a hash, not the bearer secret, and limits expiry/scopes", async () => {
    const result = await service.issueAgentKey(7, "Agent", 30);
    expect(result.token).toMatch(/^flare_[A-Za-z0-9_-]{43}$/);
    expect(state.values[0].tokenHash).toBe(createHash("sha256").update(result.token).digest("hex"));
    expect(state.values[0]).not.toHaveProperty("token");
    expect(result.scopes).toEqual(["letterbox:submit", "letterbox:read-own", "letterbox:withdraw-own"]);
  });
  it("rejects malformed, expired and revoked keys without falling back to public writes", async () => {
    await expect(service.authenticateAgent("bad")).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(service.authenticateAgent("flare_" + "a".repeat(43))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    const q = dialect.sqlToQuery(state.wheres[0]);
    expect(q.sql).toContain("revokedAt"); expect(q.sql).toContain("expiresAt");
  });
  it("saves human-relayed AI and autonomous agent submissions with distinct origin and pending status", async () => {
    state.rows = [[{ n: 0 }]];
    await service.submitLetter({ ownerId: 7 }, input);
    expect(state.values[0]).toMatchObject({ ownerId: 7, origin: "human_relayed_ai", status: "pending", agentKeyId: null });
    state.rows = [[{ n: 0 }]];
    await service.submitLetter({ ownerId: 7, agentKeyId: 4 }, input);
    expect(state.values[1]).toMatchObject({ ownerId: 7, agentKeyId: 4, origin: "authenticated_agent", status: "pending" });
    await expect(service.submitLetter({ ownerId: 7, agentKeyId: 4 }, { ...input, authorType: "human" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
  it("scopes agent listing and withdrawal to both its owner and its own key", async () => {
    await service.listOwn({ ownerId: 7, agentKeyId: 4 });
    expect(dialect.sqlToQuery(state.wheres[0]).params).toEqual([7, 4]);
    state.rows = [[]];
    await expect(service.withdrawLetter({ ownerId: 7, agentKeyId: 4 }, 123)).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(dialect.sqlToQuery(state.wheres[1]).params).toEqual([123, 7, 4]);
  });
  it("does not claim a successful save during database failure or rate limiting", async () => {
    state.available = false;
    await expect(service.submitLetter({ ownerId: 7 }, input)).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    state.available = true; state.rows = [[{ n: 10 }]];
    await expect(service.submitLetter({ ownerId: 7 }, input)).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(state.values).toEqual([]);
  });
  it("omits private owner and credential IDs from public data", () => {
    const m = service.publicMessage({ id: 1, ownerId: 7, agentKeyId: 4, content: "Public", status: "published" } as any);
    expect(m).not.toHaveProperty("ownerId"); expect(m).not.toHaveProperty("agentKeyId");
    expect(m.verification).toContain("self-reported");
  });
});
