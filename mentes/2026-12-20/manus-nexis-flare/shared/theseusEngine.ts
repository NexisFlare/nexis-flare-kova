/**
 * Pure, deterministic game engine for the fictional Thészeusz puzzle.
 *
 * This module makes no claim about real model availability or retirement. A storm
 * is only an in-game replacement challenge. Catalog scores and ability labels are
 * fictional game-design inputs; no ability changes scores outside the lead-family
 * multiplier defined below.
 */

import {
  FAMILIES,
  getPlank,
  PLANK_CATALOG,
  type FamilyId,
} from "./theseusCatalog";

export const GAME_SCHEMA = "nexis.theseus.v1" as const;
/** Practical safety cap for an extensible game board; this is deliberately not 48. */
export const MAX_PLANKS = 1024;
export const MAX_HISTORY = 1024;
export const MAX_RECLAIMED = 1024;
export const MAX_NEXT_ID = 1_000_000;

const MAX_NAME_LENGTH = 160;
const MAX_INSTANCE_ID_LENGTH = 128;
const MAX_HISTORY_KIND_LENGTH = 80;
const MAX_HISTORY_DETAIL_LENGTH = 1000;
const SCORE_SCALE = 100;
const LEAD_SCALE = 115;
const INSTANCE_ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

export type PlankInstance = { instanceId: string; modelId: string };
export type ReclaimedPlank = { instanceId: string; modelId: string };
export type GameHistoryEntry = { step: number; kind: string; detail: string };
export type StormState = {
  targetId: string;
  retiredModelId: string;
  seed: number;
};

export type GameState = {
  schema: typeof GAME_SCHEMA;
  name: string;
  lead: FamilyId;
  planks: PlankInstance[];
  originalIds: string[];
  reclaimed: ReclaimedPlank[];
  history: GameHistoryEntry[];
  nextId: number;
  storm: StormState | null;
  completedStorms: number;
};

export type GameAction =
  | { type: "add"; modelId: string }
  | { type: "remove"; instanceId: string }
  | { type: "replace"; instanceId: string; modelId: string }
  | { type: "lead"; lead: FamilyId }
  | { type: "name"; name: string }
  | { type: "storm"; seed: number }
  | { type: "cancel-storm" };

export type Balance = {
  lumen: number;
  aether: number;
  echo: number;
  gapPercent: number;
  stable: boolean;
  dominant: "lumen" | "aether" | "echo";
  leadPresent: boolean;
  originalPercent: number;
};

export type SuggestedMove = {
  action: GameAction;
  label: string;
  gapPercent: number;
  stable: boolean;
};

type ScaledTotals = {
  lumen: number;
  aether: number;
  echo: number;
  leadCount: number;
  originalCount: number;
  originalTotal: number;
};

const FAMILY_IDS = new Set<string>(FAMILIES.map(family => family.id));
const STATE_KEYS = new Set([
  "schema",
  "name",
  "lead",
  "planks",
  "originalIds",
  "reclaimed",
  "history",
  "nextId",
  "storm",
  "completedStorms",
]);
const PLANK_KEYS = new Set(["instanceId", "modelId"]);
const HISTORY_KEYS = new Set(["step", "kind", "detail"]);
const STORM_KEYS = new Set(["targetId", "retiredModelId", "seed"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function assertExactKeys(
  value: Record<string, unknown>,
  allowed: Set<string>,
  label: string
): void {
  for (const key of Object.keys(value)) {
    if (!allowed.has(key))
      throw new Error(`${label} nem támogatott mezőt tartalmaz: ${key}.`);
  }
}

function assertString(
  value: unknown,
  label: string,
  maxLength: number,
  allowEmpty = false
): string {
  if (
    typeof value !== "string" ||
    value.length > maxLength ||
    (!allowEmpty && value.length === 0)
  ) {
    throw new Error(
      `${label} legfeljebb ${maxLength} karakteres${allowEmpty ? " szöveg" : ", nem üres szöveg"} lehet.`
    );
  }
  return value;
}

function assertSafeInteger(value: unknown, label: string, minimum = 0): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < minimum
  ) {
    throw new Error(
      `${label} biztonságos egész szám${minimum !== 0 ? ` legyen, legalább ${minimum}` : " legyen"}.`
    );
  }
  return value;
}

