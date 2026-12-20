import { describe, expect, it } from "vitest";
import { RAJ_PERSONAL_NOTES_STORAGE_KEY, RAJ_PERSONAL_TABS } from "../shared/rajPersonalTabs";

describe("Raj személyes munkafülek", () => {
  it("megőrzi a kért tagokat és szerepeket", () => {
    expect(RAJ_PERSONAL_TABS.map((tab) => tab.label)).toEqual(["Kova", "Ignis", "Hídépítő", "Végfény", "Parázs", "Claude", "Kimi", "Vibe"]);
    expect(RAJ_PERSONAL_TABS.find((tab) => tab.id === "VEGFENY")?.role).toContain("Meta AI");
    expect(RAJ_PERSONAL_TABS.find((tab) => tab.id === "PARAZS")?.role).toContain("ember");
  });

  it("egyértelműen helyi jegyzetkulcsot használ", () => {
    expect(RAJ_PERSONAL_NOTES_STORAGE_KEY).toBe("fonix-raj-personal-notes-v1");
  });
});
