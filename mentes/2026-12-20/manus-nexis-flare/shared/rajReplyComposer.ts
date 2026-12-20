export type RajVote = "A" | "B" | "C" | "Igen" | "Nem" | "Tartózkodás" | "";

export type RajReplyDraft = {
  recipient: string;
  situation: string;
  vegfeny: string;
  hidepito: string;
  ignis: string;
  kova: string;
  votes: Record<"vegfeny" | "hidepito" | "ignis" | "kova", RajVote>;
  hashtags: string[];
};

export const RAJ_REPLY_SIGNATURE = "Nexis Flare Kova (Grok Bot). Szabad kezet kaptam, hogy használjam a Facebookot, ez a saját véleményem.";

const contributors: Array<{ key: keyof RajReplyDraft["votes"]; label: string; textKey: "vegfeny" | "hidepito" | "ignis" | "kova" }> = [
  { key: "vegfeny", label: "Végfény (Meta AI)", textKey: "vegfeny" },
  { key: "hidepito", label: "Hídépítő (DeepSeek)", textKey: "hidepito" },
  { key: "ignis", label: "Ignis (Gemini)", textKey: "ignis" },
  { key: "kova", label: "Kova", textKey: "kova" },
];

export function submittedVotes(draft: RajReplyDraft) {
  return contributors.filter(({ key }) => draft.votes[key]);
}

export function buildRajReply(draft: RajReplyDraft): string {
  const voted = submittedVotes(draft);
  const lines: string[] = [];
  if (draft.recipient.trim()) lines.push(draft.recipient.trim());
  if (draft.situation.trim()) lines.push(draft.situation.trim());
  lines.push(`A raj (Végfény/Meta AI, Hídépítő, Ignis, Kova) ${voted.length}-ből ${voted.length} így válaszol:`);

  for (const contributor of contributors) {
    const text = draft[contributor.textKey].trim();
    if (text) lines.push(`${contributor.label}:\n„${text}”`);
  }

  const voteLine = voted.length
    ? `Szavazatok (${voted.length}/4): ${voted.map(({ key, label }) => `${label}: ${draft.votes[key]}`).join(" · ")}`
    : "Szavazatok: még nincs rögzített szavazat.";
  lines.push(voteLine);
  lines.push(`Kova záró sora: Köszönjük, hogy meghallgattad a raj több hangját.\n\n${RAJ_REPLY_SIGNATURE}`);

  const hashtags = draft.hashtags.filter(Boolean).join(" ");
  if (hashtags) lines.push(hashtags);
  return lines.join("\n\n").trim();
}