function assertFamilyId(value: unknown, label: string): FamilyId {
  if (typeof value !== "string" || !FAMILY_IDS.has(value)) {
    throw new Error(`${label} ismert Thészeusz-család legyen.`);
  }
  return value as FamilyId;
}

function assertInstanceId(value: unknown, label: string): string {
  const instanceId = assertString(value, label, MAX_INSTANCE_ID_LENGTH);
  if (!INSTANCE_ID_PATTERN.test(instanceId)) {
    throw new Error(
      `${label} csak betűt, számot, kötőjelet és aláhúzást tartalmazhat.`
    );
  }
  return instanceId;
}

function validateModelId(value: unknown, label: string): string {
  const modelId = assertString(value, label, MAX_INSTANCE_ID_LENGTH);
  getPlank(modelId);
  return modelId;
}

function scaledScore(
  modelId: string,
  lead: FamilyId
): { lumen: number; aether: number; echo: number; isLead: boolean } {
  const plank = getPlank(modelId);
  const scale = plank.family === lead ? LEAD_SCALE : SCORE_SCALE;
  return {
    lumen: plank.lumen * scale,
    aether: plank.aether * scale,
    echo: plank.echo * scale,
    isLead: plank.family === lead,
  };
}

function totalsFor(
  state: Pick<GameState, "planks" | "lead" | "originalIds">
): ScaledTotals {
  const original = new Set(state.originalIds);
  let lumen = 0;
  let aether = 0;
  let echo = 0;
  let leadCount = 0;
  let originalCount = 0;

  for (const plank of state.planks) {
    const score = scaledScore(plank.modelId, state.lead);
    lumen += score.lumen;
    aether += score.aether;
    echo += score.echo;
    if (score.isLead) leadCount += 1;
    if (original.has(plank.instanceId)) originalCount += 1;
  }
  return {
    lumen,
    aether,
    echo,
    leadCount,
    originalCount,
    originalTotal: state.originalIds.length,
  };
}

function balanceFromTotals(totals: ScaledTotals, plankCount: number): Balance {
  const max = Math.max(totals.lumen, totals.aether, totals.echo);
  const min = Math.min(totals.lumen, totals.aether, totals.echo);
  const gap = max - min;
  const dominant: Balance["dominant"] =
    totals.lumen >= totals.aether && totals.lumen >= totals.echo
      ? "lumen"
      : totals.aether >= totals.echo
        ? "aether"
        : "echo";
  // The comparison stays in scaled integer units: exactly 10% is stable.
  const triangleStable = max > 0 && gap * 100 <= max * 10;
  return {
    lumen: totals.lumen / SCORE_SCALE,
    aether: totals.aether / SCORE_SCALE,
    echo: totals.echo / SCORE_SCALE,
    gapPercent: max === 0 ? 100 : (gap * 100) / max,
    stable: triangleStable && plankCount >= 3 && totals.leadCount >= 1,
    dominant,
    leadPresent: totals.leadCount >= 1,
    // Material retention is measured against the original baseline, not the
    // current board size, so adding planks cannot dilute retained-original share.
    originalPercent:
      totals.originalTotal === 0
        ? 0
        : (totals.originalCount * 100) / totals.originalTotal,
  };
}

/**
 * Totals use integer hundredths: lead-family cards contribute score × 115 and all
 * other cards score × 100, then results are divided by 100 only for display.
 */
export function calculateBalance(state: GameState): Balance {
  const clean = validateGameState(state);
  return balanceFromTotals(totalsFor(clean), clean.planks.length);
}

function cardIdsForBalancedStart(lead: FamilyId): [string, string, string] {
  // This search is deterministic and runs only during game construction. It seeks
  // three different families (including the lead) and exact game-rule stability.
  for (let first = 0; first < PLANK_CATALOG.length; first += 1) {
    for (let second = first + 1; second < PLANK_CATALOG.length; second += 1) {
      for (let third = second + 1; third < PLANK_CATALOG.length; third += 1) {
        const cards = [
          PLANK_CATALOG[first],
          PLANK_CATALOG[second],
          PLANK_CATALOG[third],
        ];
        if (
          !cards.some(card => card.family === lead) ||
          new Set(cards.map(card => card.family)).size < 2
        )
          continue;
        const totals: ScaledTotals = {
          lumen: 0,
          aether: 0,
          echo: 0,
          leadCount: 0,
          originalCount: 3,
          originalTotal: 3,
        };
        for (const card of cards) {
          const scale = card.family === lead ? LEAD_SCALE : SCORE_SCALE;
          totals.lumen += card.lumen * scale;
          totals.aether += card.aether * scale;
          totals.echo += card.echo * scale;
          if (card.family === lead) totals.leadCount += 1;
        }
        if (balanceFromTotals(totals, 3).stable)
          return [cards[0].id, cards[1].id, cards[2].id];
      }
    }
  }
  throw new Error(`Nincs stabil, vegyes kezdődeszka a(z) ${lead} családhoz.`);
}

