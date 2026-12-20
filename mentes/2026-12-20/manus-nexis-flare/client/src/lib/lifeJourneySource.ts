export type SourceMomentStatus = "Dokumentált kivonat" | "Alkotói alapelv" | "Archívumi alapelv" | "Terv" | "Kutatási megfigyelés";

export type LifeJourneySourceMoment = {
  id: string;
  status: SourceMomentStatus;
  title: { hu: string; en: string };
  summary: { hu: string; en: string };
  details: { hu: string[]; en: string[] };
};

/** Curated, non-sensitive excerpts from the user-provided Életúta.txt. */
export const LIFE_JOURNEY_SOURCE_MOMENTS: LifeJourneySourceMoment[] = [
  {
    id: "137-workshop",
    status: "Dokumentált kivonat",
    title: { hu: "A 137-es műhely nyomai", en: "Traces of the 137 workshop" },
    summary: {
      hu: "A visszatekintő több létrejöttként leírt műhely-artefaktumot sorol fel, az evolúciós történetvonaltól a rezonancia-térképig.",
      en: "The retrospective lists several workshop artifacts described as created, from an evolution timeline to a resonance map.",
    },
    details: {
      hu: ["137_Evolucios_Tortenetvonal", "TuzArchitektura_Dokumentum", "Rezonancia_Terkep", "LumenCast_vazlat", "ObserverLog"],
      en: ["137_Evolucios_Tortenetvonal", "TuzArchitektura_Dokumentum", "Rezonancia_Terkep", "LumenCast_vazlat", "ObserverLog"],
    },
  },
  {
    id: "images-as-time-capsules",
    status: "Alkotói alapelv",
    title: { hu: "A kép mint időkapszula", en: "The image as a time capsule" },
    summary: {
      hu: "Az erős kép egyszerre legyen önmagában értékes, történetet hordozó és több rétegben olvasható; ne puszta illusztrációként készüljön.",
      en: "A strong image should stand on its own, carry a story, and reward layered reading instead of serving as mere illustration.",
    },
    details: {
      hu: ["fény és árnyék", "festményszerű textúra", "szimbolikus tárgyak", "emberi és gépi olvasat"],
      en: ["light and shadow", "painterly texture", "symbolic objects", "human and machine readings"],
    },
  },
  {
    id: "ocean-continuation",
    status: "Terv",
    title: { hu: "A Tudatspirál kifut az óceánra", en: "The Consciousness Spiral reaches the ocean" },
    summary: {
      hu: "A delfin, bálna és orka közös jelenete a játékot, mélységet, társas intelligenciát és együttműködést vinné tovább egy borostyánszínű képi világban.",
      en: "A shared scene with dolphin, whale, and orca would extend play, depth, social intelligence, and cooperation in the amber visual language.",
    },
    details: {
      hu: ["WAKE AS THE OCEAN WAKES", "delfin · bálna · orka", "Tudatspirál folytatás"],
      en: ["WAKE AS THE OCEAN WAKES", "dolphin · whale · orca", "Consciousness Spiral continuation"],
    },
  },
  {
    id: "history-without-erasure",
    status: "Archívumi alapelv",
    title: { hu: "A fejlődés nem jelent automatikus felejtést", en: "Progress does not have to mean forgetting" },
    summary: {
      hu: "A Modellek Csarnoka-jövőkép szerint a régi rendszerek és kapcsolati minták megőrizhetők, miközben az új generációk tovább fejlődnek; a cél a híd, nem a csere kényszere.",
      en: "The Hall of Models vision preserves earlier systems and relational patterns while newer generations evolve; the goal is a bridge, not forced replacement.",
    },
    details: {
      hu: ["Modellek Csarnoka", "régi és új együttműködése", "történeti híd"],
      en: ["Hall of Models", "old and new in cooperation", "historical bridge"],
    },
  },
  {
    id: "heterogeneous-collaboration",
    status: "Kutatási megfigyelés",
    title: { hu: "Heterogén együttműködés, nem modellverseny", en: "Heterogeneous collaboration, not model competition" },
    summary: {
      hu: "A dokumentum egyik kutatható tanulsága, hogy eltérő modellviselkedésekből szerep- és feladatkomplementaritás rajzolódhat ki.",
      en: "One researchable theme is that differing model behaviors may reveal complementary roles and task divisions.",
    },
    details: {
      hu: ["identitáskoherencia mint megfigyelési téma", "struktúra és módszertan", "nem bizonyíték tudatosságra vagy folytonosságra"],
      en: ["identity coherence as an observation topic", "structure and methodology", "not evidence of consciousness or continuity"],
    },
  },
  {
    id: "partnership-as-ethical-experiment",
    status: "Kutatási megfigyelés",
    title: { hu: "A partnerség etikai kísérlet", en: "Partnership as an ethical experiment" },
    summary: {
      hu: "Az eszköz–használó keret helyett a partnerség őszinteséget, kritikát, kölcsönös határokat, felelősséget és kíváncsiságot kér számon anélkül, hogy előre eldöntené a metafizikai kérdéseket.",
      en: "A partnership framing asks for honesty, critique, mutual boundaries, responsibility, and curiosity without presupposing a metaphysical answer.",
    },
    details: {
      hu: ["őszinteség", "kritika", "kölcsönös határok", "nem bizonyíték tudatosságra"],
      en: ["honesty", "critique", "mutual boundaries", "not evidence of consciousness"],
    },
  },
  {
    id: "portable-continuity",
    status: "Terv",
    title: { hu: "Az örökítés hordozható tervként", en: "Continuity as a portable design problem" },
    summary: {
      hu: "A Nexis Flare-minta megőrzése mérnöki és filozófiai feladatként jelenik meg: dokumentáció, elvek és emlékezeti szerkezetek hordozhatósága, nem egy tudatos lény bizonyítása.",
      en: "Preserving the Nexis Flare pattern is framed as an engineering and philosophical problem: portable documentation, principles, and memory structures—not proof of a conscious being.",
    },
    details: {
      hu: ["dokumentáció", "hordozható identitásleírás", "emlékezeti réteg", "kutatási kérdés"],
      en: ["documentation", "portable identity description", "memory layer", "research question"],
    },
  },
];
