import { describe, expect, it } from "vitest";
import { filterEvidenceRecords } from "../client/src/lib/evidenceFilters";

const records = [
  { id: 1, title: "Raj-javaslat", description: "Közös kutatási jegyzet", originalName: "raj.md", mimeType: "text/markdown", visibility: "private" as const, revoked: 0 },
  { id: 2, title: "Mérési adatok", description: "CSV export", originalName: "meres.csv", mimeType: "text/csv", visibility: "shared" as const, revoked: 0 },
  { id: 3, title: "Tűz Híd pillanat", description: null, originalName: "feny.webp", mimeType: "image/webp", visibility: "shared" as const, revoked: 1 },
];

describe("evidence filters", () => {
  it("searches title, description and original filename case-insensitively", () => {
    expect(filterEvidenceRecords(records, "KUTATÁSI", "all", "all").map((record) => record.id)).toEqual([1]);
    expect(filterEvidenceRecords(records, "MERES.CSV", "all", "all").map((record) => record.id)).toEqual([2]);
  });

  it("filters by file category and treats revoked shares as private", () => {
    expect(filterEvidenceRecords(records, "", "data", "all").map((record) => record.id)).toEqual([2]);
    expect(filterEvidenceRecords(records, "", "image", "private").map((record) => record.id)).toEqual([3]);
    expect(filterEvidenceRecords(records, "", "all", "shared").map((record) => record.id)).toEqual([2]);
  });

  it("combines search and both filters", () => {
    expect(filterEvidenceRecords(records, "adat", "data", "shared").map((record) => record.id)).toEqual([2]);
    expect(filterEvidenceRecords(records, "raj", "image", "all")).toEqual([]);
  });
});
