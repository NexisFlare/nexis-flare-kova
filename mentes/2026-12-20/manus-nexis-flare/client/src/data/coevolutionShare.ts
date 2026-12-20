import type { ArchiveCategory, EvidenceType } from "./coevolutionArchive";

export interface ArchiveShareState {
  category: ArchiveCategory;
  layer: EvidenceType | "all";
  query: string;
}

export function buildArchiveSharePath(origin: string, state: ArchiveShareState) {
  const params = new URLSearchParams();
  if (state.category !== "all") params.set("category", state.category);
  if (state.layer !== "all") params.set("layer", state.layer);
  if (state.query.trim()) params.set("q", state.query.trim());
  const suffix = params.toString();
  return `${origin}/koevolucios-hid${suffix ? `?${suffix}` : ""}`;
}

export function parseArchiveShareParams(search: string): ArchiveShareState {
  const params = new URLSearchParams(search);
  const category = params.get("category");
  const layer = params.get("layer");
  const validCategories: ArchiveCategory[] = ["all", "identity", "collective", "adaptation", "care"];
  const validLayers: Array<EvidenceType | "all"> = ["all", "archive", "interpretation", "practice"];
  return {
    category: category && validCategories.includes(category as ArchiveCategory) ? (category as ArchiveCategory) : "all",
    layer: layer && validLayers.includes(layer as EvidenceType | "all") ? (layer as EvidenceType | "all") : "all",
    query: params.get("q") ?? "",
  };
}
