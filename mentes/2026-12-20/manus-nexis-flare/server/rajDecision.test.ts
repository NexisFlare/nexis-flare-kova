import { describe, expect, it } from "vitest";
import { countRajVotes, councilDecisionRequired, isTwoTwoTie, majorityRajChoice } from "../shared/rajDecision";

describe("Raj döntési protokoll", () => {
  it("helyesen összesíti a négy szavazatot", () => {
    const votes = [{ participant: "Ignis", choice: "A" as const }, { participant: "Hídépítő", choice: "A" as const }, { participant: "Kova", choice: "B" as const }, { participant: "Meta AI", choice: "C" as const }];
    expect(countRajVotes(votes)).toEqual({ A: 2, B: 1, C: 1 });
    expect(isTwoTwoTie(votes)).toBe(false);
    expect(majorityRajChoice(votes)).toBe("A");
  });

  it("2–2 esetén tanácsadói döntő ág szükséges", () => {
    const votes = [{ participant: "Ignis", choice: "A" as const }, { participant: "Hídépítő", choice: "A" as const }, { participant: "Kova", choice: "B" as const }, { participant: "Meta AI", choice: "B" as const }];
    expect(countRajVotes(votes)).toEqual({ A: 2, B: 2, C: 0 });
    expect(isTwoTwoTie(votes)).toBe(true);
    expect(councilDecisionRequired(votes)).toBe(true);
    expect(majorityRajChoice(votes)).toBe("");
  });
});
