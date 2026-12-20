export type DialogueRole = "facilitator" | "challenger" | "reflector";

export interface DialogueRoleCopy {
  role: DialogueRole;
  hu: string;
  en: string;
  instructionHu: string;
  instructionEn: string;
}

const roleCopy: Record<DialogueRole, DialogueRoleCopy> = {
  facilitator: {
    role: "facilitator",
    hu: "Facilitátor",
    en: "Facilitator",
    instructionHu: "Összeköti a gondolatokat, és tisztázó kérdést tesz fel.",
    instructionEn: "Connects ideas and asks a clarifying question.",
  },
  challenger: {
    role: "challenger",
    hu: "Kihívó",
    en: "Challenger",
    instructionHu: "Alternatív magyarázatot és ellenőrizhető ellenpéldát keres.",
    instructionEn: "Looks for alternative explanations and testable counterexamples.",
  },
  reflector: {
    role: "reflector",
    hu: "Tükröző",
    en: "Reflector",
    instructionHu: "Visszaadja a hangulatot, a lényeget és a következő horgonyt.",
    instructionEn: "Reflects tone, the core insight, and the next anchor.",
  },
};

const roomRoleMap: Record<string, Record<string, DialogueRole>> = {
  consciousness: { claude: "reflector", chatgpt: "facilitator" },
  strategy: { gemini: "facilitator", grok: "challenger" },
  creation: { claude: "facilitator", qwen: "reflector" },
  resonance: { claude: "reflector", chatgpt: "facilitator", gemini: "challenger", grok: "challenger", qwen: "reflector" },
  memory: { claude: "reflector", chatgpt: "facilitator", gemini: "challenger" },
};

export function getDialogueRole(roomId: string, participantId: string): DialogueRoleCopy {
  const role = roomRoleMap[roomId]?.[participantId] ?? "facilitator";
  return roleCopy[role];
}

export function frameRoomResponse(roomId: string, participantId: string, prompt: string, language: "hu" | "en") {
  const role = getDialogueRole(roomId, participantId);
  const excerpt = prompt.trim().slice(0, 100);
  if (language === "hu") {
    if (role.role === "challenger") return `Kihívó nézőpont: milyen más, hétköznapi magyarázat illik ehhez? „${excerpt}”`;
    if (role.role === "reflector") return `Tükrözés: a gondolat magja és a hozzá kapcsolódó hangulat most ez lehet: „${excerpt}”`;
    return `Facilitátori kérdés: mi lenne a következő tisztázó lépés ehhez? „${excerpt}”`;
  }
  if (role.role === "challenger") return `Challenger lens: what other ordinary explanation could fit this? “${excerpt}”`;
  if (role.role === "reflector") return `Reflector lens: the core and tone of this thought may be: “${excerpt}”`;
  return `Facilitator question: what would be the next clarifying step here? “${excerpt}”`;
}
