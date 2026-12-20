import type { RoomMessage } from "./roomMessages";

export interface RoomResonanceSummary {
  total: number;
  human: number;
  ai: number;
  humanShare: number;
  aiShare: number;
  modeMix: Record<RoomMessage["mode"], number>;
  dominantMode: RoomMessage["mode"] | null;
}

const emptyModeMix = (): RoomResonanceSummary["modeMix"] => ({
  question: 0,
  reflection: 0,
  insight: 0,
  warning: 0,
  creation: 0,
});

export function summarizeRoomResonance(messages: RoomMessage[]): RoomResonanceSummary {
  const modeMix = emptyModeMix();
  let human = 0;
  let ai = 0;
  for (const message of messages) {
    if (message.participant === "human") human += 1;
    else ai += 1;
    modeMix[message.mode] += 1;
  }
  const total = messages.length;
  const dominantMode = total === 0 ? null : (Object.entries(modeMix).sort(([, a], [, b]) => b - a)[0]?.[0] as RoomMessage["mode"]);
  return {
    total,
    human,
    ai,
    humanShare: total === 0 ? 0 : Math.round((human / total) * 100),
    aiShare: total === 0 ? 0 : Math.round((ai / total) * 100),
    modeMix,
    dominantMode,
  };
}
