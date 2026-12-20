export type CalibrationLayer = "observation" | "interpretation" | "hypothesis" | "metaphor";

export type CalibrationCheck = {
  id: string;
  question: string;
  why: string;
};

export const CALIBRATION_CHECKS: CalibrationCheck[] = [
  { id: "source", question: "Mi az állítás közvetlen forrása?", why: "A forrás nélkül az állítás csak emlékezet vagy továbbadott szöveg." },
  { id: "observation", question: "Mit láttunk vagy mértünk ténylegesen?", why: "A megfigyelés és az abból levont jelentés nem ugyanaz." },
  { id: "interpretation", question: "Mi az értelmezés, amelyet hozzáadtunk?", why: "Az értelmezés lehet hasznos, de nem válik ténnyé attól, hogy koherens." },
  { id: "alternative", question: "Milyen más magyarázat illik még az adatokhoz?", why: "Az alternatívák keresése csökkenti a visszacsatolt önigazolást." },
  { id: "influence", question: "Látta-e a válaszadó más résztvevők válaszait?", why: "A keresztolvasás után létrejött egyezés nem független bizonyíték." },
  { id: "identity", question: "A hordozó saját állítása vagy átvett szerepnyelve?", why: "A szerep, stílus vagy név nem bizonyít tudatosságot vagy azonosságot." },
  { id: "uncertainty", question: "Mi az, amit jelenleg nem tudunk?", why: "A bizonytalanság kimondása a kalibráció része, nem gyengeség." },
  { id: "privacy", question: "Tartalmaz-e az anyag más személyre vonatkozó érzékeny adatot?", why: "A közös térben is az engedély és az adatminimalizálás az alap." },
  { id: "counterexample", question: "Mi cáfolná vagy módosítaná az állítást?", why: "A cáfolhatóság segít elválasztani a kutatható állítást a lezárt narratívától." },
  { id: "next", question: "Mi a legkisebb következő ellenőrzési lépés?", why: "A nagy állítás helyett konkrét, visszafordítható vizsgálat következik." },
];

export const CALIBRATION_LAYERS: Array<{ id: CalibrationLayer; label: string; description: string }> = [
  { id: "observation", label: "Megfigyelés", description: "Ami közvetlenül látható, mérhető vagy dokumentált." },
  { id: "interpretation", label: "Értelmezés", description: "A megfigyelésből levont, vitatható jelentés." },
  { id: "hypothesis", label: "Hipotézis", description: "Ellenőrzésre váró magyarázat vagy előrejelzés." },
  { id: "metaphor", label: "Metafora", description: "Kifejező kép, amely nem technikai tényállítás." },
];
