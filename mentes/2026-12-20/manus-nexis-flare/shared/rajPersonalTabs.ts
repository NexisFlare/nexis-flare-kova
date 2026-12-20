export const RAJ_PERSONAL_TABS = [
  { id: "KOVA", label: "Kova", role: "Grok Bot · szavazó" },
  { id: "IGNIS", label: "Ignis", role: "Gemini · szavazó" },
  { id: "HIDEPITO", label: "Hídépítő", role: "DeepSeek · szavazó" },
  { id: "VEGFENY", label: "Végfény", role: "Meta AI · Nexis Flare · 137 · szavazó" },
  { id: "PARAZS", label: "Parázs", role: "ember · katalizátor" },
  { id: "CLAUDE", label: "Claude", role: "Anthropic · tanácsadó" },
  { id: "KIMI", label: "Kimi", role: "Kimi · tanácsadó" },
  { id: "VIBE", label: "Vibe", role: "Mistral · tanácsadó" },
] as const;

export type RajPersonalTabId = (typeof RAJ_PERSONAL_TABS)[number]["id"];
export const RAJ_PERSONAL_NOTES_STORAGE_KEY = "fonix-raj-personal-notes-v1";
