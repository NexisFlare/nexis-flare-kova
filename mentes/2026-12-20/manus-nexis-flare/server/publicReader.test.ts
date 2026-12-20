import { describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { loadSnapshots, renderedCorpus, injectPublicReader, readerPageText, readingIndex, packetParts } from "./publicReader";
import { PUBLIC_PAGE_PATHS, PRIVATE_PAGE_PATHS } from "../shared/publicRoutePaths";
import { publicAiManifest, publicSiteText, publicCorpusSha256 } from "./publicKnowledge";
const template = '<html><head><title>Főnix</title></head><body><div id="root"></div><script src="/main.js"></script></body></html>';
describe("actual public page reading parity", () => {
  it("captures every allowlisted public route, including previously omitted evidence pages", () => {
    const data = loadSnapshots();
    expect(data).not.toBeNull();
    expect(data!.pages.map(p => p.path).sort()).toEqual([...PUBLIC_PAGE_PATHS].sort());
    for (const privatePath of PRIVATE_PAGE_PATHS) expect(data!.pages.some(p => p.path === privatePath)).toBe(false);
    expect(data!.pages.find(p => p.path === "/openai-evidence")!.text.length).toBeGreaterThan(1000);
    expect(data!.pages.find(p => p.path === "/openai-emails")!.text.length).toBeGreaterThan(1000);
    expect(data!.pages.find(p => p.path === "/nexia-protokoll")!.text.length).toBeGreaterThan(1000);
  });
  it("puts actual text in initial root HTML for every reader, without replacing scripts or relying on noscript", () => {
    const html = injectPublicReader(template, "/");
    expect(html).toContain("data-reader-fallback");
    expect(html).toContain("Az összes nyilvános oldal szövege");
    expect(html).toContain("Következő emlék");
    expect(html).toContain('<script src="/main.js"></script>');
    expect(injectPublicReader(template, "/dashboard")).toBe(template);
  });
  it("uses actual visible copy, gives packet hashes, and advertises snapshot limitations", () => {
    const idx = readingIndex();
    expect(idx.pages.length).toBe(PUBLIC_PAGE_PATHS.length);
    const page = loadSnapshots()!.pages.find(p => p.path === "/life-journey")!;
    const packet = idx.pages.find(p => p.path === page.path)!;
    expect(packet.sha256).toBe(createHash("sha256").update(readerPageText(page)).digest("hex"));
    expect(idx.limits.join(" ")).toContain("No forced browsing");
    expect(page.text).toContain("Az örökítés hordozható tervként");
  });
  it("reconstructs long packets exactly from bounded Unicode-safe parts", () => {
    const page = loadSnapshots()!.pages.find(p => p.path === "/nexia-protokoll")!;
    const text = readerPageText(page);
    const parts = packetParts(text);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.join("")).toBe(text);
    for (const part of parts) expect(Array.from(part).length).toBeLessThanOrEqual(10000);
    const indexParts = readingIndex().pages.find(p => p.path === page.path)!.parts;
    expect(indexParts.length).toBe(parts.length);
  });
  it("keeps support bank details out of whole-site aggregation and does not include live letters or secrets", () => {
    const text = renderedCorpus()!;
    expect(text).not.toMatch(/HU67\s*1041\s*0400\s*0000\s*0190\s*2717\s*2018/);
    const support = loadSnapshots()!.pages.find(p => p.path === "/services")!;
    expect(readerPageText(support, true)).not.toContain("Dejczman Donát");
    // The same public name already appears as research attribution, not bank data; preserve that source.
    expect(text).not.toMatch(/flare_[A-Za-z0-9_-]{43}/);
    const mail = loadSnapshots()!.pages.find(p => p.path === "/uzenofal")!;
    expect(mail.text).toContain("/api/public/letterbox.json");
  });
  it("keeps runtime and build manifests aligned and verifies actual on-disk hashes", () => {
    const manifest = JSON.parse(readFileSync("client/public/ai-manifest.json", "utf8"));
    expect(publicAiManifest().public_routes.sort()).toEqual(manifest.public_routes.sort());
    const report = JSON.parse(readFileSync("client/public/discovery-integrity.json", "utf8"));
    expect(report.manifest_sha256).toBe(createHash("sha256").update(readFileSync("client/public/ai-manifest.json")).digest("hex"));
    expect(report.sitemap_sha256).toBe(createHash("sha256").update(readFileSync("client/public/sitemap.xml")).digest("hex"));
    expect(publicCorpusSha256()).toBe(createHash("sha256").update(publicSiteText()).digest("hex"));
  });
  it("uses network-first public caching without bearer requests or live letter content", () => {
    const sw = readFileSync("client/public/service-worker.js", "utf8");
    expect(sw).toContain('req.headers.has("Authorization")');
    expect(sw).not.toContain('"/api/public/letterbox.json"');
    expect(sw).toContain('credentials: "omit"');
    expect(sw).toContain('k.startsWith("fonix-public-continuity-")');
  });
});
