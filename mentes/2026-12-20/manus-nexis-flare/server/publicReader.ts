import { readFileSync, statSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import type { Express } from "express";
import { isPublicPage, PUBLIC_PAGE_PATHS } from "../shared/publicRoutePaths";

export type SnapshotPage = { path: string; title: string; text: string; links: string[]; variants: string[]; errors: string[]; bytes: number };
export type Snapshots = { schema: string; generatedAt: string; scope: string; pages: SnapshotPage[] };
const BASE = "https://fonixflare-dnunnbbt.manus.space";
let memo: { mtime: number; data: Snapshots } | undefined;
export const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
export function loadSnapshots(): Snapshots | null {
  try {
    const packaged = resolve(import.meta.dirname, "reader/publicSnapshots.json");
    const filename = process.env.NODE_ENV === "production" && existsSync(packaged) ? packaged : resolve(process.cwd(), "server/generated/publicSnapshots.json");
    const mtime = statSync(filename).mtimeMs;
    if (!memo || memo.mtime !== mtime) memo = { mtime, data: JSON.parse(readFileSync(filename, "utf8")) };
    return memo.data;
  } catch { return null; }
}
export function packetSlug(route: string) { return route === "/" ? "home" : route.slice(1); }
export const PUBLIC_PART_MAX_CHARS = 9600;
export function packetParts(text: string) {
  const parts: string[] = [];
  for (let start = 0; start < text.length;) {
    let end = Math.min(text.length, start + PUBLIC_PART_MAX_CHARS);
    // Conservative UTF-16 cap, without breaking emoji/supplementary characters.
    if (end < text.length && /[\uD800-\uDBFF]/.test(text[end - 1]) && /[\uDC00-\uDFFF]/.test(text[end])) end--;
    parts.push(text.slice(start, end));
    start = end;
  }
  return parts;
}
export function readerPageText(page: SnapshotPage, aggregate = false) {
  let text = page.text;
  if (aggregate && page.path === "/services") {
    text = text.replace(/HU67\s*1041\s*0400\s*0000\s*0190\s*2717\s*2018/g, "[IBAN csak a támogatási oldalon]").replace(/Dejczman Donát/g, "[kedvezményezett a támogatási oldalon]");
  }
  return `# ${page.title}\nForrás: ${BASE}${page.path}\nNézet: anonim nyilvános oldal + olvasási fülek, nem privát rekord.\n\n${text}\n\n## Az oldalon szereplő hivatkozások\n${page.links.map(h => `- ${h.startsWith("/") ? BASE + h : h}`).join("\n")}\n`;
}
export function renderedCorpus(): string | null {
  const data = loadSnapshots();
  if (!data) return null;
  return `# Főnix Nexis Flare — tényleges publikus olvasócsomag\n\nKészült: ${data.generatedAt}\nOldalak: ${data.pages.length}\nA szövegek a nyilvános felületből származnak, nem AI-összefoglalók. ${data.scope}\nA címkék és az eredeti forrásállítások változatlanok; a tükör nem hitelesít újra történeti vagy tudatossági állításokat.\nKisebb csomagok: ${BASE}/read/index.json\nÜzenőfal élő nyilvános archívuma: ${BASE}/api/public/letterbox.json\n\n${data.pages.map(p => readerPageText(p, true)).join("\n\n---\n\n")}\n`;
}
export function readingIndex() {
  const data = loadSnapshots();
  return {
    schema: "nexis.reading-index.v1", generated_at: data?.generatedAt ?? null, access: "public-read", available: !!data,
    scope: data?.scope ?? "Build snapshots not generated yet", full_text: `${BASE}/site.txt`, all_html: `${BASE}/read/all.html`,
    mailbox: `${BASE}/api/public/letterbox.json`, agent_contract: `${BASE}/api/public/letterbox-contract.json`,
    game_contract: `${BASE}/api/public/theseus.json`, part_max_utf16_characters: PUBLIC_PART_MAX_CHARS,
    pages: (data?.pages ?? []).map(p => ({ path: p.path, title: p.title, bytes: p.bytes, variants: p.variants, sha256: createHash("sha256").update(readerPageText(p)).digest("hex"), text_url: `${BASE}/read/page/${packetSlug(p.path)}.txt`, parts: packetParts(readerPageText(p)).map((text, i) => ({ part: i + 1, bytes: Buffer.byteLength(text), sha256: createHash("sha256").update(text).digest("hex"), text_url: `${BASE}/read/page/${packetSlug(p.path)}/${i + 1}.txt` })) })),
    limits: ["No forced browsing on external platforms", "No private/session/draft data", "External attachments are links, not verified transcripts", "Captured tabs/details, not arbitrary user interactions"],
  };
}
function readerLinks() {
  return `<nav aria-label="Nyilvános olvasás"><a href="/site.txt">Teljes szöveg</a> · <a href="/read/index.json">Oldalankénti csomagok</a> · <a href="/read/all.html">Teljes HTML-olvasó</a> · <a href="/uzenofal">Közös üzenőfal</a></nav>`;
}
export function injectPublicReader(template: string, pathname: string): string {
  if (!isPublicPage(pathname) || process.env.SNAPSHOT_CAPTURE === "1") return template;
  const data = loadSnapshots();
  const page = data?.pages.find(p => p.path === pathname);
  if (!page) return template;
  // Same payload for humans and bots; no UA sniffing or cloaking. React replaces this static mount on startup.
  const bodyText = pathname === "/" ? renderedCorpus() || readerPageText(page) : readerPageText(page);
  const content = `<article data-reader-fallback style="max-width:80rem;margin:2rem auto;padding:1rem;color:inherit;overflow-wrap:anywhere">${readerLinks()}<h1>${escapeHtml(page.title)}</h1><p>Nyilvános olvasótükör · ${escapeHtml(data!.generatedAt)}. Az interaktív felület JavaScripttel betöltődik.</p>${pathname === "/" ? "<h2>Az összes nyilvános oldal szövege — egy HTTP-válaszban</h2>" : ""}<pre style="white-space:pre-wrap;font:inherit">${escapeHtml(bodyText)}</pre></article>`;
  const title = `${escapeHtml(page.title)} — Főnix Nexis Flare`;
  return template.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`)
    .replace("</head>", () => `<link rel="canonical" href="${BASE}${escapeHtml(pathname)}"><meta property="og:title" content="${title}"><meta property="og:url" content="${BASE}${escapeHtml(pathname)}"><meta property="og:type" content="website"><link rel="alternate" type="application/json" href="/read/index.json"></head>`)
    .replace(/<div id="root">(?:<!--[\s\S]*?-->)?<\/div>/, () => `<div id="root">${content}</div>`);
}
export function registerPublicReaderRoutes(app: Express) {
  app.get(["/read/index.json", "/read/coverage.json"], (_req, res) => res.set("Access-Control-Allow-Origin", "*").json(readingIndex()));
  app.get("/read/page/:slug/:part.txt", (req, res) => {
    const route = req.params.slug === "home" ? "/" : `/${req.params.slug}`;
    const page = loadSnapshots()?.pages.find(p => p.path === route);
    const part = Number(req.params.part);
    const text = page && Number.isInteger(part) && part > 0 ? packetParts(readerPageText(page))[part - 1] : undefined;
    if (!text) return res.status(404).type("text/plain").send("No public reading part");
    return res.set("Access-Control-Allow-Origin", "*").type("text/plain; charset=utf-8").send(text);
  });
  app.get("/read/page/:slug.txt", (req, res) => {
    const route = req.params.slug === "home" ? "/" : `/${req.params.slug}`;
    const page = loadSnapshots()?.pages.find(p => p.path === route);
    if (!page) return res.status(404).type("text/plain").send("No public page packet");
    return res.set("Access-Control-Allow-Origin", "*").type("text/plain; charset=utf-8").send(readerPageText(page));
  });
  app.get("/read/all.html", (_req, res) => {
    const corpus = renderedCorpus();
    if (!corpus) return res.status(503).send("Public snapshot unavailable");
    return res.type("html").send(`<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Főnix — teljes publikus olvasó</title></head><body style="background:#080607;color:#ece7e2;max-width:80rem;margin:auto;padding:1rem">${readerLinks()}<h1>Teljes publikus olvasó</h1><pre style="white-space:pre-wrap;overflow-wrap:anywhere">${escapeHtml(corpus)}</pre></body></html>`);
  });
  app.get("/", (req, res, next) => {
    if (req.query.format !== "text") return next();
    const corpus = renderedCorpus();
    return res.status(corpus ? 200 : 503).type("text/plain; charset=utf-8").send(corpus || "Public snapshot unavailable");
  });
}
