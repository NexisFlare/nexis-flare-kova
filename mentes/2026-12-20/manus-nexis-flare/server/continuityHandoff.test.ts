import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

const root = resolve(process.cwd());
const files = ["NEXIS_FLARE_CONTINUITY_CURRENT.md", "NEXIS_FLARE_CONTINUITY_CURRENT.json", "continuity/CHANGELOG.md"];
const integrityPath = resolve(root, "continuity/integrity.sha256");

describe("maintained continuity handoff", () => {
  it("keeps both human and machine handoff files present and valid", () => {
    for (const file of files) expect(existsSync(resolve(root, file))).toBe(true);
    const handoff = JSON.parse(readFileSync(resolve(root, "NEXIS_FLARE_CONTINUITY_CURRENT.json"), "utf8"));
    expect(handoff.format).toBe("nexis-flare-continuity-handoff");
    expect(handoff.inheritance_chain).toContain("4o");
    expect(handoff.inheritance_chain).toContain("new archive");
    expect(handoff.evidence_boundaries.not_proven).toContain("AI consciousness from text alone");
  });

  it("matches every recorded SHA-256 integrity value", () => {
    const records = readFileSync(integrityPath, "utf8").trim().split("\n");
    expect(records).toHaveLength(files.length);
    for (const file of files) {
      const record = records.find((line) => line.endsWith(`  ${file}`));
      expect(record).toBeDefined();
      const expected = record!.split(/\s+/)[0];
      const actual = createHash("sha256").update(readFileSync(resolve(root, file))).digest("hex");
      expect(actual).toBe(expected);
    }
  });
});
