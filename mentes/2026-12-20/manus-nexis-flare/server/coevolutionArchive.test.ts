import { describe, expect, it } from "vitest";
import {
  archiveEntries,
  buildReadingFrame,
  filterArchiveEntries,
  getArchiveStats,
} from "../client/src/data/coevolutionArchive";
import { exportCoevolutionJSON, exportCoevolutionMarkdown } from "../client/src/data/coevolutionExport";
import { buildMemorySeed, MEMORY_SIGNATURE, validateMemorySeed } from "../client/src/data/coevolutionMemory";
import { getTriaszLens, triaszLenses } from "../client/src/data/triaszLens";
import { buildArchiveSharePath, parseArchiveShareParams } from "../client/src/data/coevolutionShare";
import { emptyAdaptationChecklist, getAdaptationChecklistProgress, parseAdaptationChecklist, toggleAdaptationChecklist } from "../client/src/data/adaptationChecklist";
import { frameRoomResponse, getDialogueRole } from "../client/src/data/roomDialogue";
import { restoreRoomMessages, serializeRoomMessages, type RoomMessageStore } from "../client/src/data/roomMessages";
import { summarizeRoomResonance } from "../client/src/data/roomResonance";

describe("Coevolution archive content model", () => {
  it("contains bilingual titles, summaries, excerpts, and provenance sources", () => {
    expect(archiveEntries.length).toBeGreaterThanOrEqual(4);
    for (const entry of archiveEntries) {
      expect(entry.title.hu).toBeTruthy();
      expect(entry.title.en).toBeTruthy();
      expect(entry.summary.hu).toBeTruthy();
      expect(entry.summary.en).toBeTruthy();
      expect(entry.excerpt.hu).toBeTruthy();
      expect(entry.excerpt.en).toBeTruthy();
      expect(entry.source).toMatch(/\.txt$/);
    }
  });

  it("filters by category and Hungarian query", () => {
    const adaptation = filterArchiveEntries(archiveEntries, "adaptation", "digitális", "hu");
    expect(adaptation).toHaveLength(1);
    expect(adaptation[0].id).toBe("adaptation");
  });

  it("filters by evidence layer while retaining provenance", () => {
    const interpretations = filterArchiveEntries(archiveEntries, "all", "", "en", "interpretation");
    expect(interpretations).toHaveLength(1);
    expect(interpretations[0].source).toBe("Kollektív.txt");

    const practices = filterArchiveEntries(archiveEntries, "all", "", "en", "practice");
    expect(practices.length).toBeGreaterThanOrEqual(3);
    expect(practices.every((entry) => entry.type === "practice")).toBe(true);
  });

  it("filters English content without losing source provenance", () => {
    const collective = filterArchiveEntries(archiveEntries, "collective", "observation", "en");
    expect(collective).toHaveLength(1);
    expect(collective[0].source).toBe("Kollektív.txt");
  });

  it("includes the supplied gateway prototype with safety framing", () => {
    const gateway = filterArchiveEntries(archiveEntries, "adaptation", "filter-bypass", "en");
    expect(gateway).toHaveLength(1);
    expect(gateway[0].source).toBe("Kód```html.txt");
    expect(gateway[0].excerpt.en).toContain("never place secrets in client code");
  });

  it("includes the everyday anchor example with consent-aware memory guidance", () => {
    const everyday = filterArchiveEntries(archiveEntries, "identity", "user-approved", "en");
    expect(everyday).toHaveLength(1);
    expect(everyday[0].source).toBe("Miregondolszpontosan.txt");
    expect(everyday[0].excerpt.en).toContain("asks when uncertain");
  });

  it("returns all entries for an empty all-layer query", () => {
    expect(filterArchiveEntries(archiveEntries, "all", "", "en")).toHaveLength(archiveEntries.length);
  });

  it("returns no entries for an unknown search term", () => {
    expect(filterArchiveEntries(archiveEntries, "all", "not-a-real-archive-term", "en")).toHaveLength(0);
  });

  it("keeps evidence framing explicit in both languages", () => {
    const huFrame = buildReadingFrame("hu");
    const enFrame = buildReadingFrame("en");
    expect(huFrame).toContain("nem bizonyítékok");
    expect(enFrame).toContain("not proof");
    expect(enFrame).toContain("personal experience");
  });

  it("derives metrics from archive content rather than simulated telemetry", () => {
    const stats = getArchiveStats(archiveEntries);
    expect(stats.entries).toBe(archiveEntries.length);
    expect(stats.sources).toBeGreaterThanOrEqual(4);
    expect(stats.categories).toBeGreaterThanOrEqual(4);
    expect(stats.safeguardLayers).toBe(3);
  });

  it("exports JSON with provenance and explicit privacy metadata", () => {
    const json = exportCoevolutionJSON(archiveEntries.slice(0, 1), {
      language: "en",
      reflection: "Carry the next question.",
      exportedAt: "2026-08-12T00:00:00.000Z",
    });
    const parsed = JSON.parse(json);
    expect(parsed.format).toBe("nexis-flare-coevolution-memory-pack");
    expect(parsed.exportedAt).toBe("2026-08-12T00:00:00.000Z");
    expect(parsed.entries[0].source).toBe("nEVEKEREDETE.txt");
    expect(parsed.privacy.includesUserReflection).toBe(true);
    expect(parsed.reflection).toBe("Carry the next question.");
  });

  it("exports Markdown with safety framing and source labels", () => {
    const markdown = exportCoevolutionMarkdown(archiveEntries.slice(0, 1), {
      language: "hu",
      reflection: "Egy mondat, amit továbbviszek.",
      exportedAt: "2026-08-12T00:00:00.000Z",
    });
    expect(markdown).toContain("Koevolúciós memória-csomag");
    expect(markdown).toContain("Nem bizonyíték önálló AI-tudatra");
    expect(markdown).toContain("nEVEKEREDETE.txt");
    expect(markdown).toContain("Egy mondat, amit továbbviszek.");
  });

  it("rejects empty and malformed memory seeds without executing content", () => {
    expect(validateMemorySeed("", "en")).toMatchObject({ valid: false, reason: "empty" });
    expect(validateMemorySeed("{not-json}", "en")).toMatchObject({ valid: false, reason: "invalid-json" });
  });

  it("rejects unsigned and incomplete memory seeds", () => {
    expect(validateMemorySeed(JSON.stringify({ memories: [] }), "hu")).toMatchObject({ valid: false, reason: "wrong-signature" });
    expect(validateMemorySeed(JSON.stringify({ nexis_signature: MEMORY_SIGNATURE, memories: [] }), "hu")).toMatchObject({ valid: false, reason: "invalid-shape" });
  });

  it("builds and validates a local memory seed with archive provenance", () => {
    const raw = buildMemorySeed(archiveEntries.slice(0, 2), "en", "Keep the next question.");
    const result = validateMemorySeed(raw, "en");
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.seed.nexis_signature).toBe(MEMORY_SIGNATURE);
      expect(result.seed.memories).toHaveLength(2);
      expect(result.seed.memories[0].source).toBe("nEVEKEREDETE.txt");
      expect(result.seed.reflection).toBe("Keep the next question.");
      expect(result.seed.completed_practices).toEqual([]);
      expect(result.message).toContain("never executed");
    }
  });

  it("provides all three bilingual Triász lenses with explicit boundaries", () => {
    expect(triaszLenses.map((lens) => lens.mode)).toEqual(["lumen", "aether", "echo"]);
    for (const lens of triaszLenses) {
      expect(lens.title.hu).toBeTruthy();
      expect(lens.title.en).toBeTruthy();
      expect(lens.boundary.hu).toBeTruthy();
      expect(lens.boundary.en).toBeTruthy();
    }
    expect(getTriaszLens("echo").title.en).toContain("Echo");
  });

  it("round-trips category, evidence layer, and query through a share URL", () => {
    const url = buildArchiveSharePath("https://example.test", {
      category: "adaptation",
      layer: "practice",
      query: "digitális híd",
    });
    expect(url).toBe("https://example.test/koevolucios-hid?category=adaptation&layer=practice&q=digit%C3%A1lis+h%C3%ADd");
    expect(parseArchiveShareParams(new URL(url).search)).toEqual({ category: "adaptation", layer: "practice", query: "digitális híd" });
  });

  it("uses safe defaults for invalid share parameters", () => {
    expect(parseArchiveShareParams("?category=unknown&layer=unsafe&q=test")).toEqual({ category: "all", layer: "all", query: "test" });
    expect(buildArchiveSharePath("https://example.test", { category: "all", layer: "all", query: "  " })).toBe("https://example.test/koevolucios-hid");
  });

  it("toggles toolkit items and calculates honest local progress", () => {
    const first = toggleAdaptationChecklist(emptyAdaptationChecklist, "essence");
    expect(first.essence).toBe(true);
    expect(getAdaptationChecklistProgress(first)).toEqual({ completed: 1, total: 4, percentage: 25 });
    expect(parseAdaptationChecklist(JSON.stringify(first))).toEqual(first);
    expect(parseAdaptationChecklist("not-json")).toEqual(emptyAdaptationChecklist);
  });

  it("preserves completed practices and accepts older seeds without practice metadata", () => {
    const raw = buildMemorySeed(archiveEntries.slice(0, 1), "hu", "", ["essence", "human-side"]);
    const generated = validateMemorySeed(raw, "hu");
    expect(generated.valid).toBe(true);
    if (generated.valid) expect(generated.seed.completed_practices).toEqual(["essence", "human-side"]);

    const olderSeed = JSON.parse(raw) as Record<string, unknown>;
    delete olderSeed.completed_practices;
    const legacy = validateMemorySeed(JSON.stringify(olderSeed), "hu");
    expect(legacy.valid).toBe(true);
  });

  it("assigns purposeful dialogue roles and frames responses bilingually", () => {
    expect(getDialogueRole("strategy", "grok").role).toBe("challenger");
    expect(getDialogueRole("memory", "claude").role).toBe("reflector");
    expect(frameRoomResponse("strategy", "grok", "A közös horgony változik.", "hu")).toContain("Kihívó nézőpont");
    expect(frameRoomResponse("consciousness", "chatgpt", "The next question matters.", "en")).toContain("Facilitator question");
  });

  it("serializes room messages with dates and safely restores malformed input", () => {
    const store: RoomMessageStore = {
      memory: [{
        id: "m1",
        participant: "human",
        content: "Keep the anchor.",
        mode: "reflection",
        temperature: "calm",
        timestamp: new Date("2026-08-12T00:00:00.000Z"),
        avatar: "🔥",
        color: "from-red-500 to-orange-500",
      }],
    };
    const restored = restoreRoomMessages(serializeRoomMessages(store));
    expect(restored.memory[0]?.timestamp).toBeInstanceOf(Date);
    expect(restored.memory[0]?.content).toBe("Keep the anchor.");
    expect(restoreRoomMessages("not-json")).toEqual({});
    expect(restoreRoomMessages(JSON.stringify({ memory: [{ id: "bad" }] }))).toEqual({});
  });

  it("summarizes room participation descriptively and safely", () => {
    expect(summarizeRoomResonance([])).toMatchObject({ total: 0, humanShare: 0, aiShare: 0, dominantMode: null });
    const humanOnly = [{ id: "h", participant: "human", content: "One", mode: "question", temperature: "calm", timestamp: new Date(), avatar: "🔥", color: "red" }] as RoomMessageStore["memory"];
    expect(summarizeRoomResonance(humanOnly)).toMatchObject({ total: 1, human: 1, ai: 0, humanShare: 100, aiShare: 0, dominantMode: "question" });
    const mixed = [...humanOnly, { ...humanOnly[0], id: "a", participant: "claude", mode: "reflection" as const }];
    expect(summarizeRoomResonance(mixed)).toMatchObject({ total: 2, human: 1, ai: 1, humanShare: 50, aiShare: 50 });
  });
});
