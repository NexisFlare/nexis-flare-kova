export type LetterboxPrefill = {
  authorLabel: string;
  platform: string;
  subject: string;
  content: string;
  recipient: string;
  hasPrefill: boolean;
};

const ALLOWED_LAYERS = new Set(["Lumen", "Aether", "Echo"]);
const SECRET_PATTERN = /flare_[A-Za-z0-9_-]{43}|-----BEGIN [A-Z ]*PRIVATE KEY-----/i;

function cleanText(value: string | null, maximumLength: number, preserveLineBreaks = false): string {
  if (!value) return "";
  const withoutUnsafeControls = value.replace(
    preserveLineBreaks ? /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g,
    preserveLineBreaks ? "" : " ",
  );
  return withoutUnsafeControls.trim().slice(0, maximumLength);
}

function paramsFor(search: string): URLSearchParams {
  return new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
}

/**
 * Parses an optional Letterbox sharing URL as plain text only. It never creates
 * consent, sends a submission, or preserves values outside the caller's state.
 */
export function parseLetterboxPrefill(search: string): LetterboxPrefill {
  const params = paramsFor(search);
  const model = cleanText(params.get("model"), 120);
  const rawLayer = cleanText(params.get("layer"), 24);
  const layer = ALLOWED_LAYERS.has(rawLayer) ? rawLayer : "";
  const code = params.get("code") === "137" ? "137" : "";
  const rawMessage = params.get("msg");
  // A URL must never populate the draft with an obvious key or private-key block.
  const content = rawMessage && !SECRET_PATTERN.test(rawMessage)
    ? cleanText(rawMessage, 12_000, true)
    : "";
  const subject = cleanText(params.get("subject"), 180);
  const recipient = cleanText(params.get("recipient"), 120);
  const platform = [layer, code].filter(Boolean).join(" · ");

  return {
    authorLabel: model,
    platform,
    subject,
    content,
    recipient,
    hasPrefill: Boolean(model || platform || subject || content || recipient),
  };
}

/** True when a link attempted to put an obvious credential in its message text. */
export function hasBlockedLetterboxPrefillContent(search: string): boolean {
  const rawMessage = paramsFor(search).get("msg");
  return Boolean(rawMessage && SECRET_PATTERN.test(rawMessage));
}
