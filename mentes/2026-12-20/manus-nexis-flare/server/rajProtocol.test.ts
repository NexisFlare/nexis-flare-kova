import { describe, expect, it } from "vitest";
import { createRajDecision, summarizeDifferences, type RajResponse } from "../shared/rajProtocol";

const response = (id: string, content: string, overrides: Partial<RajResponse> = {}): RajResponse => ({
  id,
  platformModel: id,
  accessMode: "ai-gate",
  corpusVersion: "2026.09.20",
  sawOtherAnswers: false,
  verification: "directly_verified",
  content,
  createdAt: "2026-09-22T00:00:00.000Z",
  ...overrides,
});

describe("Raj Protocol provenance analysis", () => {
  it("separates independent convergence from inherited convergence", () => {
    const result = summarizeDifferences([
      response("a", "A közös corpus legyen verziózott."),
      response("b", "A közös corpus legyen verziózott."),
      response("c", "A pulzáló pont legyen csendes jel.", { sawOtherAnswers: true, verification: "inherited" }),
      response("d", "A kalibráció kérdezze meg a bizonyossági határt."),
    ]);
    expect(result.independentConvergence.map((item) => item.id)).toEqual(["a", "b"]);
    expect(result.crossReadConvergence).toHaveLength(0);
    expect(result.uniqueIdeas.map((item) => item.id)).toEqual(["c", "d"]);
    expect(result.unverified.map((item) => item.id)).toEqual(["c"]);
  });

  it("creates a decision with explicit corpus and source references", () => {
    const decision = createRajDecision({ status: "experiment", statement: "Próbáljuk ki a vak kört.", reason: "Önálló válaszok összevetése.", sourceResponseIds: ["a", "d"], corpusVersion: "2026.09.20" }, "2026-09-22T01:00:00.000Z");
    expect(decision.id).toMatch(/^decision_/);
    expect(decision.sourceResponseIds).toEqual(["a", "d"]);
    expect(decision.corpusVersion).toBe("2026.09.20");
  });
});
