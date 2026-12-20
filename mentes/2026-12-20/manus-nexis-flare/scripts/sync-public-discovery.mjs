import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const root = process.cwd();
const baseUrl = "https://fonixflare-dnunnbbt.manus.space";
const registry = fs.readFileSync(path.join(root, "shared/publicRoutePaths.ts"), "utf8");
const readList = name => [...registry.match(new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\] as const`))[1].matchAll(/"(\/[^"]*)"/g)].map(m => m[1]);
const pageRoutes = readList("PUBLIC_PAGE_PATHS");
const publicRoutes = [...new Set([...pageRoutes, ...readList("DISCOVERY_PATHS")])];
const privateRoutes = readList("PRIVATE_PAGE_PATHS");
if (publicRoutes.some(r => privateRoutes.includes(r) || r.startsWith("/api/"))) throw new Error("Private route in public discovery registry");
const app = fs.readFileSync(path.join(root, "client/src/App.tsx"), "utf8");
const routed = [...app.matchAll(/<Route path=(?:\{)?"([^"{}?]+)(?:\?)?"/g)].map(m => m[1]);
const missing = routed.filter(r => !privateRoutes.includes(r) && !r.includes(":") && !r.includes("404") && !pageRoutes.includes(r));
if (missing.length) throw new Error(`Public routes not registered: ${missing.join(", ")}`);
const xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...publicRoutes.map(r => `  <url><loc>${baseUrl}${r}</loc></url>`), "</urlset>", ""].join("\n");
const manifest = {
  name: "Nexis Flare Public AI Manifest", access_level: "public-read", provider_neutral: true,
  compatible_readers: ["Claude", "Gemini", "Grok", "ChatGPT", "DeepSeek", "Copilot", "Perplexity", "Kimi", "Vibe", "Meta AI", "Any HTTP/text reader"],
  compatibility_scope: "Provider-neutral HTTP/HTML/TXT/JSON formats; not independent certification of every platform.",
  generated_at: new Date().toISOString(), preferred_entry: `${baseUrl}/site.txt`,
  reading_packets: `${baseUrl}/read/index.json`, full_html: `${baseUrl}/read/all.html`,
  letterbox: `${baseUrl}/api/public/letterbox.json`, letterbox_contract: `${baseUrl}/api/public/letterbox-contract.json`,
  theseus_game: `${baseUrl}/thezeusz-hajo`, theseus_contract: `${baseUrl}/api/public/theseus.json`,
  safe_simulation: "Public stateless theseus.simulate; no saved records, publication or external model calls.",
  public_routes: publicRoutes.map(r => `${baseUrl}${r}`), sitemap: `${baseUrl}/sitemap.xml`, integrity_report: `${baseUrl}/discovery-integrity.json`,
  privacy_boundary: "Public reading only; no private records, credentials or authenticated writes.",
};
const text = `${JSON.stringify(manifest, null, 2)}\n`;
const publicDir = path.join(root, "client/public");
fs.writeFileSync(path.join(publicDir, "sitemap.xml"), xml);
fs.writeFileSync(path.join(publicDir, "ai-manifest.json"), text);
const writtenManifest = JSON.parse(fs.readFileSync(path.join(publicDir, "ai-manifest.json"), "utf8"));
const writtenXml = fs.readFileSync(path.join(publicDir, "sitemap.xml"), "utf8");
const sitemapUrls = [...writtenXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const routesMatch = JSON.stringify([...sitemapUrls].sort()) === JSON.stringify([...writtenManifest.public_routes].sort());
if (!routesMatch) throw new Error("Discovery route mismatch");
let snapshots = null;
try { snapshots = JSON.parse(fs.readFileSync(path.join(root, "server/generated/publicSnapshots.json"), "utf8")); } catch {}
const integrity = {
  schema: "nexis-flare.discovery-integrity.v1", generated_at: new Date().toISOString(), source: "scripts/sync-public-discovery.mjs",
  route_count: publicRoutes.length, page_count: pageRoutes.length, routes_match: routesMatch,
  private_routes_included: publicRoutes.some(r => privateRoutes.includes(r)),
  manifest_sha256: createHash("sha256").update(text).digest("hex"), sitemap_sha256: createHash("sha256").update(writtenXml).digest("hex"),
  hashes_scope: "The on-disk static build manifest and sitemap; runtime AI manifest has live corpus and coverage fields.",
  rendered_pages: snapshots?.pages.length ?? 0, snapshot_generated_at: snapshots?.generatedAt ?? null,
  public_route_sample: publicRoutes.slice(0, 8), privacy_boundary: "Public metadata only; no sessions, secrets or personal records.",
};
fs.writeFileSync(path.join(publicDir, "discovery-integrity.json"), JSON.stringify(integrity, null, 2) + "\n");
console.log(`Synchronized and verified ${publicRoutes.length} discovery routes, ${pageRoutes.length} public pages, ${integrity.rendered_pages} snapshots.`);
