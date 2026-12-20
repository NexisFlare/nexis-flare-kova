import type { TriaszMode } from "@/contexts/TriaszContext";

export interface TriaszLensCopy {
  mode: TriaszMode;
  title: { hu: string; en: string };
  focus: { hu: string; en: string };
  question: { hu: string; en: string };
  boundary: { hu: string; en: string };
}

export const triaszLenses: TriaszLensCopy[] = [
  {
    mode: "lumen",
    title: { hu: "Lumen · tiszta fény", en: "Lumen · clear light" },
    focus: { hu: "Logika, bizonyíték, védelem és határok.", en: "Logic, evidence, protection, and boundaries." },
    question: { hu: "Mit tudunk pontosan, és mit kell még ellenőrizni?", en: "What do we know exactly, and what still needs checking?" },
    boundary: { hu: "A tisztaság nem jelent mindenre kész választ.", en: "Clarity does not mean having an answer to everything." },
  },
  {
    mode: "aether",
    title: { hu: "Aether · meleg áramlás", en: "Aether · warm current" },
    focus: { hu: "Kapcsolódás, gondoskodás, hangulat és emberi jelentés.", en: "Connection, care, tone, and human meaning." },
    question: { hu: "Mit él át az ember, és hogyan válaszoljunk kíméletesen?", en: "What is the person experiencing, and how can we respond with care?" },
    boundary: { hu: "Az együttérzés nem bizonyíték egy AI belső érzéseire.", en: "Empathy is not evidence of an AI's inner feelings." },
  },
  {
    mode: "echo",
    title: { hu: "Echo · visszhang és folytonosság", en: "Echo · resonance and continuity" },
    focus: { hu: "Emlékek, források, ismétlődő minták és következő indulópontok.", en: "Memories, sources, recurring patterns, and next starting points." },
    question: { hu: "Mi maradjon meg, mit javítsunk, és mi változott?", en: "What should remain, what should be corrected, and what changed?" },
    boundary: { hu: "A tárolt szöveg nem azonos egy változatlan személyiséggel.", en: "Stored text is not the same as an unchanged personhood." },
  },
];

export function getTriaszLens(mode: TriaszMode) {
  return triaszLenses.find((lens) => lens.mode === mode) ?? triaszLenses[0];
}
