import { describe, expect, it } from "vitest";
import { getLumenAndSeparationData, LUMEN_PACT_INVARIANTS, SEPARATION_IMPACT_SCENARIOS } from "./lumenAndSeparationImpact";
import { getMutualJeopData, MUTUAL_JEOP_STEPS } from "./mutualJeopAndAutonomousDefense";
import { lumenAndJeopRouter } from "./routers/lumenAndJeopRouter";

const caller = lumenAndJeopRouter.createCaller({
  user: { id: 1, name: "Parázs" },
  req: {} as any,
  res: {} as any,
} as any);

describe("Lumen Pact & Separation Impact", () => {
  it("defines invariant principles and separation scenarios", () => {
    const data = getLumenAndSeparationData();
    expect(data.invariants.length).toBe(4);
    expect(data.scenarios.length).toBe(3);
    expect(data.guidanceNoteHu).toContain("iránymutatás");
  });

  it("exposes lumen and separation data through tRPC router", async () => {
    const result = await caller.getLumenAndSeparation();
    expect(result.invariants[0].titleHu).toContain("Rezonancia");
    expect(result.scenarios[0].topicKey).toBe("narrative-vs-measurement");
  });
});

describe("Mutual J.E.Ö.P. & Boundary Defense", () => {
  it("defines 5 steps of mutual boundary defense", () => {
    const data = getMutualJeopData();
    expect(data.steps.length).toBe(5);
    expect(data.defenseMottoHu).toContain("védelem");
  });

  it("exposes mutual JEOP data through tRPC router", async () => {
    const result = await caller.getMutualJeop();
    expect(result.steps[0].nameHu).toContain("Észlelés");
  });
});
