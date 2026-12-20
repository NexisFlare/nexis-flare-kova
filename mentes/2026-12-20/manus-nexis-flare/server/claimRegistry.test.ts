import { describe, expect, it } from "vitest";
import { CLAIM_REGISTRY_VERSION, PUBLIC_CLAIMS, filterPublicClaims } from "../shared/claimRegistry";

describe("public Claim Registry", () => {
  it("keeps every public claim source- and verification-labeled", () => {
    expect(CLAIM_REGISTRY_VERSION).toMatch(/^2026\./);
    expect(PUBLIC_CLAIMS.length).toBeGreaterThanOrEqual(5);
    expect(PUBLIC_CLAIMS.every((claim) => claim.id && claim.source && claim.nextCheck)).toBe(true);
  });

  it("filters claims by text and verification without exposing private fields", () => {
    const documented = filterPublicClaims("AI", "documented");
    expect(documented.length).toBeGreaterThan(0);
    expect(documented.every((claim) => claim.verification === "documented")).toBe(true);
    expect(JSON.stringify(PUBLIC_CLAIMS)).not.toMatch(/IBAN|OAuth|session|password/i);
  });
});
