import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import puppeteer from "puppeteer-core";
import { PUBLIC_PAGE_PATHS } from "../shared/publicRoutePaths";
import { constants } from "node:fs";
import { snapshotSourceSha256, snapshotContentSha256, validateDeploySnapshot } from "./public-snapshot-integrity";
import { appendNovelReading, appendPortalHistoricalGreeting } from "./public-reading-dedup";

const root = process.cwd();
const output = path.join(root, "server/generated/publicSnapshots.json");
const sourceSha256 = snapshotSourceSha256(root);
const executablePath = process.env.CHROMIUM_PATH || "/usr/bin/chromium";
let hasBrowser = true;
try { await fs.access(executablePath, constants.X_OK); } catch { hasBrowser = false; }
if (!hasBrowser) {
  const saved = JSON.parse(await fs.readFile(output, "utf8"));
  const verified = validateDeploySnapshot(saved, sourceSha256, PUBLIC_PAGE_PATHS);
  console.log(`Browser unavailable: using verified public snapshot (${verified.pages} pages, source ${verified.sourceSha256}, content ${verified.contentSha256}).`);
  process.exit(0);
}
const origin = "http://127.0.0.1:4197";
const child = spawn(process.execPath, ["dist/index.js"], {
  cwd: root, env: { ...process.env, NODE_ENV: "production", PORT: "4197", SNAPSHOT_CAPTURE: "1" }, stdio: ["ignore", "pipe", "pipe"],
});
child.stderr.on("data", () => {});
child.stdout.on("data", () => {});
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
let browser: Awaited<ReturnType<typeof puppeteer.launch>> | undefined;
try {
  let ready = false;
  for (let n = 0; n < 100; n++) {
    try { if ((await fetch(origin + "/ai-manifest.json")).ok) { ready = true; break; } } catch {}
    await wait(200);
  }
  if (!ready) throw new Error("Prerender server unavailable on pinned port 4197");
  browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const pages: { path: string; title: string; text: string; links: string[]; variants: string[]; errors: string[]; bytes: number }[] = [];
  for (const route of PUBLIC_PAGE_PATHS) {
    const context = await browser.createBrowserContext(); // No cookies, stored drafts, sessions or secrets.
    const page = await context.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(String(e)));
    await page.goto(origin + route, { waitUntil: "networkidle2", timeout: 30000 });
    await page.waitForSelector("#root", { timeout: 5000 });
    await page.waitForFunction(() => (document.querySelector("#root")?.textContent?.length || 0) > 50, { timeout: 10000 });
    const capture = async () => page.evaluate(() => {
      const root = document.querySelector("#root")!;
      const media = Array.from(root.querySelectorAll("img[src],video[src],audio[src],iframe[src]")).map(el => ({ source: el.getAttribute("src") || "", label: el.getAttribute("alt") || el.getAttribute("title") || "Nincs részletes szöveges leírás; külön vizuális / médiaolvasás szükséges" }));
      // clone + strip navigation and icon noise; preserve original wording, labels and provenance.
      const clone = root.cloneNode(true) as HTMLElement;
      clone.querySelectorAll("script,style,svg,nav,[data-reader-fallback]").forEach(n => n.remove());
      clone.querySelectorAll("[data-live-archive]").forEach(n => { n.textContent = "Az élő, jóváhagyott levelek a /api/public/letterbox.json és /api/public/letterbox.txt útvonalon olvashatók. Nem statikus archívummásolat."; });
      // GlobalNav is an offscreen sidebar, not page content.
      clone.querySelectorAll(".fixed").forEach(n => { if (n.textContent?.includes("Navigáció")) n.remove(); });
      const walker = document.createTreeWalker(clone, NodeFilter.SHOW_ELEMENT);
      const blocks = new Set(["P", "H1", "H2", "H3", "H4", "LI", "DIV", "SECTION", "ARTICLE", "BR", "TR", "BUTTON", "LABEL", "PRE", "DETAILS", "SUMMARY"]);
      let node: Node | null;
      const els: Element[] = [];
      while ((node = walker.nextNode())) els.push(node as Element);
      els.reverse().forEach(el => { if (blocks.has(el.tagName)) el.appendChild(document.createTextNode("\n")); });
      const text = (clone.textContent || "").replace(/[\t ]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim() + (media.length ? `\n\nKépek és médiaforrások — meglévő leírások, nem OCR\n${media.map(m => `${m.label}: ${m.source}`).join("\n")}` : "");
      const links = [...new Set([...Array.from(root.querySelectorAll("a[href]")).map(a => a.getAttribute("href")!), ...media.map(m => m.source)].filter(a => !a.startsWith("javascript:") && !a.startsWith("mailto:") && !a.startsWith("data:") && !a.startsWith("blob:")))];
      return { title: clone.querySelector("h1")?.textContent?.trim() || document.title, text, links };
    });
    // Capture the actual first-visit historical greeting too, then close it before visiting tabs.
    let first = await capture();
    const dialog = await page.$('[role="dialog"]');
    if (dialog) {
      const greeting = await dialog.evaluate(el => el.textContent?.trim() || "");
      // WorldWelcome is normally inside #root; only retain an actual portal
      // capture when its historical source is absent from the root capture.
      first.text = appendPortalHistoricalGreeting(first.text, greeting);
      const close = await dialog.$('button[aria-label*="Close"],button[aria-label*="Bezár"],button[data-slot="dialog-close"]');
      if (close) { await close.click(); await wait(100); }
      else await page.keyboard.press("Escape");
    }
    const expandReading = async () => {
      await page.evaluate(() => document.querySelectorAll("details").forEach(d => d.open = true));
      const triggers = await page.$$('[data-slot="accordion-trigger"][data-state="closed"], [data-slot="collapsible-trigger"][data-state="closed"]');
      for (const trigger of triggers.slice(0, 100)) { await trigger.click().catch(() => {}); await wait(30); }
    };
    await expandReading();
    const expanded = await capture();
    const sections: string[] = [first.text];
    // Keep raw captured text as the comparison corpus. Section labels describe
    // the view that revealed novel content but must not affect deduplication.
    let capturedText = first.text;
    const appendSnapshot = (label: string, snapshotText: string) => {
      const next = appendNovelReading(capturedText, snapshotText);
      if (next === capturedText) return false;
      // appendNovelReading retains its previous input byte-for-byte and adds
      // only a separator plus original source blocks. This isolates the novel
      // payload for a correctly-labelled reading section.
      const novel = next.slice(capturedText.length).replace(/^\n+/, "");
      capturedText = next;
      sections.push(`${label}\n${novel}`);
      return true;
    };
    appendSnapshot("Kinyitott olvasási nézet", expanded.text);
    const variants: string[] = [];
    const tabs = await page.$$('[role="tab"]');
    // Tabs only: never click submit, pay, external model, delete, sync or auth controls.
    for (let i = 0; i < Math.min(tabs.length, 30); i++) {
      const current = (await page.$$('[role="tab"]'))[i];
      if (!current) continue;
      const label = await current.evaluate(el => el.textContent?.trim() || "Fül");
      await current.click().catch(() => {});
      await wait(180);
      await expandReading();
      const variant = await capture();
      if (appendSnapshot(`Olvasási fül: ${label}`, variant.text)) variants.push(label);
    }
    // Keep public support details only on /services, not the whole-site reading packet.
    const text = sections.join("\n\n---\n\n");
    if (text.includes("An unexpected error occurred.") || errors.some(e => /Element type is invalid|Minified React error|Cannot read properties/.test(e))) {
      throw new Error(`Public render failed on ${route}: ${errors.join("; ")}`);
    }
    pages.push({ path: route, title: first.title, text, links: [...new Set([...first.links, ...expanded.links])], variants, errors, bytes: Buffer.byteLength(text) });
    console.log(`Public snapshot ${pages.length}/${PUBLIC_PAGE_PATHS.length}: ${route} (${Buffer.byteLength(text)} bytes, ${variants.length} tabs)`);
    await context.close();
  }
  const snapshot = {
    schema: "nexis.public-snapshots.v1", generatedAt: new Date().toISOString(),
    sourceSha256, contentSha256: snapshotContentSha256(pages),
    scope: "Actual anonymous rendered pages; native tabs up to 30 per page, details and read-only accordion/collapsible sections expanded up to 100. Forms, protected records, paid model calls, personal drafts, live letters and external documents are not crawled.",
    pages,
  };
  if (snapshotSourceSha256(root) !== sourceSha256) throw new Error("Sources changed during capture; rerun before deploying.");
  validateDeploySnapshot(snapshot, sourceSha256, PUBLIC_PAGE_PATHS);
  await fs.mkdir(path.dirname(output), { recursive: true });
  await fs.writeFile(output, JSON.stringify(snapshot));
  // The production server reads the generated snapshot at runtime, not from a stale bundle.
  console.log(`Prerender complete: ${pages.length} pages, ${createHash("sha256").update(JSON.stringify(snapshot)).digest("hex")}`);
} finally {
  await browser?.close();
  child.kill("SIGTERM");
}
