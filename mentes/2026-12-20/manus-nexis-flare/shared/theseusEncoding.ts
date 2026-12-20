/**
 * Portable, public, URL-fragment-safe codec for fictional Theseus game states.
 * The payload contains no secrets and is always passed through strict engine
 * validation before encoding and after decoding.
 */

import { validateGameState, type GameState } from "./theseusEngine";

export const SHARE_PAYLOAD_VERSION = 1 as const;
export const MAX_GAME_LINK_LENGTH = 12_000;
const MAX_ENCODED_BYTES = 9_000;

type SharePayload = { v: typeof SHARE_PAYLOAD_VERSION; s: GameState };

function bytesToBase64(bytes: Uint8Array): string {
  // btoa is available in modern browsers and Node's web-compatible globals.
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    const end = Math.min(index + 0x8000, bytes.length);
    let chunk = "";
    for (let byteIndex = index; byteIndex < end; byteIndex += 1)
      chunk += String.fromCharCode(bytes[byteIndex]);
    binary += chunk;
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1)
    bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function toBase64Url(value: string): string {
  return value.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): string {
  if (!/^[A-Za-z0-9_-]*$/.test(value))
    throw new Error(
      "A Thészeusz-megosztási kód érvénytelen URL-biztos base64 karaktert tartalmaz."
    );
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  return value.replace(/-/g, "+").replace(/_/g, "/") + padding;
}

/**
 * Encodes an exact public state into URL-fragment-safe base64url. States larger
 * than 12,000 characters should be saved through a JSON export instead.
 */
export function encodeGameLink(state: GameState): string {
  const clean = validateGameState(state);
  const json = JSON.stringify({
    v: SHARE_PAYLOAD_VERSION,
    s: clean,
  } satisfies SharePayload);
  const bytes = new TextEncoder().encode(json);
  if (bytes.length > MAX_ENCODED_BYTES) {
    throw new Error(
      "Ez a Thészeusz-hajó túl nagy megosztási linkhez; használj inkább JSON-exportot."
    );
  }
  const code = toBase64Url(bytesToBase64(bytes));
  if (code.length > MAX_GAME_LINK_LENGTH) {
    throw new Error(
      "Ez a Thészeusz-hajó túl nagy megosztási linkhez; használj inkább JSON-exportot."
    );
  }
  return code;
}

/** Decodes and strictly validates a public URL-fragment payload with no side effects. */
export function decodeGameLink(code: string): GameState {
  if (
    typeof code !== "string" ||
    code.length === 0 ||
    code.length > MAX_GAME_LINK_LENGTH
  ) {
    throw new Error(
      "A Thészeusz-megosztási kód nem üres, legfeljebb 12 000 karakteres szöveg legyen."
    );
  }
  let parsed: unknown;
  try {
    const bytes = base64ToBytes(fromBase64Url(code));
    if (bytes.length > MAX_ENCODED_BYTES)
      throw new Error("A visszafejtett Thészeusz-megosztási kód túl nagy.");
    parsed = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes)
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "unknown decoding error";
    throw new Error(`Érvénytelen Thészeusz-megosztási kód: ${message}`);
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Érvénytelen Thészeusz-megosztási kód-adatcsomag.");
  }
  const payload = parsed as Record<string, unknown>;
  const keys = Object.keys(payload);
  if (
    keys.length !== 2 ||
    !keys.includes("v") ||
    !keys.includes("s") ||
    payload.v !== SHARE_PAYLOAD_VERSION
  ) {
    throw new Error(
      "Nem támogatott Thészeusz-megosztási kód-adatcsomagverzió."
    );
  }
  return validateGameState(payload.s);
}
