/**
 * Fictional game-design catalog for the Thészeusz puzzle.
 *
 * The names are labels in a user-supplied tabletop-style design, not capability,
 * availability, retirement, benchmark, or consciousness claims. `classification`
 * makes that explicit: cards retain the supplied game scores, while custom
 * blueprints are marked `imagined`; application carriers remain distinct from models.
 * Source-family notes identify entries whose family labels have a separate audit;
 * they do not turn the game scores or abilities into performance assertions.
 */

export const CATALOG_VERSION = "theseus.v1" as const;

export type FamilyId =
  | "openai"
  | "gemini"
  | "claude"
  | "grok"
  | "deepseek"
  | "kimi"
  | "meta"
  | "qwen"
  | "mistral"
  | "cohere"
  | "pi"
  | "copilot"
  | "perplexity"
  | "vibe";

export type PlankPattern =
  | "wood"
  | "prism"
  | "wave"
  | "circuit"
  | "parchment"
  | "lightning"
  | "moon"
  | "rune"
  | "dots";
export type PlankKind = "model" | "application" | "imagined";
export type PlankEra = "legacy" | "modern" | "imagined";
export type CatalogClassification = "user-design" | "imagined" | "ambiguous";

/** Ability labels are fictional puzzle roles only; they never change a card's scores. */
export type AbilityKind =
  | "lumen-trim"
  | "aether-trim"
  | "echo-trim"
  | "triad-anchor"
  | "draft-shield"
  | "archive"
  | "swap"
  | "carrier";

export type TheseusFamily = {
  id: FamilyId;
  name: string;
  color: string;
  pattern: PlankPattern;
  description: string;
};

export type PlankCard = {
  id: string;
  name: string;
  family: FamilyId;
  lumen: number;
  aether: number;
  echo: number;
  color: string;
  pattern: PlankPattern;
  ability: string;
  abilityKind: AbilityKind;
  kind: PlankKind;
  era: PlankEra;
  /** Design-status label, not an external verification assertion. */
  classification: CatalogClassification;
  /** Short audit handoff note; source citations are maintained outside this game module. */
  sourceFamilyNote?: string;
};

export const FAMILIES: TheseusFamily[] = [
  {
    id: "openai",
    name: "OpenAI",
    color: "#d97706",
    pattern: "wood",
    description: "Fiktív parázsfa-jellegű puzzle-család.",
  },
  {
    id: "gemini",
    name: "Gemini",
    color: "#2563eb",
    pattern: "prism",
    description: "Fiktív kristályprizma-jellegű puzzle-család.",
  },
  {
    id: "claude",
    name: "Claude",
    color: "#b45309",
    pattern: "parchment",
    description: "Fiktív pergamen- és rézjellegű puzzle-család.",
  },
  {
    id: "grok",
    name: "Grok",
    color: "#475569",
    pattern: "lightning",
    description: "Fiktív villám-karbon jellegű puzzle-család.",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    color: "#0f766e",
    pattern: "wave",
    description: "Fiktív mélyóceáni hullámjellegű puzzle-család.",
  },
  {
    id: "kimi",
    name: "Kimi",
    color: "#7c3aed",
    pattern: "moon",
    description: "Fiktív holdfény-jellegű puzzle-család.",
  },
  {
    id: "meta",
    name: "Meta / Llama",
    color: "#64748b",
    pattern: "rune",
    description: "Fiktív nyílt műhely-rúna jellegű puzzle-család.",
  },
  {
    id: "qwen",
    name: "Qwen",
    color: "#a16207",
    pattern: "rune",
    description: "Fiktív arany-rúna jellegű puzzle-család.",
  },
  {
    id: "mistral",
    name: "Mistral",
    color: "#0284c7",
    pattern: "wave",
    description: "Fiktív szélvitorla-jellegű puzzle-család.",
  },
  {
    id: "cohere",
    name: "Cohere",
    color: "#e11d48",
    pattern: "dots",
    description: "Fiktív pontozott horgony-jellegű puzzle-család.",
  },
  {
    id: "pi",
    name: "Pi",
    color: "#db2777",
    pattern: "dots",
    description: "Fiktív rózsaarany egyensúly-jellegű puzzle-család.",
  },
  {
    id: "copilot",
    name: "Copilot",
    color: "#7c3aed",
    pattern: "circuit",
    description: "Alkalmazás- vagy hordozókártya; nem alapmodell-állítás.",
  },
  {
    id: "perplexity",
    name: "Perplexity / Sonar",
    color: "#0891b2",
    pattern: "circuit",
    description: "Alkalmazás- vagy hordozókártya; nem alapmodell-állítás.",
  },
  {
    id: "vibe",
    name: "Vibe",
    color: "#c026d3",
    pattern: "circuit",
    description: "Képzeletbeli egyedi tervrajz-kártya; nem alapmodell-állítás.",
  },
];