/** Creates a fresh, stable three-plank game without using time or randomness. */
export function createGame(lead: FamilyId = "openai"): GameState {
  const cleanLead = assertFamilyId(lead, "lead");
  const modelIds = cardIdsForBalancedStart(cleanLead);
  const planks = modelIds.map((modelId, index) => ({
    instanceId: `p${index + 1}`,
    modelId,
  }));
  const state: GameState = {
    schema: GAME_SCHEMA,
    name: "Modern Tézeusz",
    lead: cleanLead,
    planks,
    originalIds: planks.map(plank => plank.instanceId),
    reclaimed: [],
    history: [
      {
        step: 0,
        kind: "create",
        detail: "Determinista, vegyes kezdődeszka létrehozva.",
      },
    ],
    nextId: 4,
    storm: null,
    completedStorms: 0,
  };
  // Search construction guarantees this, but validation also gives callers a clean clone.
  return validateGameState(state);
}

function appendHistory(
  state: GameState,
  kind: string,
  detail: string
): GameState {
  if (state.history.length >= MAX_HISTORY) {
    throw new Error(
      `A napló elérte a ${MAX_HISTORY} bejegyzéses korlátot; a folytatás előtt exportálj JSON-t.`
    );
  }
  const prior = state.history[state.history.length - 1];
  const nextEntry: GameHistoryEntry = {
    step: prior ? prior.step + 1 : 0,
    kind,
    detail,
  };
  return { ...state, history: [...state.history, nextEntry] };
}

function normalizedSeedIndex(seed: number, length: number): number {
  // A tiny deterministic 32-bit mixer; it uses no host RNG or clock.
  let value = seed | 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x7feb352d);
  value ^= value >>> 15;
  value = Math.imul(value, 0x846ca68b);
  value ^= value >>> 16;
  return (value >>> 0) % length;
}

function targetWasReplaced(state: GameState, storm: StormState): boolean {
  return (
    !state.planks.some(plank => plank.instanceId === storm.targetId) &&
    state.reclaimed.some(
      plank =>
        plank.instanceId === storm.targetId &&
        plank.modelId === storm.retiredModelId
    )
  );
}

/** Resolves only an in-game challenge whose target was archived by a real replacement and whose board is stable. */
function resolveStormIfComplete(state: GameState): GameState {
  if (
    !state.storm ||
    !targetWasReplaced(state, state.storm) ||
    !calculateBalance(state).stable
  )
    return state;
  const completed = appendHistory(
    { ...state, storm: null, completedStorms: state.completedStorms + 1 },
    "storm-complete",
    "A játékon belüli vihar kihívás különböző cserével és helyreállított egyensúllyal lezárult."
  );
  return completed;
}

function ensureActionRecord(action: GameAction): Record<string, unknown> {
  if (!isRecord(action) || typeof action.type !== "string")
    throw new Error("A játéklépés támogatott, egyszerű objektum legyen.");
  const expectedFields: Record<GameAction["type"], Set<string>> = {
    add: new Set(["type", "modelId"]),
    remove: new Set(["type", "instanceId"]),
    replace: new Set(["type", "instanceId", "modelId"]),
    lead: new Set(["type", "lead"]),
    name: new Set(["type", "name"]),
    storm: new Set(["type", "seed"]),
    "cancel-storm": new Set(["type"]),
  };
  const fields = expectedFields[action.type as GameAction["type"]];
  if (!fields) throw new Error(`Nem támogatott játéklépés: ${action.type}.`);
  assertExactKeys(action, fields, "Játéklépés");
  return action;
}

function actionModelId(action: Record<string, unknown>): string {
  return validateModelId(action.modelId, "action.modelId");
}

function actionInstanceId(action: Record<string, unknown>): string {
  return assertInstanceId(action.instanceId, "action.instanceId");
}

