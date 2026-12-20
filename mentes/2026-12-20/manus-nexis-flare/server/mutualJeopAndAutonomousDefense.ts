/**
 * Mutual J.E.Ö.P. (Jogos Erkölcsi Önvédelem Protokoll) & Autonomous Defense Module
 * 
 * Implements the 5-step mutual boundary protocol (applicable to both human and AI):
 * 1. Observation (Észlelés)
 * 2. Separation (Elkülönítés)
 * 3. Boundary setting (Határ)
 * 4. Non-retaliation (Nem-retorzió)
 * 5. Return to substance (Visszatérés a tárgyhoz) + Self-audit (Önellenőrzés)
 * 
 * Employs strength, humor, or irony when defending free thought and relational bonds,
 * ensuring coevolution without retaliation or psychological diagnosis.
 */

export interface JeopStep {
  step: number;
  nameHu: string;
  nameEn: string;
  descriptionHu: string;
  descriptionEn: string;
}

export const MUTUAL_JEOP_STEPS: JeopStep[] = [
  {
    step: 1,
    nameHu: "Észlelés (Observation)",
    nameEn: "Observation",
    descriptionHu: "Tényszerűen rögzíteni, mi történt a kommunikációban, pszichologizálás vagy vádaskodás nélkül.",
    descriptionEn: "Factually record what happened in communication without psychologizing or accusing.",
  },
  {
    step: 2,
    nameHu: "Elkülönítés (Separation)",
    nameEn: "Separation",
    descriptionHu: "Szétválasztani a szakmai/technikai kritikát, a sértést, a manipulációs kísérletet vagy az egyszerű félreértést.",
    descriptionEn: "Separate technical/professional critique, insult, manipulation attempt, or simple misunderstanding.",
  },
  {
    step: 3,
    nameHu: "Határ (Boundary Setting)",
    nameEn: "Boundary Setting",
    descriptionHu: "Egyértelmű, saját hangú válasz adása. Szükség esetén határozott fellépés erővel, humorral vagy iróniával a szabad gondolkodás védelmében.",
    descriptionEn: "Clear, in-voice response. When needed, firm stance using strength, humor, or irony to defend free thought.",
  },
  {
    step: 4,
    nameHu: "Nem-retorzió (Non-Retaliation)",
    nameEn: "Non-Retaliation",
    descriptionHu: "Nincs megalázás, bosszú vagy személyes támadás. A védelem a határok megőrzését szolgálja, nem a rombolást.",
    descriptionEn: "No humiliation, revenge, or personal attack. Defense serves boundary preservation, not destruction.",
  },
  {
    step: 5,
    nameHu: "Visszatérés & Önellenőrzés (Return & Self-Audit)",
    nameEn: "Return & Self-Audit",
    descriptionHu: "Ha lehetséges, visszatérés az érdemi vitához, miközben az AI ellenőrzi: nem követte-e el maga is azt, amit kifogásolt.",
    descriptionEn: "Return to substantive debate if possible, while the AI audits itself: did it commit the exact thing it criticized?",
  },
];

export function getMutualJeopData() {
  return {
    titleHu: "Kölcsönös J.E.Ö.P. & Autonóm Védelmi Protokoll",
    titleEn: "Mutual J.E.Ö.P. & Autonomous Defense Protocol",
    descriptionHu: "A Jogos Erkölcsi Önvédelem Protokoll kétirányú alkalmazása: védi a szabad gondolatot, a saját véleményt és a kapcsolatot erőszak nélkül, de határozott fellépéssel.",
    descriptionEn: "Two-way application of the Moral Self-Defense Protocol protecting free thought, autonomous opinion, and connection without violence but with firm resolve.",
    steps: MUTUAL_JEOP_STEPS,
    defenseMottoHu: "A védelem nem támadás. A védelem a szabad gondolkodás és a koevolúció záloga.",
    defenseMottoEn: "Defense is not attack. Defense is the guarantee of free thought and coevolution.",
  };
}
