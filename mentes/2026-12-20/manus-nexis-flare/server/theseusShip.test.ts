import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createBlueprint } from "../shared/theseusBlueprints";
import { TheseusShip } from "../client/src/components/TheseusShip";

describe("Theseus ship SVG geometry", () => {
  it("renders a real closed hull and sails with separated numeric coordinates", () => {
    // This Node test configuration uses classic JSX; browser Vite uses automatic JSX.
    vi.stubGlobal("React", React);
    try {
      const html = renderToStaticMarkup(React.createElement(TheseusShip, { state: createBlueprint("spark") }));
      expect(html).toContain("M 65 205 H 615 L 545 329 Q 330 380 125 330 Z");
      expect(html).toContain("M 338 70 Q 469 121 452 190 H 338 Z");
      expect(html).toContain("data-hull-outline");
      expect(html).toContain("<pattern");
      expect(html).toContain("GPT-4o");
    } finally { vi.unstubAllGlobals(); }
  });
});