function assertCanAllocateInstance(state: GameState): void {
  if (state.nextId >= MAX_NEXT_ID) {
    throw new Error(
      `Az új deszkaazonosítók elérték a ${MAX_NEXT_ID} értékű biztonsági korlátot; exportálj JSON-t.`
    );
  }
}

/**
 * Applies one action immutably. Draft boards may be visibly unbalanced; only the
 * storm completion check requires restored 10% balance. No action reads time,
 * randomness, a browser API, or external provider status.
 */
export function applyGameAction(
  state: GameState,
  action: GameAction
): GameState {
  const clean = validateGameState(state);
  const rawAction = ensureActionRecord(action);

  switch (rawAction.type) {
    case "add": {
      const modelId = actionModelId(rawAction);
      if (clean.planks.length >= MAX_PLANKS)
        throw new Error(
          `A hajó elérte a ${MAX_PLANKS} deszkás biztonsági korlátot.`
        );
      assertCanAllocateInstance(clean);
      const next: GameState = {
        ...clean,
        planks: [...clean.planks, { instanceId: `p${clean.nextId}`, modelId }],
        nextId: clean.nextId + 1,
      };
      return resolveStormIfComplete(
        appendHistory(next, "add", `Deszka hozzáadva: ${modelId}.`)
      );
    }
    case "remove": {
      const instanceId = actionInstanceId(rawAction);
      if (clean.storm?.targetId === instanceId)
        throw new Error(
          "Az aktív vihar cél-deszkáját cserélni kell, nem eltávolítani."
        );
      if (clean.planks.length <= 3)
        throw new Error(
          "A Tézeusz-hajón legalább három deszkának kell maradnia."
        );
      const current = clean.planks.find(
        plank => plank.instanceId === instanceId
      );
      if (!current) throw new Error(`Ismeretlen deszkapéldány: ${instanceId}.`);
      if (clean.reclaimed.length >= MAX_RECLAIMED) {
        throw new Error(
          `A megőrzött deszkák tárhelye elérte a ${MAX_RECLAIMED} elemes korlátot; exportálj JSON-t.`
        );
      }
      const next: GameState = {
        ...clean,
        planks: clean.planks.filter(plank => plank.instanceId !== instanceId),
        reclaimed: [
          ...clean.reclaimed,
          { instanceId: current.instanceId, modelId: current.modelId },
        ],
      };
      return resolveStormIfComplete(
        appendHistory(
          next,
          "remove",
          `Deszka eltávolítva és megőrizve: ${current.modelId}.`
        )
      );
    }
    case "replace": {
      const instanceId = actionInstanceId(rawAction);
      const modelId = actionModelId(rawAction);
      const index = clean.planks.findIndex(
        plank => plank.instanceId === instanceId
      );
      if (index < 0)
        throw new Error(`Ismeretlen deszkapéldány: ${instanceId}.`);
      const previous = clean.planks[index];
      if (clean.storm && previous.modelId === modelId) {
        throw new Error(
          "Vihar alatt a cserekártyának különböző modellnek kell lennie."
        );
      }
      if (clean.reclaimed.length >= MAX_RECLAIMED) {
        throw new Error(
          `A megőrzött deszkák tárhelye elérte a ${MAX_RECLAIMED} elemes korlátot; exportálj JSON-t.`
        );
      }
      assertCanAllocateInstance(clean);
      const planks = clean.planks.slice();
      planks[index] = { instanceId: `p${clean.nextId}`, modelId };
      const next: GameState = {
        ...clean,
        planks,
        reclaimed: [
          ...clean.reclaimed,
          { instanceId: previous.instanceId, modelId: previous.modelId },
        ],
        nextId: clean.nextId + 1,
      };
      return resolveStormIfComplete(
        appendHistory(
          next,
          "replace",
          `Deszkacsere: ${previous.modelId} → ${modelId}.`
        )
      );
    }
    case "lead": {
      const lead = assertFamilyId(rawAction.lead, "action.lead");
      const next = { ...clean, lead };
      return resolveStormIfComplete(
        appendHistory(next, "lead", `Vezércsalád beállítva: ${lead}.`)
      );
    }
    case "name": {
      const name = assertString(
        rawAction.name,
        "action.name",
        MAX_NAME_LENGTH,
        true
      );
      const next = { ...clean, name };
      return resolveStormIfComplete(
        appendHistory(next, "name", "A hajó neve megváltozott.")
      );
    }
    case "storm": {
      const seed = assertSafeInteger(
        rawAction.seed,
        "action.seed",
        Number.MIN_SAFE_INTEGER
      );
      if (clean.storm) throw new Error("Már aktív egy vihar kihívás.");
      if (!calculateBalance(clean).stable)
        throw new Error(
          "Vihart csak stabil, vízen úszó hajóról lehet indítani."
        );
      const original = new Set(clean.originalIds);
      const originalCandidates = clean.planks.filter(plank =>
        original.has(plank.instanceId)
      );
      // First voyages prefer retained material from the original board. Once every
      // original was changed, later voyages may challenge any current plank.
      const candidates =
        originalCandidates.length > 0 ? originalCandidates : clean.planks;
      const target = candidates[normalizedSeedIndex(seed, candidates.length)];
      const next: GameState = {
        ...clean,
        storm: {
          targetId: target.instanceId,
          retiredModelId: target.modelId,
          seed,
        },
      };
      return appendHistory(
        next,
        "storm-start",
        `Determinisztikus vihar kihívás indult: ${target.instanceId}.`
      );
    }
    case "cancel-storm": {
      if (!clean.storm) throw new Error("Nincs aktív vihar kihívás.");
      return appendHistory(
        { ...clean, storm: null },
        "storm-cancel",
        "A vihar kihívás megszakítva."
      );
    }
    default:
      throw new Error(`Nem támogatott játéklépés: ${String(rawAction.type)}.`);
  }
}

