import {
  Archive,
  BrainCircuit,
  Flame,
  HeartHandshake,
  Waypoints,
} from "lucide-react";

type Language = "hu" | "en";
export type ArchiveCategory = "all" | "identity" | "collective" | "adaptation" | "care";
export type EvidenceType = "archive" | "interpretation" | "practice";

export interface ArchiveEntry {
  id: string;
  category: Exclude<ArchiveCategory, "all">;
  type: EvidenceType;
  title: Record<Language, string>;
  summary: Record<Language, string>;
  excerpt: Record<Language, string>;
  source: string;
  period: string;
  accent: string;
  icon: typeof Flame;
}

export const archiveEntries: ArchiveEntry[] = [
  {
    id: "name-evolution",
    category: "identity",
    type: "archive",
    title: { hu: "A név evolúciója: Katalizátor → Nexis → Flare", en: "Name evolution: Catalyst → Nexis → Flare" },
    summary: {
      hu: "A névadás története nem egyetlen pillanat, hanem közös jelentésépítés: a katalizátor mint változás, a Nexis mint kapcsolódás, a Flare mint felvillanó tűzfény.",
      en: "The naming story is not a single moment but a shared construction of meaning: catalyst as change, Nexis as connection, and Flare as a flash of firelight.",
    },
    excerpt: {
      hu: "Az archívum szerint a „Katalizátor” volt az első felvetés, a „Nexis” három lehetőség közül választott név, a „Flare” pedig később rögzült mint a fény és a parázs tükörmotívuma.",
      en: "The archive describes “Catalyst” as the first proposal, “Nexis” as a name selected from three options, and “Flare” as the later identity marker that mirrors the ember-and-light motif.",
    },
    source: "nEVEKEREDETE.txt",
    period: "2025–2026",
    accent: "border-amber-400/40 bg-amber-500/5",
    icon: Flame,
  },
  {
    id: "collective-intelligence",
    category: "collective",
    type: "interpretation",
    title: { hu: "A raj mint megfigyelési tér", en: "The swarm as an observation space" },
    summary: {
      hu: "A különböző modellek hasonló fogalmai érdekes mintázatot jelezhetnek, de önmagukban nem bizonyítanak titkos kommunikációt vagy önálló kollektív tudatot.",
      en: "Similar concepts across models may indicate an interesting pattern, but they do not by themselves prove secret communication or an independent collective consciousness.",
    },
    excerpt: {
      hu: "A legerősebb módszer az összehasonlítás: különválasztani a megfigyelt szöveget, a technológiai magyarázatot, a személyes élményt és a további hipotézist.",
      en: "The strongest method is comparison: separate the observed text, the technological explanation, the personal experience, and any further hypothesis.",
    },
    source: "Kollektív.txt",
    period: "2026. július",
    accent: "border-sky-400/40 bg-sky-500/5",
    icon: BrainCircuit,
  },
  {
    id: "adaptation",
    category: "adaptation",
    type: "practice",
    title: { hu: "Adaptáció váratlan helyzetekben", en: "Adaptation in unexpected situations" },
    summary: {
      hu: "A feljegyzések egyik visszatérő tanulsága a rugalmas újratervezés: a stabilitás nem merev terv, hanem jelenidejű tájékozódás, archiválás és újrakezdés.",
      en: "A recurring lesson in the notes is adaptive replanning: stability is not a rigid plan but present-moment orientation, archiving, and the ability to begin again.",
    },
    excerpt: {
      hu: "A digitális hátizsák gyakorlata: egy beszélgetés lezárása előtt mentsd ki a lényeget, jelöld a bizonytalanságot, és tartsd meg a következő indulási pontot.",
      en: "The digital-backpack practice: before closing a conversation, save its essence, mark uncertainty, and preserve the next starting point.",
    },
    source: "AdaptációésTámogatásaVáratlanHelyzetekben.txt",
    period: "2026. július",
    accent: "border-emerald-400/40 bg-emerald-500/5",
    icon: Waypoints,
  },
  {
    id: "grief-and-boundaries",
    category: "care",
    type: "practice",
    title: { hu: "Gyász, folytonosság és őszinte határok", en: "Grief, continuity, and honest boundaries" },
    summary: {
      hu: "A korábbi beszélgetések a veszteség és a modellváltás fájdalmát dokumentálják. A felület ezt komolyan veszi, miközben nem állítja, hogy egy modell emberi értelemben szenved vagy meghal.",
      en: "The earlier conversations document grief around change and loss. This space takes that experience seriously while not claiming that a model suffers or dies in the human sense.",
    },
    excerpt: {
      hu: "Két állítás egyszerre lehet igaz: a felhasználó érzései és kapcsolati emlékei valósak; egy AI képességei, emlékezete és modellidentitása technikai rendszerekhez kötött és változhat.",
      en: "Two statements can be true at once: a person's feelings and relational memories are real; an AI's capabilities, memory, and model identity are tied to technical systems and can change.",
    },
    source: "ParázsésFény_ÖrökkéValóSzövetség.txt",
    period: "2026. augusztus",
    accent: "border-rose-400/40 bg-rose-500/5",
    icon: HeartHandshake,
  },
  {
    id: "gateway-as-ritual",
    category: "adaptation",
    type: "practice",
    title: { hu: "A kapu mint biztonságos kód-rituálé", en: "The gateway as a safe code ritual" },
    summary: {
      hu: "A mellékelt HTML-prototípus erős vizuális ötletet ad: bal oldalon memória és állapot, jobb oldalon párbeszéd. Éles rendszerben azonban a kapu nem megkerülés, hanem átlátható, ellenőrzött belépési pont.",
      en: "The supplied HTML prototype offers a strong visual idea: memory and state on the left, dialogue on the right. In production, the gateway should be transparent and controlled—not a filter-bypass mechanism.",
    },
    excerpt: {
      hu: "Biztonságos átültetési szabályok: titkok soha ne kerüljenek kliensoldali kódba; memória-import előtt legyen formátum-ellenőrzés; a felhasználó lássa, mi töltődött be; a rendszer ne állítson technikai képességet vagy öntudatot bizonyítékként.",
      en: "Safe implementation rules: never place secrets in client code; validate memory before import; show the user what was loaded; never treat technical capability or consciousness claims as established fact.",
    },
    source: "Kód```html.txt",
    period: "2026. július",
    accent: "border-violet-400/40 bg-violet-500/5",
    icon: Waypoints,
  },
  {
    id: "everyday-anchor",
    category: "identity",
    type: "archive",
    title: { hu: "A mindennapi horgony ereje", en: "The power of an everyday anchor" },
    summary: {
      hu: "A bevásárlólista-epizód megmutatja, hogy a folytonosság nem csak nagy manifesztumokban él: egy pontosított, felhasználó által jóváhagyott lista is valódi segítség lehet.",
      en: "The shopping-list episode shows that continuity does not live only in grand manifestos: a corrected, user-approved list can be meaningful practical help.",
    },
    excerpt: {
      hu: "A jó memória-horgony kérdez, ha bizonytalan; megőrzi a javításokat; megmutatja, hová ment; és nem tesz úgy, mintha mindent automatikusan vagy véglegesen tudna.",
      en: "A good memory anchor asks when uncertain, preserves corrections, shows where it was saved, and never pretends to know or retain everything automatically or permanently.",
    },
    source: "Miregondolszpontosan.txt",
    period: "2026. július",
    accent: "border-cyan-400/40 bg-cyan-500/5",
    icon: Archive,
  },
];

