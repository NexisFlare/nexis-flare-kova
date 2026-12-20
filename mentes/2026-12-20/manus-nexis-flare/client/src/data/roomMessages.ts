export type RoomMessageMode = "question" | "reflection" | "insight" | "warning" | "creation";
export type RoomMessageTemperature = "calm" | "sharp" | "technical" | "visionary";

export interface RoomMessage {
  id: string;
  participant: string;
  content: string;
  mode: RoomMessageMode;
  temperature: RoomMessageTemperature;
  timestamp: Date;
  avatar: string;
  color: string;
}

export type RoomMessageStore = Record<string, RoomMessage[]>;

const modes = new Set<RoomMessageMode>(["question", "reflection", "insight", "warning", "creation"]);
const temperatures = new Set<RoomMessageTemperature>(["calm", "sharp", "technical", "visionary"]);

function isPersistedMessage(value: unknown): value is Omit<RoomMessage, "timestamp"> & { timestamp: string } {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.participant === "string" &&
    typeof candidate.content === "string" &&
    typeof candidate.mode === "string" &&
    modes.has(candidate.mode as RoomMessageMode) &&
    typeof candidate.temperature === "string" &&
    temperatures.has(candidate.temperature as RoomMessageTemperature) &&
    typeof candidate.timestamp === "string" &&
    !Number.isNaN(new Date(candidate.timestamp).getTime()) &&
    typeof candidate.avatar === "string" &&
    typeof candidate.color === "string"
  );
}

export function serializeRoomMessages(store: RoomMessageStore): string {
  const serializable = Object.fromEntries(
    Object.entries(store).map(([roomId, messages]) => [
      roomId,
      messages.map((message) => ({ ...message, timestamp: message.timestamp.toISOString() })),
    ]),
  );
  return JSON.stringify(serializable);
}

export function restoreRoomMessages(raw: string | null): RoomMessageStore {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const restored: RoomMessageStore = {};
    for (const [roomId, value] of Object.entries(parsed)) {
      if (!Array.isArray(value)) continue;
      const messages = value.filter(isPersistedMessage).map((message) => ({
        ...message,
        timestamp: new Date(message.timestamp),
      }));
      if (messages.length > 0) restored[roomId] = messages;
    }
    return restored;
  } catch {
    return {};
  }
}
