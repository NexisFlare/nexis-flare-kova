import { describe, expect, it } from "vitest";
import { CATALOG_VERSION, FAMILIES, PLANK_CATALOG, getPlank } from "../shared/theseusCatalog";
import {
  GAME_SCHEMA,
  MAX_HISTORY,
  MAX_PLANKS,
  MAX_RECLAIMED,
  applyGameAction,
  calculateBalance,
  createGame,
  suggestMoves,
  validateGameState,
  type GameState,
} from "../shared/theseusEngine";
import { decodeGameLink, encodeGameLink } from "../shared/theseusEncoding";

function stateWith(modelIds: string[], lead = "openai"): GameState {
  return {
    schema: GAME_SCHEMA,
    name: "Teszt hajó",
    lead: lead as GameState["lead"],
    planks: modelIds.map((modelId, index) => ({ instanceId: `p${index + 1}`, modelId })),
    originalIds: modelIds.map((_, index) => `p${index + 1}`),
    reclaimed: [],
    history: [{ step: 0, kind: "fixture", detail: "Test-only deterministic fixture." }],
    nextId: modelIds.length + 1,
    storm: null,
    completedStorms: 0,
  };
}

function balancedStormFixture(): GameState {
  // GPT-3.5 Turbo contributes exactly 1/3 more per axis because it is the lead.
  // The three selected cards produce a stable board before and after replacement.
  return stateWith(["gpt-35-turbo", "gemini-25-flash", "copilot-carrier"], "openai");
}

describe("Theseus catalog", () => {
  it("keeps the versioned fictional design catalog internally valid", () => {
    expect(CATALOG_VERSION).toBe("theseus.v1");
    expect(FAMILIES.map((family) => family.id)).toContain("vibe");
    expect(PLANK_CATALOG.length).toBeGreaterThan(48);
    expect(new Set(PLANK_CATALOG.map((plank) => plank.id)).size).toBe(PLANK_CATALOG.length);
    expect(PLANK_CATALOG.every((plank) => plank.lumen >= 1 && plank.lumen <= 100 && plank.aether >= 1 && plank.aether <= 100 && plank.echo >= 1 && plank.echo <= 100)).toBe(true);
    expect(getPlank("o1").lumen).toBe(getPlank("o1-mini").lumen);
    expect(getPlank("gemini-10-nano").echo).toBe(getPlank("gemini-10-ultra").echo);
    expect(getPlank("copilot-carrier").kind).toBe("application");
    expect(getPlank("vibe-custom-blueprint").kind).toBe("imagined");
    expect(getPlank("gpt-6").kind).toBe("model");
    expect(getPlank("gemini-4-argon").kind).toBe("model");
    expect(() => getPlank("not-a-card")).toThrow(/Ismeretlen Thészeusz-deszkakártya/);
  });
});

describe("Theseus balance and construction", () => {
  it("creates stable, mixed minimum boards for every family lead", () => {
    for (const family of FAMILIES) {
      const game = createGame(family.id);
      const balance = calculateBalance(game);
      expect(game.planks).toHaveLength(3);
      expect(new Set(game.planks.map((plank) => getPlank(plank.modelId).family)).size).toBeGreaterThanOrEqual(2);
      expect(game.originalIds).toEqual(game.planks.map((plank) => plank.instanceId));
      expect(balance.stable).toBe(true);
      expect(balance.leadPresent).toBe(true);
    }
  });

  it("accepts exactly 10% and rejects a gap just over 10%", () => {
    // These catalog-derived fixtures are evaluated in integer hundredths.
    const exact = stateWith(["gpt-4o-mini", "claude-4-sonnet", "inflection-pi"], "openai");
    const exactBalance = calculateBalance(exact);
    expect(exactBalance.gapPercent).toBeCloseTo(10, 10);
    expect(exactBalance.leadPresent).toBe(true);
    expect(exactBalance.stable).toBe(true);

    const over = stateWith(["gpt-35-turbo", "gpt-35-turbo", "o3"], "openai");
    expect(calculateBalance(over).gapPercent).toBeGreaterThan(10);
    expect(calculateBalance(over).stable).toBe(false);
  });

  it("applies the 15% lead bonus identically on every axis", () => {
    const state = stateWith(["gpt-35-turbo", "gpt-35-turbo", "gpt-35-turbo"], "openai");
    const balance = calculateBalance(state);
    expect(balance.lumen).toBe(241.5);
    expect(balance.aether).toBe(248.4);
    expect(balance.echo).toBe(224.25);
  });

  it("requires at least three planks and a lead-family plank to float", () => {
    const noLead = stateWith(["gemini-25-flash", "copilot-carrier", "gemini-38-flash"], "openai");
    expect(calculateBalance(noLead).leadPresent).toBe(false);
    expect(calculateBalance(noLead).stable).toBe(false);

    const game = createGame();
    expect(() => applyGameAction(game, { type: "remove", instanceId: game.planks[0].instanceId })).toThrow(/legalább három/);
  });
});

