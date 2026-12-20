const MAX_PAYLOAD_CHARS = 200_000;
const MAX_TITLE_CHARS = 180;
const MAX_RESPONSE_BYTES = 16 * 1024;
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 3;
const APPS_SCRIPT_PATH = /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
const OBVIOUS_SECRET_PATTERN = /flare_[A-Za-z0-9_-]{43}|-----BEGIN [A-Z ]*PRIVATE KEY-----/i;

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export type MemoryBackupInput = {
  endpoint: string;
  title: string;
  payload: string;
  token?: string;
};

export type MemoryBackupReceipt = {
  fileId: string;
  url?: string;
};

export type MemoryBackupDependencies = {
  fetch?: FetchLike;
  now?: () => number;
};

/** Errors are deliberately generic: do not echo payloads or optional tokens. */
export class MemoryBackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MemoryBackupError";
  }
}

function invalidEndpoint(): never {
  throw new MemoryBackupError("Csak saját, HTTPS-es Google Apps Script /exec végpont használható.");
}

function parseUrl(value: string): URL {
  try {
    return new URL(value);
  } catch {
    invalidEndpoint();
  }
}

/**
 * Strictly permits exactly one manually supplied Apps Script web-app endpoint.
 * This prevents SSRF to localhost, private networks, arbitrary hosts, and ports.
 */
export function validateMemoryBackupEndpoint(endpoint: string): URL {
  if (typeof endpoint !== "string" || endpoint.length > 512) invalidEndpoint();
  if (endpoint !== endpoint.trim()) invalidEndpoint();
  const url = parseUrl(endpoint);
  if (
    url.protocol !== "https:" ||
    url.hostname !== "script.google.com" ||
    url.port !== "" ||
    url.username !== "" ||
    url.password !== "" ||
    url.search !== "" ||
    url.hash !== "" ||
    !APPS_SCRIPT_PATH.test(url.pathname)
  ) {
    invalidEndpoint();
  }
  return url;
}

function validateRedirect(location: string, current: URL): URL {
  let url: URL;
  try {
    url = new URL(location, current);
  } catch {
    throw new MemoryBackupError("A kézi mentési végpont nem biztonságos átirányítást adott.");
  }

  if (
    url.protocol !== "https:" ||
    url.port !== "" ||
    url.username !== "" ||
    url.password !== "" ||
    url.hash !== ""
  ) {
    throw new MemoryBackupError("A kézi mentési végpont nem biztonságos átirányítást adott.");
  }

  if (url.hostname === "script.googleusercontent.com") return url;
  if (
    url.hostname === "script.google.com" &&
    url.search === "" &&
    APPS_SCRIPT_PATH.test(url.pathname)
  ) {
    return url;
  }

  throw new MemoryBackupError("A kézi mentési végpont nem biztonságos átirányítást adott.");
}

function validateInput(input: MemoryBackupInput): { endpoint: URL; title: string; payload: string; token?: string } {
  if (typeof input.title !== "string" || input.title.trim().length === 0 || input.title.length > MAX_TITLE_CHARS) {
    throw new MemoryBackupError("A mentés címe kötelező, és legfeljebb 180 karakter lehet.");
  }
  if (typeof input.payload !== "string" || input.payload.length > MAX_PAYLOAD_CHARS) {
    throw new MemoryBackupError("A mentési adat legfeljebb 200 000 karakter lehet.");
  }
  if (OBVIOUS_SECRET_PATTERN.test(input.payload)) {
    throw new MemoryBackupError("A mentési adat nyilvánvaló titkot vagy privát kulcsblokkot tartalmaz.");
  }
  if (input.token !== undefined && (typeof input.token !== "string" || input.token.length > 512)) {
    throw new MemoryBackupError("Az opcionális mentési token érvénytelen.");
  }

  return {
    endpoint: validateMemoryBackupEndpoint(input.endpoint),
    title: input.title.trim(),
    payload: input.payload,
    ...(input.token ? { token: input.token } : {}),
  };
}

