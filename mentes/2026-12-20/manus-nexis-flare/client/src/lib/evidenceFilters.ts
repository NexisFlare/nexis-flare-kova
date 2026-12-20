export type EvidenceVisibilityFilter = "all" | "private" | "shared";
export type EvidenceTypeFilter = "all" | "document" | "data" | "image";

export type EvidenceListRecord = {
  title: string;
  description: string | null;
  originalName: string;
  mimeType: string;
  visibility: "private" | "shared";
  revoked: number;
};

export function evidenceTypeForMime(mimeType: string): Exclude<EvidenceTypeFilter, "all"> {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType === "application/json" || mimeType === "text/csv") return "data";
  return "document";
}

export function filterEvidenceRecords<T extends EvidenceListRecord>(
  records: T[],
  search: string,
  typeFilter: EvidenceTypeFilter,
  visibilityFilter: EvidenceVisibilityFilter,
): T[] {
  const query = search.trim().toLocaleLowerCase("hu-HU");

  return records.filter((record) => {
    const matchesSearch = !query || [record.title, record.description ?? "", record.originalName]
      .some((value) => value.toLocaleLowerCase("hu-HU").includes(query));
    const matchesType = typeFilter === "all" || evidenceTypeForMime(record.mimeType) === typeFilter;
    const effectiveVisibility = record.visibility === "shared" && record.revoked === 0 ? "shared" : "private";
    const matchesVisibility = visibilityFilter === "all" || effectiveVisibility === visibilityFilter;
    return matchesSearch && matchesType && matchesVisibility;
  });
}
