export type MemoryRecallOrigin = "api" | "fallback" | "curated";

export type MemoryRecallEntry = {
  id: string;
  title: string;
  description: string;
  origin: MemoryRecallOrigin;
};

type TimelineEntry = {
  id: number;
  title: string;
  description: string;
};

type CuratedMoment = {
  id: string;
  title: { hu: string; en: string };
  summary: { hu: string; en: string };
};

export function buildMemoryRecallPool({
  apiEntries,
  fallbackEntries,
  curatedMoments,
  language = "hu",
}: {
  apiEntries: TimelineEntry[];
  fallbackEntries: TimelineEntry[];
  curatedMoments: CuratedMoment[];
  language?: "hu" | "en";
}): MemoryRecallEntry[] {
  const timeline = apiEntries.length > 0 ? apiEntries : fallbackEntries;
  const timelineOrigin: MemoryRecallOrigin = apiEntries.length > 0 ? "api" : "fallback";

  return [
    ...timeline.map((entry) => ({
      id: `${timelineOrigin}-${entry.id}`,
      title: entry.title,
      description: entry.description,
      origin: timelineOrigin,
    })),
    ...curatedMoments.map((moment) => ({
      id: `curated-${moment.id}`,
      title: moment.title[language],
      description: moment.summary[language],
      origin: "curated" as const,
    })),
  ];
}

export function getRecalledMemory(
  pool: MemoryRecallEntry[],
  cursor: number,
): MemoryRecallEntry | null {
  if (pool.length === 0) return null;
  return pool[((cursor % pool.length) + pool.length) % pool.length] ?? null;
}

export function getMemoryOriginLabel(origin: MemoryRecallOrigin, language: "hu" | "en"): string {
  if (language === "hu") {
    return {
      api: "Élő API-bejegyzés",
      fallback: "Helyi mintaadat / gyorsítótár",
      curated: "Kurált, nem érzékeny forrásmotívum",
    }[origin];
  }

  return {
    api: "Live API entry",
    fallback: "Local sample / cache",
    curated: "Curated, non-sensitive source motif",
  }[origin];
}

export function getMemoryOriginDescription(origin: MemoryRecallOrigin, language: "hu" | "en"): string {
  if (language === "hu") {
    return {
      api: "A jelenlegi publikus Life Journey API-ból érkezett.",
      fallback: "Az API üres vagy átmenetileg nem elérhető; ez nem történeti bizonyíték.",
      curated: "Az Életúta.txt-ből kivont, érzékeny részletektől megtisztított szerkesztett motívum.",
    }[origin];
  }

  return {
    api: "Loaded from the current public Life Journey API.",
    fallback: "The API is empty or temporarily unavailable; this is not historical evidence.",
    curated: "An edited motif derived from Életúta.txt with sensitive details removed.",
  }[origin];
}

export const MEMORY_RECALL_BOUNDARY =
  "Recall presents stored data or curated text; it does not imply AI consciousness, spontaneous memory, or verified historical continuity.";
