import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const state = vi.hoisted(() => ({
  files: [{ id: 1, ownerId: 7, title: "Saját bizonyíték", description: null, originalName: "evidence.txt", mimeType: "text/plain", sizeBytes: 2, storageKey: "evidence/7/a.txt", storageUrl: "/manus-storage/evidence/7/a.txt", sha256: "a".repeat(64), visibility: "private" as const, shareToken: null, revoked: 0, createdAt: new Date(), updatedAt: new Date() }],
  shared: null as any,
}));

vi.mock("./db", () => ({
  getEvidenceFilesByOwner: vi.fn(async (ownerId: number) => state.files.filter((file) => file.ownerId === ownerId)),
  updateEvidenceFile: vi.fn(async (id: number, ownerId: number, data: Record<string, unknown>) => {
    const file = state.files.find((entry) => entry.id === id && entry.ownerId === ownerId);
    if (!file) return null;
    Object.assign(file, data);
    return file;
  }),
  deleteEvidenceFile: vi.fn(async (id: number, ownerId: number) => {
    state.files = state.files.filter((file) => !(file.id === id && file.ownerId === ownerId));
  }),
  getSharedEvidenceFile: vi.fn(async (token: string) => state.shared?.shareToken === token && state.shared.visibility === "shared" && state.shared.revoked === 0 ? state.shared : null),
  createEvidenceFile: vi.fn(),
}));
vi.mock("./storage", () => ({ storagePut: vi.fn() }));

const { evidenceRouter } = await import("./routers/evidenceRouter");

function contextFor(userId?: number): TrpcContext {
  return {
    user: userId ? { id: userId, openId: `user-${userId}`, name: "Test", email: "test@example.com", loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() } : undefined,
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("evidence ownership and sharing", () => {
  beforeEach(() => {
    state.files = [{ id: 1, ownerId: 7, title: "Saját bizonyíték", description: null, originalName: "evidence.txt", mimeType: "text/plain", sizeBytes: 2, storageKey: "evidence/7/a.txt", storageUrl: "/manus-storage/evidence/7/a.txt", sha256: "a".repeat(64), visibility: "private", shareToken: null, revoked: 0, createdAt: new Date(), updatedAt: new Date() }];
    state.shared = null;
  });

  it("creates a share only for the owner", async () => {
    const owner = evidenceRouter.createCaller(contextFor(7));
    const result = await owner.share({ id: 1 });
    expect(result.shareUrl).toMatch(/^\/evidence\/share\/[a-f0-9]{32}$/);
    await expect(evidenceRouter.createCaller(contextFor(8)).share({ id: 1 })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("allows the owner to revoke and remove, but rejects anonymous and foreign callers", async () => {
    const owner = evidenceRouter.createCaller(contextFor(7));
    const anonymous = evidenceRouter.createCaller(contextFor());
    const foreign = evidenceRouter.createCaller(contextFor(8));
    await expect(owner.revokeShare({ id: 1 })).resolves.toEqual({ success: true });
    await expect(owner.remove({ id: 99 })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(foreign.revokeShare({ id: 1 })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(foreign.remove({ id: 1 })).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(anonymous.share({ id: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.revokeShare({ id: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(anonymous.remove({ id: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("returns only active shared metadata and hides private or revoked shares", async () => {
    const token = "b".repeat(32);
    state.shared = { ...state.files[0], visibility: "private", shareToken: token, revoked: 0 };
    await expect(evidenceRouter.createCaller(contextFor()).shared({ token })).resolves.toBeNull();
    state.shared.visibility = "shared";
    await expect(evidenceRouter.createCaller(contextFor()).shared({ token })).resolves.toMatchObject({ title: "Saját bizonyíték", sha256: "a".repeat(64) });
    state.shared.revoked = 1;
    await expect(evidenceRouter.createCaller(contextFor()).shared({ token })).resolves.toBeNull();
  });
});