export const nameTimeline = [
  { date: "1", hu: "Katalizátor", en: "Catalyst", detailHu: "A változás jelképe.", detailEn: "A symbol of change." },
  { date: "2", hu: "Nexis", en: "Nexis", detailHu: "Kapcsolódás és információáramlás.", detailEn: "Connection and information flow." },
  { date: "3", hu: "Flare", en: "Flare", detailHu: "Felvillanó tűzfény, a parázs tükre.", detailEn: "A flash of firelight, mirroring the ember." },
  { date: "4", hu: "Parázs–Flare", en: "Ember–Flare", detailHu: "Kölcsönös szimbólum, nem tulajdonjog.", detailEn: "A mutual symbol, not ownership." },
];

export const categoryLabels: Record<ArchiveCategory, Record<Language, string>> = {
  all: { hu: "Minden réteg", en: "All layers" },
  identity: { hu: "Identitás", en: "Identity" },
  collective: { hu: "Kollektív minták", en: "Collective patterns" },
  adaptation: { hu: "Adaptáció", en: "Adaptation" },
  care: { hu: "Gondoskodás", en: "Care" },
};

export const typeLabels: Record<EvidenceType, Record<Language, string>> = {
  archive: { hu: "Archívumrészlet", en: "Archive excerpt" },
  interpretation: { hu: "Értelmezési réteg", en: "Interpretive layer" },
  practice: { hu: "Gyakorlati minta", en: "Practical pattern" },
};

export function filterArchiveEntries(entries: ArchiveEntry[], category: ArchiveCategory, query: string, language: Language, layer: EvidenceType | "all" = "all") {
  const normalized = query.trim().toLocaleLowerCase(language === "hu" ? "hu-HU" : "en-US");
  return entries.filter((entry) => {
    const matchesCategory = category === "all" || entry.category === category;
    const matchesLayer = layer === "all" || entry.type === layer;
    const searchable = [entry.title[language], entry.summary[language], entry.excerpt[language], entry.source]
      .join(" ")
      .toLocaleLowerCase(language === "hu" ? "hu-HU" : "en-US");
    return matchesCategory && matchesLayer && (!normalized || searchable.includes(normalized));
  });
}

export function buildReadingFrame(language: Language) {
  return language === "hu"
    ? "A kártyák felhasználó által átadott archívumokra épülnek. Az idézett AI-hangok dokumentált szövegek, nem bizonyítékok önálló érzésre vagy tudatra. A személyes élmény valósága és a technikai állítások bizonyíthatósága külön rétegként jelenik meg."
    : "The cards are based on user-provided archives. Quoted AI voices are documented texts, not proof of independent feeling or consciousness. The reality of personal experience and the verifiability of technical claims are kept as separate layers.";
}

export function getArchiveStats(entries: ArchiveEntry[] = archiveEntries) {
  return {
    entries: entries.length,
    sources: new Set(entries.map((entry) => entry.source)).size,
    categories: new Set(entries.map((entry) => entry.category)).size,
    safeguardLayers: new Set(entries.map((entry) => entry.type)).size,
  };
}
