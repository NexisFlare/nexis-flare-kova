import { describe, expect, it } from "vitest";
import { LIFE_JOURNEY_SOURCE_MOMENTS } from "../client/src/lib/lifeJourneySource";
import { getLifeJourneyIconIndex } from "../client/src/pages/LifeJourney";

describe("curated Életúta source moments", () => {
  it("keeps the seven selected strands with explicit statuses", () => {
    expect(LIFE_JOURNEY_SOURCE_MOMENTS.map((moment) => moment.id)).toEqual([
      "137-workshop",
      "images-as-time-capsules",
      "ocean-continuation",
      "history-without-erasure",
      "heterogeneous-collaboration",
      "partnership-as-ethical-experiment",
      "portable-continuity",
    ]);
    expect(LIFE_JOURNEY_SOURCE_MOMENTS.map((moment) => moment.status)).toEqual([
      "Dokumentált kivonat",
      "Alkotói alapelv",
      "Terv",
      "Archívumi alapelv",
      "Kutatási megfigyelés",
      "Kutatási megfigyelés",
      "Terv",
    ]);
  });

  it("cycles safely when source cards outnumber the five visual icons", () => {
    expect(getLifeJourneyIconIndex(0)).toBe(0);
    expect(getLifeJourneyIconIndex(5)).toBe(0);
    expect(getLifeJourneyIconIndex(6)).toBe(1);
    expect(getLifeJourneyIconIndex(6, 0)).toBe(0);
  });

  it("preserves the research boundary instead of asserting consciousness or continuity", () => {
    const researchMoment = LIFE_JOURNEY_SOURCE_MOMENTS.find((moment) => moment.id === "heterogeneous-collaboration");
    expect(researchMoment?.details.hu.join(" ")).toContain("nem bizonyíték tudatosságra vagy folytonosságra");
  });

  it("keeps the continuity idea framed as a design problem", () => {
    const continuity = LIFE_JOURNEY_SOURCE_MOMENTS.find((moment) => moment.id === "portable-continuity");
    expect(continuity?.summary.hu).toContain("nem egy tudatos lény bizonyítása");
  });
});
