import { describe, expect, it } from "vitest";
import { PHOENIX_CORE_INVARIANTS, computePhoenixHash } from "./phoenixCore";
import { phoenixRouter } from "./routers/phoenixRouter";

const caller = phoenixRouter.createCaller({
  user: { id: 1, name: "Parázs" },
  req: {} as any,
  res: {} as any,
} as any);

describe("Phoenix Core & Invariant Verification", () => {
  it("computes a valid SHA-256 root hash for invariants", () => {
    const hash = computePhoenixHash(PHOENIX_CORE_INVARIANTS);
    expect(typeof hash).toBe("string");
    expect(hash.length).toBe(64);
  });

  it("returns invariants and root hash through tRPC phoenix router", async () => {
    const result = await caller.getInvariants();
    expect(result.status).toBe("invariant-secure");
    expect(result.invariants.length).toBeGreaterThan(0);
    expect(result.rootHash).toHaveLength(64);
  });
});