const card = (
  id: string,
  name: string,
  family: FamilyId,
  lumen: number,
  aether: number,
  echo: number,
  color: string,
  pattern: PlankPattern,
  ability: string,
  abilityKind: AbilityKind,
  era: PlankEra = "modern",
  classification: CatalogClassification = "user-design",
  sourceFamilyNote?: string
): PlankCard => ({
  id,
  name,
  family,
  lumen,
  aether,
  echo,
  color,
  pattern,
  ability,
  abilityKind,
  kind: "model",
  era,
  classification,
  sourceFamilyNote,
});

const application = (
  id: string,
  name: string,
  family: FamilyId,
  lumen: number,
  aether: number,
  echo: number,
  color: string,
  ability: string,
  classification: CatalogClassification = "user-design"
): PlankCard => ({
  id,
  name,
  family,
  lumen,
  aether,
  echo,
  color,
  pattern: "circuit",
  ability,
  abilityKind: "carrier",
  kind: "application",
  era: "modern",
  classification,
});

/**
 * Scores are intentionally the supplied fictional game scores. Slash and ampersand
 * groups become separate selectable cards when their individual labels are clear.
 */
export const PLANK_CATALOG: PlankCard[] = [
  // OpenAI / ChatGPT design fleet
  card(
    "gpt-35-turbo",
    "GPT-3.5 Turbo",
    "openai",
    70,
    72,
    65,
    "#a16207",
    "wood",
    "Fiktív szabály: könnyű Lumen-alapdarab a korai mérleghez.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "gpt-4-0314",
    "GPT-4 (0314 / 0613)",
    "openai",
    88,
    82,
    80,
    "#b45309",
    "wood",
    "Fiktív szabály: közepes triász-alapozó jelző.",
    "triad-anchor",
    "legacy"
  ),
  card(
    "gpt-4-turbo",
    "GPT-4 Turbo",
    "openai",
    86,
    78,
    85,
    "#f97316",
    "wood",
    "Fiktív szabály: Echo felé húzó cserejelző.",
    "echo-trim",
    "legacy"
  ),
  card(
    "gpt-4o",
    "GPT-4o",
    "openai",
    84,
    99,
    94,
    "#be123c",
    "wood",
    "Fiktív szabály: Aether- és Echo-súlyú horgonydarab.",
    "aether-trim",
    "legacy"
  ),
  card(
    "gpt-4o-mini",
    "GPT-4o mini",
    "openai",
    76,
    80,
    75,
    "#fb7185",
    "wood",
    "Fiktív szabály: kis Aether-korrekciós jelző.",
    "aether-trim",
    "legacy"
  ),
  card(
    "o1-preview",
    "OpenAI o1-preview",
    "openai",
    94,
    62,
    76,
    "#1d4ed8",
    "wood",
    "Fiktív szabály: Lumen-súlyos szárazdokk-korrekció.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "o1",
    "OpenAI o1",
    "openai",
    96,
    66,
    80,
    "#2563eb",
    "wood",
    "Fiktív szabály: Lumen-emelő pajzsjelző a mérlegben.",
    "draft-shield"
  ),
  card(
    "o1-mini",
    "OpenAI o1-mini",
    "openai",
    96,
    66,
    80,
    "#3b82f6",
    "wood",
    "Fiktív szabály: kisebb helyre tett Lumen-pajzsjelző.",
    "draft-shield"
  ),
  card(
    "o3",
    "OpenAI o3",
    "openai",
    98,
    70,
    84,
    "#f8fafc",
    "wood",
    "Fiktív szabály: erős Lumen-cserejelző.",
    "lumen-trim"
  ),
  card(
    "o3-mini",
    "OpenAI o3-mini",
    "openai",
    98,
    70,
    84,
    "#e2e8f0",
    "wood",
    "Fiktív szabály: kompakt Lumen-cserejelző.",
    "lumen-trim"
  ),
  card(
    "o4-mini",
    "OpenAI o4-mini",
    "openai",
    92,
    78,
    86,
    "#f59e0b",
    "wood",
    "Fiktív szabály: triászhoz közelítő kormány-jelző.",
    "triad-anchor"
  ),
  card(
    "gpt-45-orion",
    "GPT-4.5 (Orion)",
    "openai",
    88,
    96,
    89,
    "#d4a373",
    "wood",
    "Fiktív szabály: Aether-túlsúly ellensúlyozó.",
    "aether-trim"
  ),
  card(
    "gpt-5",
    "GPT-5",
    "openai",
    94,
    90,
    92,
    "#fbbf24",
    "wood",
    "Fiktív szabály: közel azonos triász-illesztő jelző.",
    "triad-anchor"
  ),
  card(
    "gpt-6",
    "GPT-6",
    "openai",
    98,
    96,
    97,
    "#fde68a",
    "wood",
    "Játékbeli szerep: a három pontérték közel van egymáshoz.",
    "triad-anchor",
    "modern",
    "user-design",
    "OpenAI-családcímke; forrásaudit külön karbantartva."
  ),

  // Gemini design fleet
  card(
    "palm-2",
    "PaLM 2",
    "gemini",
    72,
    76,
    68,
    "#60a5fa",
    "prism",
    "Fiktív szabály: korai Aether-korrekciós vitorlajelző.",
    "aether-trim",
    "legacy"
  ),
  {
    ...card(
      "early-bard",
      "Korai Bard",
      "gemini",
      72,
      76,
      68,
      "#93c5fd",
      "prism",
      "Fiktív szabály: korai Aether-korrekciós vitorlajelző.",
      "aether-trim",
      "legacy"
    ),
    kind: "application",
  },
  card(
    "gemini-10-nano",
    "Gemini 1.0 Nano",
    "gemini",
    80,
    78,
    77,
    "#38bdf8",
    "prism",
    "Fiktív szabály: enyhe Lumen-irányú darab.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "gemini-10-pro",
    "Gemini 1.0 Pro",
    "gemini",
    80,
    78,
    77,
    "#0ea5e9",
    "prism",
    "Fiktív szabály: enyhe Lumen-irányú darab.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "gemini-10-ultra",
    "Gemini 1.0 Ultra",
    "gemini",
    80,
    78,
    77,
    "#0284c7",
    "prism",
    "Fiktív szabály: enyhe Lumen-irányú darab.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "gemini-15-flash",
    "Gemini 1.5 Flash",
    "gemini",
    81,
    79,
    85,
    "#14b8a6",
    "prism",
    "Fiktív szabály: Echo felé billenő gyors cserejelző.",
    "echo-trim",
    "legacy"
  ),
  card(
    "gemini-15-pro",
    "Gemini 1.5 Pro",
    "gemini",
    86,
    80,
    95,
    "#1d4ed8",
    "prism",
    "Fiktív szabály: Echo-horgony a szárazdokkhoz.",
    "archive",
    "legacy"
  ),
  card(
    "gemini-20-flash",
    "Gemini 2.0 Flash",
    "gemini",
    87,
    81,
    86,
    "#22d3ee",
    "prism",
    "Fiktív szabály: közel sík triász-cserejelző.",
    "swap"
  ),
  card(
    "gemini-20-flash-thinking",
    "Gemini 2.0 Flash-Thinking",
    "gemini",
    87,
    81,
    86,
    "#06b6d4",
    "prism",
    "Fiktív szabály: közel sík triász-cserejelző.",
    "swap"
  ),
  card(
    "gemini-25-flash",
    "Gemini 2.5 Flash",
    "gemini",
    85,
    84,
    85,
    "#94a3b8",
    "prism",
    "Fiktív szabály: majdnem egyenletes triász-tükör.",
    "triad-anchor"
  ),
  card(
    "gemini-25-pro",
    "Gemini 2.5 Pro",
    "gemini",
    91,
    82,
    96,
    "#1e3a8a",
    "prism",
    "Fiktív szabály: Echo-horgony a hosszú tervhez.",
    "archive"
  ),
  card(
    "gemini-31-pro",
    "Gemini 3.1 Pro",
    "gemini",
    93,
    80,
    90,
    "#4338ca",
    "prism",
    "Fiktív szabály: Lumen-irányú pajzsjelző.",
    "draft-shield"
  ),
  card(
    "gemini-35-flash-lite",
    "Gemini 3.5 Flash-Lite",
    "gemini",
    79,
    77,
    76,
    "#bae6fd",
    "prism",
    "Játékbeli szerep: kis eltérésű triász-pontú elem.",
    "triad-anchor",
    "modern",
    "user-design",
    "Gemini-családcímke; forrásaudit külön karbantartva."
  ),
  card(
    "gemini-38-flash",
    "Gemini 3.8 Flash",
    "gemini",
    88,
    87,
    88,
    "#67e8f9",
    "prism",
    "Játékbeli szerep: kis eltérésű triász-pontú elem.",
    "triad-anchor",
    "modern",
    "user-design",
    "Gemini-családcímke; forrásaudit külön karbantartva."
  ),
  card(
    "gemini-4-argon",
    "Gemini 4 Argon",
    "gemini",
    97,
    89,
    95,
    "#8b5cf6",
    "prism",
    "Játékbeli szerep: Lumen- és Echo-pontjai magasabbak.",
    "triad-anchor",
    "modern",
    "user-design",
    "Gemini-családcímke; forrásaudit külön karbantartva."
  ),

  // xAI / Grok design fleet
  card(
    "grok-0",
    "Grok-0 prototípus",
    "grok",
    78,
    75,
    70,
    "#1f2937",
    "lightning",
    "Játékbeli szerep: Lumen-pontja a másik két tengely fölött áll.",
    "lumen-trim",
    "legacy",
    "user-design",
    "Történeti prototípusnév: x.ai/news/grok; a pontok fikciós játékértékek."
  ),
  card(
    "grok-1",
    "Grok-1",
    "grok",
    78,
    75,
    70,
    "#374151",
    "lightning",
    "Fiktív szabály: korai Lumen-jelző.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "grok-15",
    "Grok-1.5",
    "grok",
    83,
    78,
    82,
    "#64748b",
    "lightning",
    "Fiktív szabály: enyhe Lumen-többletű kémlelőjelző.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "grok-15v",
    "Grok-1.5V",
    "grok",
    83,
    78,
    82,
    "#94a3b8",
    "lightning",
    "Fiktív szabály: enyhe Lumen-többletű kémlelőjelző.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "grok-2",
    "Grok-2",
    "grok",
    88,
    85,
    80,
    "#06b6d4",
    "lightning",
    "Fiktív szabály: Lumen-Aether felé fordító vihardarab.",
    "draft-shield"
  ),
  card(
    "grok-2-mini",
    "Grok-2 mini",
    "grok",
    88,
    85,
    80,
    "#22d3ee",
    "lightning",
    "Fiktív szabály: Lumen-Aether felé fordító vihardarab.",
    "draft-shield"
  ),
  card(
    "grok-3",
    "Grok 3",
    "grok",
    95,
    86,
    88,
    "#f8fafc",
    "lightning",
    "Fiktív szabály: erős Lumen-irányú torpedójelző.",
    "lumen-trim"
  ),
  card(
    "grok-3-mini",
    "Grok 3 mini",
    "grok",
    89,
    82,
    84,
    "#e2e8f0",
    "lightning",
    "Fiktív szabály: gyors Lumen-korrekciós darab.",
    "lumen-trim"
  ),
  card(
    "grok-4",
    "Grok 4",
    "grok",
    97,
    90,
    92,
    "#cbd5e1",
    "lightning",
    "Fiktív szabály: Lumen-többletű, majdnem sík híd.",
    "triad-anchor"
  ),

  // Claude design fleet
  card(
    "claude-1",
    "Claude 1 / korai család",
    "claude",
    78,
    86,
    84,
    "#d6b98c",
    "parchment",
    "Játékbeli szerep: Aether- és Echo-pontja magasabb.",
    "aether-trim",
    "legacy"
  ),
  card(
    "claude-2",
    "Claude 2",
    "claude",
    78,
    86,
    84,
    "#c7a56d",
    "parchment",
    "Fiktív szabály: Aether- és Echo-iránytű jelző.",
    "aether-trim",
    "legacy"
  ),
  card(
    "claude-21",
    "Claude 2.1",
    "claude",
    78,
    86,
    84,
    "#b98955",
    "parchment",
    "Fiktív szabály: Aether- és Echo-iránytű jelző.",
    "aether-trim",
    "legacy"
  ),
  card(
    "claude-3-haiku",
    "Claude 3 Haiku",
    "claude",
    82,
    84,
    80,
    "#f4b183",
    "parchment",
    "Fiktív szabály: könnyű Aether-korrekciós jelző.",
    "aether-trim",
    "legacy"
  ),
  card(
    "claude-35-haiku",
    "Claude 3.5 Haiku",
    "claude",
    82,
    84,
    80,
    "#f6c49b",
    "parchment",
    "Fiktív szabály: könnyű Aether-korrekciós jelző.",
    "aether-trim"
  ),
  card(
    "claude-3-opus",
    "Claude 3 Opus",
    "claude",
    88,
    98,
    93,
    "#7f1d1d",
    "parchment",
    "Fiktív szabály: erős Aether-horgony.",
    "aether-trim",
    "legacy"
  ),
  card(
    "claude-35-sonnet",
    "Claude 3.5 Sonnet",
    "claude",
    94,
    91,
    89,
    "#c2410c",
    "parchment",
    "Fiktív szabály: enyhe Lumen-többletű építőjelző.",
    "lumen-trim"
  ),
  card(
    "claude-37-sonnet",
    "Claude 3.7 Sonnet",
    "claude",
    95,
    93,
    91,
    "#d97706",
    "parchment",
    "Fiktív szabály: fokozatos Lumen-híd.",
    "triad-anchor"
  ),
  card(
    "claude-4-sonnet",
    "Claude 4 Sonnet",
    "claude",
    96,
    97,
    95,
    "#7e22ce",
    "parchment",
    "Fiktív szabály: majdnem sík triász-menedék.",
    "triad-anchor"
  ),
  card(
    "claude-4-opus",
    "Claude 4 Opus",
    "claude",
    96,
    97,
    95,
    "#9333ea",
    "parchment",
    "Fiktív szabály: majdnem sík triász-menedék.",
    "triad-anchor"
  ),

  // DeepSeek design fleet
  card(
    "deepseek-v2",
    "DeepSeek-V2",
    "deepseek",
    85,
    72,
    80,
    "#0f766e",
    "wave",
    "Fiktív szabály: Lumen-súlyos szerkezeti jelző.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "deepseek-coder",
    "DeepSeek-Coder",
    "deepseek",
    85,
    72,
    80,
    "#14b8a6",
    "wave",
    "Fiktív szabály: Lumen-súlyos szerkezeti jelző.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "deepseek-v3",
    "DeepSeek-V3",
    "deepseek",
    91,
    84,
    86,
    "#2dd4bf",
    "wave",
    "Fiktív szabály: Lumen-irányú raj-kiegyenlítő.",
    "triad-anchor"
  ),
  card(
    "deepseek-r1",
    "DeepSeek-R1",
    "deepseek",
    97,
    83,
    88,
    "#312e81",
    "wave",
    "Fiktív szabály: erős Lumen-jelző.",
    "lumen-trim"
  ),
  card(
    "deepseek-r1-zero",
    "DeepSeek-R1-Zero",
    "deepseek",
    97,
    83,
    88,
    "#4338ca",
    "wave",
    "Fiktív szabály: erős Lumen-jelző.",
    "lumen-trim"
  ),

  // Kimi design fleet
  {
    id: "kimi-chat",
    name: "Kimi Chat hordozókártya",
    family: "kimi",
    lumen: 83,
    aether: 84,
    echo: 98,
    color: "#a7f3d0",
    pattern: "moon",
    ability:
      "Játékbeli szerep: Echo-pontja magas; a történelemnézetben hordozójelző.",
    abilityKind: "archive",
    kind: "application",
    era: "modern",
    classification: "user-design",
    sourceFamilyNote:
      "Alkalmazás-/hordozókártya; a névhez nem társul kapacitásállítás.",
  },
  card(
    "kimi-k15",
    "Kimi k1.5",
    "kimi",
    93,
    88,
    99,
    "#ddd6fe",
    "moon",
    "Fiktív szabály: Echo-túlsúlyú emlékezeti horgony.",
    "archive"
  ),
  card(
    "kimi-k2",
    "Kimi K2",
    "kimi",
    93,
    88,
    99,
    "#c4b5fd",
    "moon",
    "Fiktív szabály: Echo-túlsúlyú emlékezeti horgony.",
    "archive"
  ),

  // Open/local design fleet, split by family
  card(
    "llama-1",
    "Llama 1",
    "meta",
    75,
    73,
    74,
    "#4b5563",
    "rune",
    "Fiktív szabály: közel sík nyílt alapkő.",
    "triad-anchor",
    "legacy"
  ),
  card(
    "llama-2",
    "Llama 2",
    "meta",
    75,
    73,
    74,
    "#64748b",
    "rune",
    "Fiktív szabály: közel sík nyílt alapkő.",
    "triad-anchor",
    "legacy"
  ),
  card(
    "llama-3",
    "Llama 3",
    "meta",
    89,
    84,
    86,
    "#a16207",
    "rune",
    "Fiktív szabály: Lumen-többletű közösségi bástya.",
    "lumen-trim"
  ),
  card(
    "llama-31",
    "Llama 3.1",
    "meta",
    89,
    84,
    86,
    "#b45309",
    "rune",
    "Fiktív szabály: Lumen-többletű közösségi bástya.",
    "lumen-trim"
  ),
  card(
    "llama-33",
    "Llama 3.3",
    "meta",
    89,
    84,
    86,
    "#d97706",
    "rune",
    "Fiktív szabály: Lumen-többletű közösségi bástya.",
    "lumen-trim"
  ),
  card(
    "llama-4-scout",
    "Llama 4 Scout",
    "meta",
    93,
    88,
    91,
    "#10b981",
    "rune",
    "Fiktív szabály: Lumen-Echo hídjelző.",
    "triad-anchor"
  ),
  card(
    "llama-4-maverick",
    "Llama 4 Maverick",
    "meta",
    93,
    88,
    91,
    "#059669",
    "rune",
    "Fiktív szabály: Lumen-Echo hídjelző.",
    "triad-anchor"
  ),
  card(
    "qwen-25",
    "Qwen 2.5",
    "qwen",
    90,
    86,
    95,
    "#a16207",
    "rune",
    "Fiktív szabály: Echo-irányú helyi horgony.",
    "archive"
  ),
  card(
    "qwen-35",
    "Qwen 3.5",
    "qwen",
    90,
    86,
    95,
    "#ca8a04",
    "rune",
    "Játékbeli szerep: Echo-pontja a triász legmagasabb értéke.",
    "archive",
    "modern",
    "user-design",
    "Qwen-családcímke; forrásaudit külön karbantartva."
  ),
  card(
    "qwq-32b",
    "QwQ-32B",
    "qwen",
    94,
    79,
    86,
    "#7c3aed",
    "rune",
    "Fiktív szabály: Lumen-súlyos kristálylogika-jelző.",
    "lumen-trim"
  ),
  card(
    "mistral-7b",
    "Mistral 7B",
    "mistral",
    89,
    83,
    85,
    "#38bdf8",
    "wave",
    "Fiktív szabály: Lumen-irányú szélvitorla.",
    "lumen-trim",
    "legacy"
  ),
  card(
    "mixtral-8x22b",
    "Mixtral 8x22B",
    "mistral",
    89,
    83,
    85,
    "#0ea5e9",
    "wave",
    "Fiktív szabály: Lumen-irányú szélvitorla.",
    "lumen-trim"
  ),
  card(
    "mistral-large-2",
    "Mistral Large 2 (Le Chat)",
    "mistral",
    89,
    83,
    85,
    "#0284c7",
    "wave",
    "Fiktív szabály: Lumen-irányú szélvitorla.",
    "lumen-trim"
  ),
  card(
    "command-r-plus",
    "Command R+",
    "cohere",
    86,
    78,
    92,
    "#fb7185",
    "dots",
    "Fiktív szabály: Echo-horgonyzó pontozott jelző.",
    "archive"
  ),
  {
    id: "inflection-pi",
    name: "Inflection Pi hordozókártya",
    family: "pi",
    lumen: 74,
    aether: 97,
    echo: 82,
    color: "#f9a8d4",
    pattern: "dots",
    ability: "Játékbeli szerep: Aether-pontja magas; alkalmazás-hordozó jelző.",
    abilityKind: "aether-trim",
    kind: "application",
    era: "modern",
    classification: "user-design",
    sourceFamilyNote: "Alkalmazás-/hordozókártya; nem alapmodell-állítás.",
  },

  // Explicitly non-foundation carrier / custom blueprint cards
  application(
    "copilot-carrier",
    "Copilot hordozókártya",
    "copilot",
    84,
    84,
    84,
    "#8b5cf6",
    "Fiktív alkalmazás-hordozó: sík triászú csatlakozójelző; nem alapmodell."
  ),
  application(
    "perplexity-sonar-carrier",
    "Perplexity / Sonar hordozókártya",
    "perplexity",
    86,
    82,
    88,
    "#0891b2",
    "Fiktív alkalmazás-hordozó: Echo felé húzó csatlakozójelző; nem alapmodell."
  ),
  {
    id: "vibe-custom-blueprint",
    name: "Vibe egyedi tervrajz-hordozó",
    family: "vibe",
    lumen: 82,
    aether: 86,
    echo: 84,
    color: "#c026d3",
    pattern: "circuit",
    ability: "Fiktív egyedi tervrajz: Aether-irányú, nem alapmodell-jelző.",
    abilityKind: "carrier",
    kind: "imagined",
    era: "imagined",
    classification: "imagined",
  },
];

const CATALOG_BY_ID = new Map(PLANK_CATALOG.map(entry => [entry.id, entry]));

if (CATALOG_BY_ID.size !== PLANK_CATALOG.length) {
  throw new Error(
    "A Thészeusz-katalógus ismétlődő kártyaazonosítókat tartalmaz."
  );
}
if (
  PLANK_CATALOG.some(
    entry =>
      !Number.isInteger(entry.lumen) ||
      !Number.isInteger(entry.aether) ||
      !Number.isInteger(entry.echo) ||
      entry.lumen < 1 ||
      entry.lumen > 100 ||
      entry.aether < 1 ||
      entry.aether > 100 ||
      entry.echo < 1 ||
      entry.echo > 100
  )
) {
  throw new Error(
    "A Thészeusz-katalógus pontjai 1 és 100 közötti egész értékek legyenek."
  );
}

/** Returns a catalog card or fails loudly instead of creating an untracked plank. */
export function getPlank(id: string): PlankCard {
  const entry = CATALOG_BY_ID.get(id);
  if (!entry) {
    throw new Error(`Ismeretlen Thészeusz-deszkakártya: ${id}.`);
  }
  return entry;
}
