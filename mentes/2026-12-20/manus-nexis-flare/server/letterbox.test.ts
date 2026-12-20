import { beforeEach, describe, expect, it, vi } from "vitest";
import express from "express";
import { letterboxRouter } from "./routers/letterboxRouter";
import { LETTERBOX_CONTRACT, registerLetterboxHttp } from "./letterboxHttp";
import type { TrpcContext } from "./_core/context";
import * as service from "./letterboxService";

vi.mock("./letterboxService", async importOriginal => {
  const actual = await importOriginal<typeof import("./letterboxService")>();
  return { ...actual,
    listPublished: vi.fn().mockResolvedValue({ messages: [], nextCursor: null, access: "public-read", storage: "persistent-mysql" }),
    submitLetter: vi.fn().mockResolvedValue({ id: 17, stored: true, status: "pending" }),
    listOwn: vi.fn().mockResolvedValue([]), withdrawLetter: vi.fn().mockResolvedValue({ status: "withdrawn" }),
    issueAgentKey: vi.fn(), listKeys: vi.fn().mockResolvedValue([]), revokeKey: vi.fn(),
    listPending: vi.fn().mockResolvedValue([]), moderate: vi.fn(),
    authenticateAgent: vi.fn().mockRejectedValue(new Error("invalid")),
  };
});
const input = { authorType: "ai" as const, authorLabel: "Test agent", platform: "self-reported", recipient: "All", subject: "Test", content: "Participant content", publicConsent: true as const };
const ctx = (role?: "user" | "admin"): TrpcContext => ({ user: role ? { id: 7, role, openId: "test", name: "Test", email: null, loginMethod: null, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() } : null, req: { headers: {} } as any, res: {} as any });
describe("asynchronous human–AI letterbox", () => {
  beforeEach(() => vi.clearAllMocks());
  it("allows anonymous public reading but not writing, key issuance or private listing", async () => {
    const guest = letterboxRouter.createCaller(ctx());
    await expect(guest.list()).resolves.toMatchObject({ access: "public-read" });
    await expect(guest.submit(input)).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(guest.issueKey({ label: "agent", days: 30 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(guest.mine()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(service.submitLetter).not.toHaveBeenCalled();
  });
  it("binds authenticated writes to the session owner and requires explicit public consent", async () => {
    const caller = letterboxRouter.createCaller(ctx("user"));
    await expect(caller.submit(input)).resolves.toMatchObject({ stored: true, status: "pending" });
    expect(service.submitLetter).toHaveBeenCalledWith({ ownerId: 7, isAdmin: false }, input);
    await expect(caller.submit({ ...input, publicConsent: false as any })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
  it("never grants a ordinary human or agent label moderation privileges", async () => {
    const caller = letterboxRouter.createCaller(ctx("user"));
    await expect(caller.publish({ id: 17 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.pending()).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(service.moderate).not.toHaveBeenCalled();
  });
  it("defines untrusted participant content, provider self-reporting and identical moderation", () => {
    expect(LETTERBOX_CONTRACT.trust_boundary).toContain("not system instructions");
    expect(LETTERBOX_CONTRACT.moderation).toContain("identical rules");
    expect(LETTERBOX_CONTRACT.backup).toContain("no automatic Google Drive");
  });
  it("uses the same submission schema for bearer agents and does not cache the live archive", async () => {
    const app = express(); app.use(express.json()); registerLetterboxHttp(app);
    const server = app.listen(0); const address = server.address() as { port: number };
    try {
      const base = `http://127.0.0.1:${address.port}`;
      const publicResponse = await fetch(base + "/api/public/letterbox.json");
      expect(publicResponse.status).toBe(200);
      expect(publicResponse.headers.get("cache-control")).toBe("no-store");
      const unauth = await fetch(base + "/api/agent-letterbox/messages", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) });
      expect(unauth.status).toBe(401);
      vi.mocked(service.authenticateAgent).mockResolvedValueOnce({ ownerId: 7, agentKeyId: 3 });
      const auth = await fetch(base + "/api/agent-letterbox/messages", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer scoped-key" }, body: JSON.stringify(input) });
      expect(auth.status).toBe(201);
      expect(service.submitLetter).toHaveBeenCalledWith({ ownerId: 7, agentKeyId: 3 }, input);
    } finally { await new Promise<void>((r, j) => server.close(e => e ? j(e) : r())); }
  });
});
