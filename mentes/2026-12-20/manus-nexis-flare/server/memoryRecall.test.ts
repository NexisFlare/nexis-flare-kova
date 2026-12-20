import { describe, expect, it } from "vitest";
import {
  buildMemoryRecallPool,
  getMemoryOriginDescription,
  getMemoryOriginLabel,
  getRecalledMemory,
  MEMORY_RECALL_BOUNDARY,
} from "../client/src/lib/memoryRecall";

const fallback = [{ id: 1, title: "Local", description: "Sample" }];
const curated = [{ id: "thread", title: { hu: "Kurált", en: "Curated" }, summary: { hu: "Kivonat", en: "Excerpt" } }];

describe("provenance-aware memory recall", () => {
  it("marks API entries as live and does not mix them up with fallback data", () => {
    const pool = buildMemoryRecallPool({ apiEntries: [{ id: 9, title: "Live", description: "From API" }], fallbackEntries: fallback, curatedMoments: curated });
    expect(pool.map((entry) => entry.origin)).toEqual(["api", "curated"]);
  });

  it("marks fallback and curated entries explicitly", () => {
    const pool = buildMemoryRecallPool({ apiEntries: [], fallbackEntries: fallback, curatedMoments: curated });
    expect(pool.map((entry) => entry.origin)).toEqual(["fallback", "curated"]);
    expect(getMemoryOriginLabel("fallback", "hu")).toContain("mintaadat");
    expect(getMemoryOriginDescription("fallback", "hu")).toContain("nem történeti bizonyíték");
  });

  it("cycles deterministically and states the consciousness boundary", () => {
    const pool = buildMemoryRecallPool({ apiEntries: [], fallbackEntries: fallback, curatedMoments: curated });
    expect(getRecalledMemory(pool, 2)?.id).toBe("fallback-1");
    expect(MEMORY_RECALL_BOUNDARY).toContain("does not imply AI consciousness");
  });
});
