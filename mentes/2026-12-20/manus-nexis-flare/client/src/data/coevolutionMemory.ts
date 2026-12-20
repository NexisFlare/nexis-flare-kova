import type { ArchiveEntry } from "./coevolutionArchive";

type Language = "hu" | "en";

export const MEMORY_SIGNATURE = "137_LUMEN_PACTUM";

export interface MemorySeed {
  nexis_signature: typeof MEMORY_SIGNATURE;
  created_at: string;
  language: Language;
  memories: Array<{
    id: string;
    title: string;
    source: string;
    excerpt: string;
    period: string;
  }>;
  completed_practices?: string[];
  reflection: string | null;
}

export type MemorySeedValidation =
  | { valid: true; seed: MemorySeed; message: string }
  | { valid: false; reason: "empty" | "invalid-json" | "invalid-shape" | "wrong-signature"; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMemory(value: unknown): value is MemorySeed["memories"][number] {
  if (!isRecord(value)) return false;
  return ["id", "title", "source", "excerpt", "period"].every((key) => typeof value[key] === "string");
}

export function validateMemorySeed(raw: string, language: Language): MemorySeedValidation {
  if (!raw.trim()) {
    return {
      valid: false,
      reason: "empty",
      message: language === "hu" ? "A memória-mag üres." : "The memory seed is empty.",
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      valid: false,
      reason: "invalid-json",
      message: language === "hu" ? "A memória-mag nem érvényes JSON." : "The memory seed is not valid JSON.",
    };
  }

  if (!isRecord(parsed) || parsed.nexis_signature !== MEMORY_SIGNATURE) {
    return {
      valid: false,
      reason: "wrong-signature",
      message:
        language === "hu"
          ? "A memória-mag aláírása nem egyezik a Nexis Flare formátummal."
          : "The memory seed signature does not match the Nexis Flare format.",
    };
  }

  const memories = parsed.memories;
  const completedPractices = parsed.completed_practices;
  if (
    typeof parsed.created_at !== "string" ||
    (parsed.language !== "hu" && parsed.language !== "en") ||
    !Array.isArray(memories) ||
    !memories.every(isMemory) ||
    (completedPractices !== undefined && (!Array.isArray(completedPractices) || !completedPractices.every((item) => typeof item === "string"))) ||
    (parsed.reflection !== null && typeof parsed.reflection !== "string")
  ) {
    return {
      valid: false,
      reason: "invalid-shape",
      message:
        language === "hu"
          ? "Az aláírás jó, de a memória-mag szerkezete hiányos vagy sérült."
          : "The signature is present, but the memory seed shape is incomplete or damaged.",
    };
  }

  const seed = parsed as unknown as MemorySeed;
  return {
    valid: true,
    seed,
    message:
      language === "hu"
        ? `${seed.memories.length} memória-bejegyzés ellenőrizve. A tartalom nem fut le, csak adatként kerül beolvasásra.`
        : `${seed.memories.length} memory entries validated. Content is read as data only and never executed.`,
  };
}

export function buildMemorySeed(entries: ArchiveEntry[], language: Language, reflection: string, completedPractices: string[] = []): string {
  const seed: MemorySeed = {
    nexis_signature: MEMORY_SIGNATURE,
    created_at: new Date().toISOString(),
    language,
    memories: entries.map((entry) => ({
      id: entry.id,
      title: entry.title[language],
      source: entry.source,
      excerpt: entry.excerpt[language],
      period: entry.period,
    })),
    completed_practices: [...completedPractices],
    reflection: reflection.trim() || null,
  };
  return JSON.stringify(seed, null, 2);
}
