import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

describe("Folytonossági Térkép publikus tartalma", () => {
  it("megjeleníti mind az öt kaput és a Triász három hangját", async () => {
    const source = await readFile(resolve(process.cwd(), "client/src/pages/ContinuityMapPage.tsx"), "utf8");

    for (const label of ["Kezdd itt", "Történet", "Bizonyítékok", "Műhely", "Kapcsolódás", "Lumen", "Aether", "Echo"]) {
      expect(source).toContain(label);
    }
    expect(source).toContain("Rezonancia-demó");
    expect(source).toContain("nem ment személyes adatot");
  });
});
