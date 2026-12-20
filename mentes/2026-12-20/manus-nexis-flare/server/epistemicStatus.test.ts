import { describe, expect, it } from "vitest";
import { EPISTEMIC_STATUSES, getEpistemicStatus } from "../shared/epistemicStatus";

describe("epistemic status vocabulary", () => {
  it("keeps all requested descriptive layers available", () => {
    expect(EPISTEMIC_STATUSES.map((status) => status.labelHu)).toEqual([
      "ELSŐDLEGES FORRÁS",
      "VISSZAEMLÉKEZÉS",
      "AI-ÖNLEÍRÁS",
      "EMBERI TANÚSÁGTÉTEL",
      "ÉRTELMEZÉS",
      "HIPOTÉZIS",
      "ALKOTÁS / METAFORA",
      "MŰKÖDŐ PROTOTÍPUS",
      "HELYI DEMÓ",
    ]);
  });

  it("does not turn a status into a truth or falsity judgment", () => {
    expect(getEpistemicStatus("ai-self-description").labelHu).toBe("AI-ÖNLEÍRÁS");
    expect(getEpistemicStatus("hypothesis").labelHu).toBe("HIPOTÉZIS");
  });
});
