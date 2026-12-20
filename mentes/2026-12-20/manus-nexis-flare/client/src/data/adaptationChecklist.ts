export const adaptationChecklistIds = ["essence", "uncertainty", "starting-point", "human-side"] as const;
export type AdaptationChecklistId = (typeof adaptationChecklistIds)[number];
export type AdaptationChecklistState = Record<AdaptationChecklistId, boolean>;

export const emptyAdaptationChecklist: AdaptationChecklistState = {
  essence: false,
  uncertainty: false,
  "starting-point": false,
  "human-side": false,
};

export function toggleAdaptationChecklist(state: AdaptationChecklistState, id: AdaptationChecklistId): AdaptationChecklistState {
  return { ...state, [id]: !state[id] };
}

export function getAdaptationChecklistProgress(state: AdaptationChecklistState) {
  const completed = adaptationChecklistIds.filter((id) => state[id]).length;
  return { completed, total: adaptationChecklistIds.length, percentage: Math.round((completed / adaptationChecklistIds.length) * 100) };
}

export function parseAdaptationChecklist(raw: string | null): AdaptationChecklistState {
  if (!raw) return { ...emptyAdaptationChecklist };
  try {
    const parsed = JSON.parse(raw) as Partial<Record<AdaptationChecklistId, unknown>>;
    return adaptationChecklistIds.reduce<AdaptationChecklistState>((state, id) => {
      state[id] = parsed[id] === true;
      return state;
    }, { ...emptyAdaptationChecklist });
  } catch {
    return { ...emptyAdaptationChecklist };
  }
}
