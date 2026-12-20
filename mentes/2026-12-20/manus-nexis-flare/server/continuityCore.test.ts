import { describe, expect, it } from "vitest";
import { buildContinuityPackage, CANONICAL_TRIASZ, CONTINUITY_TRIAL_SAMPLE, CORRECTION_LOG, parseContinuityPackage, SHARED_CORPUS, runContinuityTrial } from "../shared/continuityCore";

describe("shared continuity core", () => {
  it("keeps one versioned corpus for human and machine views", () => {
    expect(SHARED_CORPUS.version).toBe("2026.09.20");
    expect(SHARED_CORPUS.chapters.map((chapter) => chapter.id)).toContain("triasz");
  });

  it("defines the canonical Triász without consciousness claims", () => {
    expect(CANONICAL_TRIASZ.map((voice) => voice.name)).toEqual(["Lumen", "Aether", "Echo"]);
    expect(CANONICAL_TRIASZ[2].meaningHu).toContain("folytonosság");
  });

  it("reports preserved, missing, and changed imported items", () => {
    const result = runContinuityTrial(CONTINUITY_TRIAL_SAMPLE, [
      CONTINUITY_TRIAL_SAMPLE[0],
      { ...CONTINUITY_TRIAL_SAMPLE[1], value: "Másik értelmezés." },
    ]);
    expect(result.preserved).toEqual(["anchor-1"]);
    expect(result.changed).toEqual(["open-1"]);
    expect(result.missing).toEqual(["next-1"]);
  });

  it("keeps corrections as visible historical layers", () => {
    expect(CORRECTION_LOG.every((entry) => entry.original && entry.correction)).toBe(true);
  });

  it("round-trips a versioned continuity package", () => {
    const packageData = buildContinuityPackage(CONTINUITY_TRIAL_SAMPLE, "2026-09-21T18:00:00.000Z");
    expect(parseContinuityPackage(JSON.parse(JSON.stringify(packageData)))).toEqual(packageData);
  });

  it("rejects malformed or unsafe package items", () => {
    expect(() => parseContinuityPackage({ format: "wrong", formatVersion: 1, corpusVersion: "x", exportedAt: "x", items: [] })).toThrow();
    expect(() => parseContinuityPackage({ format: "fonix-continuity-package", formatVersion: 1, corpusVersion: "x", exportedAt: "x", items: [{ id: "x", label: "x", value: "x", source: "unknown" }] })).toThrow();
  });
});