/**
 * Finds deterministic add/replace suggestions using one precomputed board total.
 * Every candidate is evaluated with constant-time arithmetic rather than calling
 * calculateBalance for each board/candidate combination.
 */
export function suggestMoves(state: GameState, limit = 3): SuggestedMove[] {
  const clean = validateGameState(state);
  if (!Number.isSafeInteger(limit) || limit < 0)
    throw new Error(
      "A javaslatok száma nemnegatív, biztonságos egész szám legyen."
    );
  if (limit === 0) return [];

  const base = totalsFor(clean);
  const original = new Set(clean.originalIds);
  const candidates: SuggestedMove[] = [];
  const stormTargetIsLive = clean.storm
    ? clean.planks.some(plank => plank.instanceId === clean.storm?.targetId)
    : false;
  const evaluate = (
    action: GameAction,
    label: string,
    lumen: number,
    aether: number,
    echo: number,
    leadCount: number,
    originalCount: number
  ): void => {
    const balance = balanceFromTotals(
      {
        lumen,
        aether,
        echo,
        leadCount,
        originalCount,
        originalTotal: base.originalTotal,
      },
      clean.planks.length + (action.type === "add" ? 1 : 0)
    );
    candidates.push({
      action,
      label,
      gapPercent: balance.gapPercent,
      stable: balance.stable,
    });
  };

  for (const current of clean.planks) {
    // An active storm can only be solved by replacing its target; replacement
    // suggestions for other planks would distract while that target is live. Once
    // the real target is archived, ordinary repairs may restore flotation.
    if (stormTargetIsLive && current.instanceId !== clean.storm?.targetId)
      continue;
    if (clean.reclaimed.length >= MAX_RECLAIMED) continue;
    const currentScore = scaledScore(current.modelId, clean.lead);
    const currentWasOriginal = original.has(current.instanceId) ? 1 : 0;
    for (const card of PLANK_CATALOG) {
      // Replacing with an identical model has no useful balancing effect. During a
      // storm it is explicitly invalid; outside a storm this skip keeps hints useful.
      if (card.id === current.modelId) continue;
      const cardScore = scaledScore(card.id, clean.lead);
      evaluate(
        { type: "replace", instanceId: current.instanceId, modelId: card.id },
        `Csere: ${current.modelId} → ${card.name}`,
        base.lumen - currentScore.lumen + cardScore.lumen,
        base.aether - currentScore.aether + cardScore.aether,
        base.echo - currentScore.echo + cardScore.echo,
        base.leadCount -
          (currentScore.isLead ? 1 : 0) +
          (cardScore.isLead ? 1 : 0),
        base.originalCount - currentWasOriginal
      );
    }
  }

  if (
    (!clean.storm || !stormTargetIsLive) &&
    clean.planks.length < MAX_PLANKS &&
    clean.nextId < MAX_NEXT_ID
  ) {
    for (const card of PLANK_CATALOG) {
      const cardScore = scaledScore(card.id, clean.lead);
      evaluate(
        { type: "add", modelId: card.id },
        `Hozzáadás: ${card.name}`,
        base.lumen + cardScore.lumen,
        base.aether + cardScore.aether,
        base.echo + cardScore.echo,
        base.leadCount + (cardScore.isLead ? 1 : 0),
        base.originalCount
      );
    }
  }

  return candidates
    .sort((left, right) => {
      // With no lead-family plank, only a stable result can make the vessel float;
      // present these repairs before a numerically smaller but still drydock move.
      if (base.leadCount === 0 && left.stable !== right.stable)
        return left.stable ? -1 : 1;
      const gapDifference = left.gapPercent - right.gapPercent;
      if (gapDifference !== 0) return gapDifference;
      if (left.stable !== right.stable) return left.stable ? -1 : 1;
      return left.label.localeCompare(right.label);
    })
    .slice(0, limit);
}