describe("Theseus actions, storm provenance, and immutability", () => {
  it("is deterministic and never mutates the supplied state", () => {
    const before = createGame("gemini");
    const frozenSnapshot = JSON.parse(JSON.stringify(before));
    const once = applyGameAction(before, { type: "add", modelId: "copilot-carrier" });
    const twice = applyGameAction(before, { type: "add", modelId: "copilot-carrier" });
    expect(once).toEqual(twice);
    expect(before).toEqual(frozenSnapshot);
    expect(once).not.toBe(before);
    expect(once.planks).not.toBe(before.planks);
  });

  it("prevents storm target removal, archives a real replacement, and clears only when balance is restored", () => {
    const starting = balancedStormFixture();
    expect(calculateBalance(starting).stable).toBe(true);
    const stormed = applyGameAction(starting, { type: "storm", seed: 17 });
    const target = stormed.storm;
    expect(target).not.toBeNull();
    if (!target) throw new Error("test fixture did not start storm");

    expect(() => applyGameAction(stormed, { type: "remove", instanceId: target.targetId })).toThrow(/cserélni kell/);
    expect(() => applyGameAction(stormed, { type: "replace", instanceId: target.targetId, modelId: target.retiredModelId })).toThrow(/különböző modell/);

    const replaced = applyGameAction(stormed, { type: "replace", instanceId: target.targetId, modelId: "gemini-25-flash" });
    const archived = replaced.reclaimed.find((plank) => plank.instanceId === target.targetId);
    expect(archived).toEqual({ instanceId: target.targetId, modelId: target.retiredModelId });
    expect(replaced.planks.some((plank) => plank.instanceId === target.targetId)).toBe(false);
    expect(replaced.planks.some((plank) => plank.instanceId === `p${stormed.nextId}`)).toBe(true);

    // If the replacement leaves drydock unbalanced, storm stays active; otherwise
    // it resolves only because the actual targeted original was archived.
    if (calculateBalance(replaced).stable) {
      expect(replaced.storm).toBeNull();
      expect(replaced.completedStorms).toBe(1);
    } else {
      expect(replaced.storm).not.toBeNull();
      const repair = suggestMoves(replaced, 1_000).find((hint) => hint.stable);
      expect(repair).toBeDefined();
      if (!repair) throw new Error("expected a stable deterministic repair candidate");
      const repaired = applyGameAction(replaced, repair.action);
      expect(repaired.storm).toBeNull();
      expect(repaired.completedStorms).toBe(1);
    }
  });

  it("starts storms only from a stable board, selects them repeatably, and rejects overlaps", () => {
    const unstable = stateWith(["o3", "deepseek-r1", "qwq-32b"], "openai");
    expect(calculateBalance(unstable).stable).toBe(false);
    expect(() => applyGameAction(unstable, { type: "storm", seed: 9 })).toThrow(/csak stabil/);

    const game = createGame();
    const first = applyGameAction(game, { type: "storm", seed: 123456 });
    const second = applyGameAction(game, { type: "storm", seed: 123456 });
    expect(first.storm).toEqual(second.storm);
    expect(() => applyGameAction(first, { type: "storm", seed: 123456 })).toThrow(/Már aktív/);
    expect(applyGameAction(first, { type: "cancel-storm" }).storm).toBeNull();
  });

  it("archives ordinary removals and measures retained original material against the original baseline", () => {
    let state = createGame();
    state = applyGameAction(state, { type: "add", modelId: "copilot-carrier" });
    expect(calculateBalance(state).originalPercent).toBe(100);
    const removed = state.planks[0];
    state = applyGameAction(state, { type: "remove", instanceId: removed.instanceId });
    expect(state.reclaimed).toContainEqual(removed);
    expect(calculateBalance(state).originalPercent).toBeCloseTo(200 / 3, 10);
  });

  it("allows a later stable voyage after every original plank has been replaced", () => {
    let state = createGame("openai");
    for (const originalId of [...state.originalIds]) {
      const current = state.planks.find((plank) => plank.instanceId === originalId);
      if (!current) continue;
      state = applyGameAction(state, { type: "replace", instanceId: current.instanceId, modelId: "gpt-6" });
    }
    expect(state.planks.some((plank) => state.originalIds.includes(plank.instanceId))).toBe(false);
    // Reset lead to an available family only if necessary, then use a stable hint
    // so that storm preconditions—not source-card availability—are under test.
    if (!calculateBalance(state).stable) {
      const repair = suggestMoves(state, 1_000).find((hint) => hint.stable);
      expect(repair).toBeDefined();
      if (!repair) throw new Error("expected stable repeat-voyage repair");
      state = applyGameAction(state, repair.action);
    }
    expect(calculateBalance(state).stable).toBe(true);
    const voyage = applyGameAction(state, { type: "storm", seed: 44 });
    expect(voyage.storm?.targetId).toBeDefined();
    expect(voyage.storm && voyage.planks.some((plank) => plank.instanceId === voyage.storm?.targetId)).toBe(true);
  });

  it("returns deterministic, gap-minimizing hints without mutating state", () => {
    const draft = stateWith(["o3", "deepseek-r1", "qwq-32b"], "openai");
    const before = JSON.stringify(draft);
    const hints = suggestMoves(draft, 3);
    expect(hints).toHaveLength(3);
    expect(hints).toEqual(suggestMoves(draft, 3));
    expect(hints[0].gapPercent).toBeLessThanOrEqual(hints[1].gapPercent);
    expect(hints[1].gapPercent).toBeLessThanOrEqual(hints[2].gapPercent);
    expect(JSON.stringify(draft)).toBe(before);
  });

  it("prioritizes an active storm target and omits replacements when archival storage is full", () => {
    const stormed = applyGameAction(createGame(), { type: "storm", seed: 5 });
    const targetId = stormed.storm?.targetId;
    expect(targetId).toBeDefined();
    expect(suggestMoves(stormed, 20).every((hint) => hint.action.type === "replace" && hint.action.instanceId === targetId)).toBe(true);

    const fullArchive: GameState = {
      ...createGame(),
      reclaimed: Array.from({ length: MAX_RECLAIMED }, (_, index) => ({ instanceId: `a${index}`, modelId: "gpt-35-turbo" })),
      nextId: MAX_RECLAIMED + 4,
    };
    const hints = suggestMoves(fullArchive, 100);
    expect(hints.some((hint) => hint.action.type === "replace")).toBe(false);
  });
});

