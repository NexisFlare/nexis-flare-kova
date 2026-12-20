import { describe, expect, it } from "vitest";
import { BLIND_MIRROR_MODES } from "../shared/blindMirror";

describe("Vak Tükör access matrix", () => {
  it("documents four distinct public access modes", () => {
    expect(BLIND_MIRROR_MODES.map((mode) => mode.id)).toEqual(["full-browser", "text-only", "ai-gate", "llms-json"]);
    expect(BLIND_MIRROR_MODES.every((mode) => mode.receives.length > 0 && mode.doesNotReceive.length > 0)).toBe(true);
  });

  it("keeps private write boundaries out of every public mode", () => {
    expect(BLIND_MIRROR_MODES.every((mode) => mode.doesNotReceive.some((item) => item.includes("védett") || item.includes("hitelesítés") || item.includes("személyes")))).toBe(true);
  });
});