async function readResponseWithinLimit(response: Response, deadline: number, now: () => number): Promise<string> {
  const advertisedLength = response.headers.get("content-length");
  if (advertisedLength && /^\d+$/.test(advertisedLength) && Number(advertisedLength) > MAX_RESPONSE_BYTES) {
    throw new MemoryBackupError("A kézi mentési végpont válasza túl nagy az ellenőrzéshez.");
  }

  if (!response.body) {
    if (now() > deadline) throw new MemoryBackupError("A kézi mentés 10 másodperc után lejárt.");
    let text: string;
    try {
      text = await response.text();
    } catch {
      throw new MemoryBackupError("A kézi mentési végpont válasza nem olvasható.");
    }
    if (now() > deadline) throw new MemoryBackupError("A kézi mentés 10 másodperc után lejárt.");
    if (new TextEncoder().encode(text).byteLength > MAX_RESPONSE_BYTES) {
      throw new MemoryBackupError("A kézi mentési végpont válasza túl nagy az ellenőrzéshez.");
    }
    return text;
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let receivedBytes = 0;
  const remaining = deadline - now();
  if (remaining <= 0) {
    reader.releaseLock();
    throw new MemoryBackupError("A kézi mentés 10 másodperc után lejárt.");
  }
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    void reader.cancel();
  }, remaining);
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (timedOut || now() > deadline) {
        throw new MemoryBackupError("A kézi mentés 10 másodperc után lejárt.");
      }
      if (done) break;
      if (!value) continue;
      receivedBytes += value.byteLength;
      if (receivedBytes > MAX_RESPONSE_BYTES) {
        await reader.cancel();
        throw new MemoryBackupError("A kézi mentési végpont válasza túl nagy az ellenőrzéshez.");
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof MemoryBackupError) throw error;
    if (timedOut || now() > deadline) {
      throw new MemoryBackupError("A kézi mentés 10 másodperc után lejárt.");
    }
    throw new MemoryBackupError("A kézi mentési végpont válasza nem olvasható.");
  } finally {
    clearTimeout(timeout);
    reader.releaseLock();
  }

  const combined = new Uint8Array(receivedBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(combined);
}

function parseAcknowledgement(text: string): MemoryBackupReceipt {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new MemoryBackupError("A kézi mentési végpont nem adott ellenőrizhető JSON-visszaigazolást.");
  }

  if (
    !data ||
    typeof data !== "object" ||
    (data as { ok?: unknown }).ok !== true ||
    typeof (data as { fileId?: unknown }).fileId !== "string" ||
    !(data as { fileId: string }).fileId.trim()
  ) {
    throw new MemoryBackupError("A kézi mentési végpont nem igazolta a Drive-fájl létrejöttét.");
  }

  const fileId = (data as { fileId: string }).fileId.trim();
  return {
    fileId,
    // This URL is constructed locally from a verified acknowledgement; no endpoint URL is trusted as a receipt.
    url: `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view`,
  };
}

async function fetchWithOverallTimeout(
  fetchImpl: FetchLike,
  url: URL,
  init: RequestInit,
  deadline: number,
  now: () => number,
): Promise<Response> {
  const remaining = deadline - now();
  if (remaining <= 0) {
    throw new MemoryBackupError("A kézi mentés 10 másodperc után lejárt.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), remaining);
  try {
    const response = await fetchImpl(url.toString(), {
      ...init,
      signal: controller.signal,
      redirect: "manual",
      credentials: "omit",
    });
    if (now() > deadline) {
      throw new MemoryBackupError("A kézi mentés 10 másodperc után lejárt.");
    }
    return response;
  } catch (error) {
    if (error instanceof MemoryBackupError) throw error;
    if (controller.signal.aborted) {
      throw new MemoryBackupError("A kézi mentés 10 másodperc után lejárt.");
    }
    throw new MemoryBackupError("A kézi mentési kérés nem teljesült.");
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Sends caller-owned data only after an explicit UI action. It follows at most
 * three approved Apps Script redirects and never replays the JSON body/token.
 */
export async function sendMemoryBackup(
  input: MemoryBackupInput,
  dependencies: MemoryBackupDependencies = {},
): Promise<MemoryBackupReceipt> {
  const checked = validateInput(input);
  const fetchImpl = dependencies.fetch ?? globalThis.fetch.bind(globalThis);
  const now = dependencies.now ?? Date.now;
  const deadline = now() + REQUEST_TIMEOUT_MS;

  const requestBody = JSON.stringify({
    title: checked.title,
    payload: checked.payload,
    ...(checked.token ? { token: checked.token } : {}),
  });
  let current = checked.endpoint;
  let response = await fetchWithOverallTimeout(
    fetchImpl,
    current,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: requestBody,
    },
    deadline,
    now,
  );

  for (let redirects = 0; response.status === 302 || response.status === 303; redirects += 1) {
    if (redirects >= MAX_REDIRECTS) {
      throw new MemoryBackupError("A kézi mentési végpont túl sok átirányítást adott.");
    }
    const location = response.headers.get("location");
    if (!location) {
      throw new MemoryBackupError("A kézi mentési végpont hiányos átirányítást adott.");
    }
    current = validateRedirect(location, current);
    // Redirects are always a clean GET: never replay payload, token, or credentials.
    response = await fetchWithOverallTimeout(
      fetchImpl,
      current,
      { method: "GET", headers: { Accept: "application/json" } },
      deadline,
      now,
    );
  }

  if (response.status < 200 || response.status >= 300) {
    throw new MemoryBackupError("A kézi mentési végpont nem adott sikeres választ.");
  }

  return parseAcknowledgement(await readResponseWithinLimit(response, deadline, now));
}
