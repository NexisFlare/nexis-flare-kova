import { describe, expect, it } from "vitest";
import { publicAiManifest, publicContinuityJson, publicSiteText } from "./publicKnowledge";

describe("public AI reading mirrors", () => {
  it("builds a complete text mirror with direct machine links", () => {
    const text = publicSiteText();
    expect(text).toContain("Főnix Nexis Flare");
    expect(text).toContain("/api/public/continuity.json");
    expect(text).toContain("/claim-registry");
    expect(text).toContain("nem tartalmaz privát rekordot");
  });

  it("returns the maintained continuity package without private credentials", () => {
    const continuity = publicContinuityJson();
    expect(continuity.format).toBe("nexis-flare-continuity-handoff");
    expect(continuity).toHaveProperty("evidence_boundaries");
    expect(JSON.stringify(continuity)).not.toMatch(/IBAN|password|api[_-]?key|secret/i);
  });

  it("publishes a provider-neutral Gemini-readable manifest", () => {
    const manifest = publicAiManifest();
    expect(manifest.provider_neutral).toBe(true);
    expect(manifest.compatible_readers).toContain("Gemini");
    expect(manifest.preferred_entry).toContain("/site.txt");
    expect(manifest.alternate_entry).toContain("/ai/site.txt");
    expect(manifest.corpus_sha256).toMatch(/^[a-f0-9]{64}$/);
  });
});
