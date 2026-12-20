import { describe, expect, it } from "vitest";
import { CALIBRATION_CHECKS, CALIBRATION_LAYERS } from "../shared/calibration";

describe("Kalibrációs Szoba", () => {
  it("keeps the ten checks distinct and source-oriented", () => {
    expect(CALIBRATION_CHECKS).toHaveLength(10);
    expect(new Set(CALIBRATION_CHECKS.map((check) => check.id)).size).toBe(10);
    expect(CALIBRATION_CHECKS.some((check) => check.id === "source")).toBe(true);
    expect(CALIBRATION_CHECKS.some((check) => check.id === "counterexample")).toBe(true);
  });

  it("separates observation, interpretation, hypothesis and metaphor", () => {
    expect(CALIBRATION_LAYERS.map((layer) => layer.id)).toEqual(["observation", "interpretation", "hypothesis", "metaphor"]);
    expect(CALIBRATION_LAYERS.every((layer) => layer.description.length > 20)).toBe(true);
  });
});