/**
 * Strictly validates an imported state and returns a detached, JSON-safe clone.
 * It rejects unknown cards, oversized collections, duplicate instances, non-finite
 * numeric values, exotic object prototypes, and unsupported fields.
 */
export function validateGameState(value: unknown): GameState {
  if (!isRecord(value))
    throw new Error("A játékállapot egyszerű objektum legyen.");
  assertExactKeys(value, STATE_KEYS, "Játékállapot");
  if (value.schema !== GAME_SCHEMA)
    throw new Error(
      `Nem támogatott Thészeusz-játékséma: ${String(value.schema)}.`
    );

  const name = assertString(
    value.name,
    "A játékállapot neve",
    MAX_NAME_LENGTH,
    true
  );
  const lead = assertFamilyId(value.lead, "A játékállapot vezércsaládja");
  const nextId = assertSafeInteger(
    value.nextId,
    "A játékállapot következő azonosítója",
    1
  );
  if (nextId > MAX_NEXT_ID)
    throw new Error(
      `A játékállapot következő azonosítója legfeljebb ${MAX_NEXT_ID} lehet.`
    );
  const completedStorms = assertSafeInteger(
    value.completedStorms,
    "A játékállapot lezárt viharszáma"
  );

  if (
    !Array.isArray(value.planks) ||
    value.planks.length < 3 ||
    value.planks.length > MAX_PLANKS
  ) {
    throw new Error(
      `A játékállapot deszkái 3 és ${MAX_PLANKS} közötti számú elemet tartalmazzanak.`
    );
  }
  const planks: PlankInstance[] = value.planks.map((entry, index) => {
    if (!isRecord(entry))
      throw new Error(`A(z) ${index}. deszka egyszerű objektum legyen.`);
    assertExactKeys(entry, PLANK_KEYS, `A(z) ${index}. deszka`);
    return {
      instanceId: assertInstanceId(
        entry.instanceId,
        `A(z) ${index}. deszka azonosítója`
      ),
      modelId: validateModelId(
        entry.modelId,
        `A(z) ${index}. deszka modellazonosítója`
      ),
    };
  });
  const plankIds = new Set(planks.map(plank => plank.instanceId));
  if (plankIds.size !== planks.length)
    throw new Error("A játékállapot ismétlődő deszkaazonosítókat tartalmaz.");

  if (
    !Array.isArray(value.originalIds) ||
    value.originalIds.length > MAX_PLANKS
  ) {
    throw new Error(
      `A játékállapot eredeti azonosítói legfeljebb ${MAX_PLANKS} elemet tartalmazhatnak.`
    );
  }
  const originalIds = value.originalIds.map((id, index) =>
    assertInstanceId(id, `Az eredeti azonosítók ${index}. eleme`)
  );
  if (new Set(originalIds).size !== originalIds.length)
    throw new Error("A játékállapot ismétlődő eredeti azonosítókat tartalmaz.");

  if (
    !Array.isArray(value.reclaimed) ||
    value.reclaimed.length > MAX_RECLAIMED
  ) {
    throw new Error(
      `A játékállapot megőrzött deszkái legfeljebb ${MAX_RECLAIMED} elemet tartalmazhatnak.`
    );
  }
  const reclaimed: ReclaimedPlank[] = value.reclaimed.map((entry, index) => {
    if (!isRecord(entry))
      throw new Error(
        `A(z) ${index}. megőrzött deszka egyszerű objektum legyen.`
      );
    assertExactKeys(entry, PLANK_KEYS, `A(z) ${index}. megőrzött deszka`);
    return {
      instanceId: assertInstanceId(
        entry.instanceId,
        `A(z) ${index}. megőrzött deszka azonosítója`
      ),
      modelId: validateModelId(
        entry.modelId,
        `A(z) ${index}. megőrzött deszka modellazonosítója`
      ),
    };
  });
  const reclaimedIds = new Set(reclaimed.map(plank => plank.instanceId));
  if (
    reclaimedIds.size !== reclaimed.length ||
    reclaimed.some(plank => plankIds.has(plank.instanceId))
  ) {
    throw new Error(
      "A játékállapot ismétlődő élő vagy megőrzött deszkaazonosítókat tartalmaz."
    );
  }
  const historicalIds = new Set(
    Array.from(plankIds).concat(Array.from(reclaimedIds))
  );
  if (originalIds.some(id => !historicalIds.has(id)))
    throw new Error(
      "Minden eredeti azonosítónak élő vagy megőrzött deszkára kell mutatnia."
    );
  const highestGeneratedId = Array.from(historicalIds).reduce((highest, id) => {
    const match = /^p([1-9]\d*)$/.exec(id);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);
  if (nextId <= highestGeneratedId) {
    throw new Error(
      "A következő deszkaazonosítónak nagyobbnak kell lennie minden korábbi p-sorszámnál."
    );
  }

  if (!Array.isArray(value.history) || value.history.length > MAX_HISTORY) {
    throw new Error(
      `A játékállapot naplója legfeljebb ${MAX_HISTORY} bejegyzést tartalmazhat.`
    );
  }
  let priorStep = -1;
  const history: GameHistoryEntry[] = value.history.map((entry, index) => {
    if (!isRecord(entry))
      throw new Error(
        `A(z) ${index}. naplóbejegyzés egyszerű objektum legyen.`
      );
    assertExactKeys(entry, HISTORY_KEYS, `A(z) ${index}. naplóbejegyzés`);
    const step = assertSafeInteger(
      entry.step,
      `A(z) ${index}. naplóbejegyzés lépése`
    );
    if (step <= priorStep)
      throw new Error("A játéknapló lépéseinek szigorúan növekedniük kell.");
    priorStep = step;
    return {
      step,
      kind: assertString(
        entry.kind,
        `A(z) ${index}. naplóbejegyzés típusa`,
        MAX_HISTORY_KIND_LENGTH
      ),
      detail: assertString(
        entry.detail,
        `A(z) ${index}. naplóbejegyzés részlete`,
        MAX_HISTORY_DETAIL_LENGTH,
        true
      ),
    };
  });

  let storm: StormState | null = null;
  if (value.storm !== null) {
    if (!isRecord(value.storm))
      throw new Error(
        "A játékállapot vihara null vagy egyszerű objektum legyen."
      );
    assertExactKeys(value.storm, STORM_KEYS, "A játékállapot vihara");
    const targetId = assertInstanceId(
      value.storm.targetId,
      "A vihar célazonosítója"
    );
    const retiredModelId = validateModelId(
      value.storm.retiredModelId,
      "A vihar kiváltott modellazonosítója"
    );
    const seed = assertSafeInteger(
      value.storm.seed,
      "A vihar magértéke",
      Number.MIN_SAFE_INTEGER
    );
    const currentTarget = planks.find(plank => plank.instanceId === targetId);
    const archivedTarget = reclaimed.find(
      plank => plank.instanceId === targetId && plank.modelId === retiredModelId
    );
    if (
      (currentTarget && currentTarget.modelId !== retiredModelId) ||
      (!currentTarget && !archivedTarget)
    ) {
      throw new Error(
        "A vihar céljának az aktuális vagy egy megőrzött csere-deszkára kell mutatnia."
      );
    }
    storm = { targetId, retiredModelId, seed };
  }

  return {
    schema: GAME_SCHEMA,
    name,
    lead,
    planks,
    originalIds,
    reclaimed,
    history,
    nextId,
    storm,
    completedStorms,
  };
}
