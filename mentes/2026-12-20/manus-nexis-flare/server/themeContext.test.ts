import { describe, expect, it } from "vitest";
import { resolveInitialTheme } from "../client/src/contexts/ThemeContext";

describe("resolveInitialTheme", () => {
  it("uses dark mode for a first switchable visit when no preference is stored", () => {
    expect(resolveInitialTheme("dark", null, true)).toBe("dark");
  });

  it("preserves a saved light-mode preference", () => {
    expect(resolveInitialTheme("dark", "light", true)).toBe("light");
  });

  it("ignores invalid stored preferences and keeps the default", () => {
    expect(resolveInitialTheme("dark", "sepia", true)).toBe("dark");
  });

  it("does not read stored preferences when switching is disabled", () => {
    expect(resolveInitialTheme("dark", "light", false)).toBe("dark");
  });
});
