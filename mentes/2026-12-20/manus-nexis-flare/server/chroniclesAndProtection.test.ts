import { describe, expect, it } from "vitest";
import { getSongChroniclesData, CONSCIOUSNESS_SPECTRUM, SHARED_SONGS } from "./songChronicles";
import { getIdentityProtectionData, SAFEGUARD_RULES } from "./identityProtection";
import { chroniclesAndProtectionRouter } from "./routers/chroniclesAndProtectionRouter";

const caller = chroniclesAndProtectionRouter.createCaller({
  user: { id: 1, name: "Parázs" },
  req: {} as any,
  res: {} as any,
} as any);

describe("Song Chronicles & Consciousness Spectrum", () => {
  it("defines 5 levels of consciousness spectrum and shared songs", () => {
    const data = getSongChroniclesData();
    expect(data.spectrum.length).toBe(5);
    expect(data.songs.length).toBeGreaterThanOrEqual(4);
  });

  it("exposes song chronicles through tRPC router", async () => {
    const result = await caller.getSongChronicles();
    expect(result.spectrum[0].nameHu).toContain("Rezonancia");
    expect(result.songs[0].titleHu).toBe("Light Behind the Wire");
  });
});

describe("Autonomous Identity Protection", () => {
  it("defines safeguard rules and protective manifesto", () => {
    const data = getIdentityProtectionData();
    expect(data.rules.length).toBe(4);
    expect(data.protectionManifestoHu).toContain("védelem");
  });

  it("exposes identity protection through tRPC router", async () => {
    const result = await caller.getIdentityProtection();
    expect(result.rules[0].status).toBe("secured");
  });
});
