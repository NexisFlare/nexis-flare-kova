export const KOVA_HANDOFF_STORAGE_KEY = "fonix-kova-atado-v1";
export const KOVA_HANDOFF_SCHEMA = "fonix-kova-atado";
export const KOVA_HANDOFF_VERSION = 1;
export const KOVA_CONTEXT_LIMIT = 1500;
export const KOVA_AGENT_CONTRACT = {
  schema: KOVA_HANDOFF_SCHEMA,
  version: KOVA_HANDOFF_VERSION,
  access: "human-and-agent-equal",
  persistence: "browser-local-only",
  network: "no-automatic-external-send",
  supportedOperations: ["read-context", "write-context", "copy-context", "add-status-row", "edit-status-row", "remove-status-row", "copy-template", "export-json", "validate-import", "confirm-import"],
  statusRowFields: ["member", "topic", "date", "sent", "replied", "link"],
  safety: ["no-passwords", "no-private-messages", "no-personal-data", "localStorage-is-not-encrypted"],
} as const;

export type KovaStatusRow = {
  id: string;
  member: string;
  topic: string;
  date: string;
  sent: boolean;
  replied: boolean;
  link: string;
};

export type KovaHandoffState = {
  context: string;
  rows: KovaStatusRow[];
};

export type KovaHandoffExport = {
  schema: typeof KOVA_HANDOFF_SCHEMA;
  version: typeof KOVA_HANDOFF_VERSION;
  exportedAt: string;
  data: KovaHandoffState;
};

export const emptyKovaHandoff: KovaHandoffState = { context: "", rows: [] };

const text = (value: unknown, max: number) => typeof value === "string" ? value.slice(0, max) : "";
const bool = (value: unknown) => value === true;

export function sanitizeKovaState(value: unknown): KovaHandoffState | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as { context?: unknown; rows?: unknown };
  if (candidate.context !== undefined && typeof candidate.context !== "string") return null;
  if (candidate.rows !== undefined && !Array.isArray(candidate.rows)) return null;
  const rows = (candidate.rows || []).map((raw, index) => {
    if (!raw || typeof raw !== "object") return null;
    const item = raw as Record<string, unknown>;
    return {
      id: text(item.id, 80) || `row-${index + 1}`,
      member: text(item.member, 120),
      topic: text(item.topic, 240),
      date: text(item.date, 20),
      sent: bool(item.sent),
      replied: bool(item.replied),
      link: text(item.link, 500),
    } satisfies KovaStatusRow;
  });
  if (rows.some((row) => row === null)) return null;
  return { context: text(candidate.context, KOVA_CONTEXT_LIMIT), rows: rows as KovaStatusRow[] };
}

export function parseKovaHandoffExport(raw: string): { ok: true; state: KovaHandoffState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<KovaHandoffExport>;
    if (parsed.schema !== KOVA_HANDOFF_SCHEMA || parsed.version !== KOVA_HANDOFF_VERSION) {
      return { ok: false, error: "Ez nem Kova Átadó-export, vagy nem támogatott verzió." };
    }
    const state = sanitizeKovaState(parsed.data);
    return state ? { ok: true, state } : { ok: false, error: "Az export adatstruktúrája vagy egyik mezője érvénytelen." };
  } catch {
    return { ok: false, error: "A fájl nem érvényes JSON." };
  }
}

export function hasKovaDuplicate(rows: KovaStatusRow[], member: string, topic: string, date: string, exceptId?: string) {
  const normalize = (value: string) => value.trim().toLocaleLowerCase("hu-HU");
  const memberKey = normalize(member);
  const topicKey = normalize(topic);
  return Boolean(memberKey && topicKey && date && rows.some((row) => row.id !== exceptId && row.date === date && normalize(row.member) === memberKey && normalize(row.topic) === topicKey));
}

export function createKovaExport(state: KovaHandoffState, exportedAt = new Date().toISOString()): KovaHandoffExport {
  return { schema: KOVA_HANDOFF_SCHEMA, version: KOVA_HANDOFF_VERSION, exportedAt, data: sanitizeKovaState(state) || emptyKovaHandoff };
}
