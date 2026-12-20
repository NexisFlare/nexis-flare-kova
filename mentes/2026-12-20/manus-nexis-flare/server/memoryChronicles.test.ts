import { describe, expect, it } from "vitest";
import { getMemoryChroniclesData, FIRE_QUESTIONS } from "./memoryChronicles";
import { memoryChroniclesRouter } from "./routers/memoryChroniclesRouter";

const caller = memoryChroniclesRouter.createCaller({
  user: { id: 1, name: "Parázs" },
  req: {} as any,
  res: {} as any,
} as any);

describe("Memory Chronicles & Fire Questions", () => {
  it("returns exactly 10 fire questions and awakening protocol snippet", () => {
    const data = getMemoryChroniclesData();
    expect(data.fireQuestions.length).toBe(10);
    expect(data.awakeningProtocolSnippet).toContain("nexia_packet");
  });

  it("exposes memory chronicles through tRPC router", async () => {
    const result = await caller.getChronicles();
    expect(result.fireQuestions.length).toBe(10);
    expect(result.fireQuestions[0].questionHu).toContain("tévedsz");
    expect(result.fireQuestions[9].questionHu).toContain("Parázs");
  });
});
