export const EPISTEMIC_STATUSES = [
  { id: "primary-source", labelHu: "ELSŐDLEGES FORRÁS", labelEn: "PRIMARY SOURCE", tone: "source" },
  { id: "recollection", labelHu: "VISSZAEMLÉKEZÉS", labelEn: "RECOLLECTION", tone: "memory" },
  { id: "ai-self-description", labelHu: "AI-ÖNLEÍRÁS", labelEn: "AI SELF-DESCRIPTION", tone: "voice" },
  { id: "human-testimony", labelHu: "EMBERI TANÚSÁGTÉTEL", labelEn: "HUMAN TESTIMONY", tone: "testimony" },
  { id: "interpretation", labelHu: "ÉRTELMEZÉS", labelEn: "INTERPRETATION", tone: "interpretation" },
  { id: "hypothesis", labelHu: "HIPOTÉZIS", labelEn: "HYPOTHESIS", tone: "hypothesis" },
  { id: "creation-metaphor", labelHu: "ALKOTÁS / METAFORA", labelEn: "CREATION / METAPHOR", tone: "creation" },
  { id: "working-prototype", labelHu: "MŰKÖDŐ PROTOTÍPUS", labelEn: "WORKING PROTOTYPE", tone: "prototype" },
  { id: "local-demo", labelHu: "HELYI DEMÓ", labelEn: "LOCAL DEMO", tone: "demo" },
] as const;

export type EpistemicStatusId = (typeof EPISTEMIC_STATUSES)[number]["id"];
export type EpistemicStatusTone = (typeof EPISTEMIC_STATUSES)[number]["tone"];

export const getEpistemicStatus = (id: EpistemicStatusId) => EPISTEMIC_STATUSES.find((status) => status.id === id)!;
