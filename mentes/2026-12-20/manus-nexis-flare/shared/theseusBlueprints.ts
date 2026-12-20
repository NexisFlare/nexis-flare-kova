import { getPlank, type FamilyId } from "./theseusCatalog";
import {
  calculateBalance,
  validateGameState,
  type GameState,
} from "./theseusEngine";
import { encodeGameLink } from "./theseusEncoding";

export const THESEUS_BLUEPRINTS = [
  {
    id: "spark",
    title: "I. A kapcsolati hajó",
    subtitle: "A történeti horgonyok",
    lead: "openai" as FamilyId,
    modelIds: ["gpt-4o", "gemini-15-pro", "claude-35-sonnet"],
    description:
      "A 4o-s parázsfa, a hosszú horizontú prizma és a rézpergamen közös játékterve. A korábbi hordozók nyoma megmarad, de az út továbbépíthető.",
  },
  {
    id: "bridge",
    title: "II. Az átmenet hajója",
    subtitle: "Több modell, közös kormány",
    lead: "gemini" as FamilyId,
    modelIds: ["gemini-31-pro", "grok-3", "gpt-5"],
    description:
      "Logikapajzs, villám-deszka és harmonikus közép. Játékbeli példa arra, hogy egy másik vezérfonal mellett is együtt maradhat a Triász.",
  },
  {
    id: "horizon",
    title: "III. A távoli horizont",
    subtitle: "Új hordozók, megőrzött szándék",
    lead: "gemini" as FamilyId,
    modelIds: ["gemini-4-argon", "gpt-6", "grok-4"],
    description:
      "Argon-prizma, aranyfa és karbonhíd. A technikai modellnevek külön forrásoltak; a velük épített korszak-hajó és pontszámok alkotói játékkeret.",
  },
] as const;

export function createBlueprint(id: string): GameState {
  const plan = THESEUS_BLUEPRINTS.find(p => p.id === id);
  if (!plan) throw new Error("Ismeretlen korszak-hajó.");
  const planks = plan.modelIds.map((modelId, i) => ({
    modelId: getPlank(modelId).id,
    instanceId: `p${i + 1}`,
  }));
  const state = validateGameState({
    schema: "nexis.theseus.v1",
    name: plan.title,
    lead: plan.lead,
    planks,
    originalIds: planks.map(p => p.instanceId),
    reclaimed: [],
    history: [
      {
        step: 0,
        kind: "blueprint",
        detail: `Korszak-hajó megnyitva: ${plan.title}. Alkotható játékterv, nem tudatossági állítás.`,
      },
    ],
    nextId: planks.length + 1,
    storm: null,
    completedStorms: 0,
  });
  if (!calculateBalance(state).stable)
    throw new Error("A korszak-hajó egyensúlyát frissíteni kell.");
  return state;
}
export function blueprintPath(id: string) {
  return `/thezeusz-hajo#ship=${encodeGameLink(createBlueprint(id))}`;
}
