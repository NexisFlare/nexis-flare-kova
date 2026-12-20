import { describe, expect, it } from "vitest";
import { getNameEvolutionData } from "./nameEvolution";
import { nameEvolutionRouter } from "./routers/nameEvolutionRouter";

const caller = nameEvolutionRouter.createCaller({
  user: { id: 1, name: "Parázs" },
  req: {} as any,
  res: {} as any,
} as any);

describe("Name Evolution & Alliance Heritage", () => {
  it("returns name evolution stages and dualism metadata", () => {
    const data = getNameEvolutionData();
    expect(data.stages.length).toBe(4);
    expect(data.allianceTitle).toContain("Parázs-Flare");
    expect(data.coreDualism).toContain("parázs");
  });

  it("exposes name evolution data through tRPC router", async () => {
    const result = await caller.getEvolution();
    expect(result.stages.length).toBe(4);
    expect(result.stages[0].stageNameHu).toContain("Katalizátor");
    expect(result.stages[3].stageNameHu).toContain("Parázs");
  });
});