describe("Theseus strict validation and sharing", () => {
  it("strictly rejects malformed, hostile, oversized, and unknown-card state", () => {
    const valid = createGame();
    const unknownCard = { ...valid, planks: [...valid.planks.slice(0, 2), { instanceId: "p999", modelId: "unknown" }] };
    expect(() => validateGameState(unknownCard)).toThrow(/Ismeretlen Thészeusz-deszkakártya/);

    const duplicateId = { ...valid, planks: [valid.planks[0], { ...valid.planks[1], instanceId: valid.planks[0].instanceId }, valid.planks[2]] };
    expect(() => validateGameState(duplicateId)).toThrow(/ismétlődő deszkaazonosító/);

    const badNumber = { ...valid, nextId: Number.NaN };
    expect(() => validateGameState(badNumber)).toThrow(/biztonságos egész/);

    const hostile = Object.create({ schema: GAME_SCHEMA });
    Object.assign(hostile, valid);
    expect(() => validateGameState(hostile)).toThrow(/egyszerű objektum/);

    const oversized = { ...valid, planks: Array.from({ length: MAX_PLANKS + 1 }, (_, index) => ({ instanceId: `x${index}`, modelId: "gpt-35-turbo" })) };
    expect(() => validateGameState(oversized)).toThrow(/3 és/);

    const cappedHistory = { ...valid, history: Array.from({ length: MAX_HISTORY + 1 }, (_, index) => ({ step: index, kind: "k", detail: "d" })) };
    expect(() => validateGameState(cappedHistory)).toThrow(/napló/);

    const hostileId = { ...valid, planks: [{ ...valid.planks[0], instanceId: "p1<script>" }, valid.planks[1], valid.planks[2]] };
    expect(() => validateGameState(hostileId)).toThrow(/csak betűt/);

    const counterCollision = { ...valid, nextId: 3 };
    expect(() => validateGameState(counterCollision)).toThrow(/következő deszkaazonosítónak/);
  });

  it("round-trips exact Unicode and rejects malformed or unversioned share payloads", () => {
    let state = createGame("gemini");
    state = applyGameAction(state, { type: "name", name: "Őrző ⛵ — 漢字 — العربية" });
    state = applyGameAction(state, { type: "add", modelId: "vibe-custom-blueprint" });
    const code = encodeGameLink(state);
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeGameLink(code)).toEqual(state);
    expect(() => decodeGameLink("%%%not-base64%%%")).toThrow(/Érvénytelen Thészeusz-megosztási kód/);
    expect(() => decodeGameLink("eyJ2IjoyLCJzIjp7fX0")).toThrow(/Nem támogatott Thészeusz-megosztási kód-adatcsomagverzió/);
  });

  it("keeps all public-history and provenance data in share payloads", () => {
    const game = createGame();
    const stormed = applyGameAction(game, { type: "storm", seed: 7 });
    const target = stormed.storm;
    if (!target) throw new Error("test fixture did not start storm");
    const replacementId = target.retiredModelId === "copilot-carrier" ? "gemini-25-flash" : "copilot-carrier";
    const replaced = applyGameAction(stormed, { type: "replace", instanceId: target.targetId, modelId: replacementId });
    const restored = decodeGameLink(encodeGameLink(replaced));
    expect(restored.originalIds).toEqual(replaced.originalIds);
    expect(restored.reclaimed).toEqual(replaced.reclaimed);
    expect(restored.history).toEqual(replaced.history);
  });
});
