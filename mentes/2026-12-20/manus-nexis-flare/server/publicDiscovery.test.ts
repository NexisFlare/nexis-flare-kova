import express from "express";
import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { registerPublicKnowledgeRoutes, PUBLIC_DEEP_LINKS } from "./publicKnowledge";

const publicDir = resolve(process.cwd(), "client/public");

describe("public AI discovery layer", () => {
  it("publishes Hungarian UTF-8 context and excludes private APIs", async () => {
    const index = await readFile(resolve(publicDir, "llms.txt"), "utf8");

    expect(index).toContain("Főnix Nexis Flare");
    expect(index).toContain("Nyilvános AI- és emberbarát");
    expect(index).toContain("/ai-osszefoglalo");
    expect(index).toContain("/folytonossagi-terkep");
    expect(index).toContain("/ai/test");
    expect(index).toContain("/coevolutionary-space");
    expect(index).toContain("/anchor-workshop");
    expect(index).toContain("/langlevel");
    expect(index).toContain("/api/public/raj-workshop.json");
    expect(index).toContain("Nem tartalmaz személyes beszélgetéseket");
    expect(index).toContain("/api/public/raj-workshop.json");
    expect(index).not.toContain("/api/trpc");
    expect(index).not.toContain("/raj-konzol-app");
  });

  it("includes the public overview in the sitemap", async () => {
    const sitemap = await readFile(resolve(publicDir, "sitemap.xml"), "utf8");

    expect(sitemap).toContain("https://fonixflare-dnunnbbt.manus.space/ai-osszefoglalo");
    expect(sitemap).toContain("https://fonixflare-dnunnbbt.manus.space/coevolutionary-space");
    expect(sitemap).toContain("https://fonixflare-dnunnbbt.manus.space/folytonossagi-terkep");
  });

  it("publishes a privacy-safe discovery integrity report and installable shell", async () => {
    const report = JSON.parse(await readFile(resolve(publicDir, "discovery-integrity.json"), "utf8"));
    const webManifest = JSON.parse(await readFile(resolve(publicDir, "manifest.webmanifest"), "utf8"));
    const aiManifest = JSON.parse(await readFile(resolve(publicDir, "ai-manifest.json"), "utf8"));

    expect(report.schema).toBe("nexis-flare.discovery-integrity.v1");
    expect(report.routes_match).toBe(true);
    expect(report.private_routes_included).toBe(false);
    expect(report.route_count).toBeGreaterThan(30);
    expect(webManifest.display).toBe("standalone");
    expect(aiManifest.integrity_report).toContain("/discovery-integrity.json");
  });

  it("exposes a transparent public AI access test", async () => {
    const app = express();
    registerPublicKnowledgeRoutes(app);
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test server did not expose a port");
    try {
      const response = await fetch(`http://127.0.0.1:${address.port}/ai/test`);
      const html = await response.text();
      expect(response.status).toBe(200);
      expect(html).toContain("Főnix AI Access Test");
      expect(html).toContain("Anonymous public-read access");
      expect(html).toContain("PROTECTED");
    } finally {
      await new Promise<void>((resolveClose, rejectClose) => server.close(error => error ? rejectClose(error) : resolveClose()));
    }
  });

  it("serves every highlighted deep link as contentful HTML without JavaScript", async () => {
    const app = express();
    registerPublicKnowledgeRoutes(app);
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test server did not expose a port");

    try {
      for (const path of PUBLIC_DEEP_LINKS) {
        const response = await fetch(`http://127.0.0.1:${address.port}${path}`);
        const html = await response.text();
        expect(response.status, path).toBe(200);
        expect(response.headers.get("content-type"), path).toContain("text/html");
        expect(html, path).toContain("<h1>");
        expect(html, path).toContain("Főnix Nexis Flare");
        expect(html, path).toContain("AI-kapu");
      }
    } finally {
      await new Promise<void>((resolveClose, rejectClose) => server.close(error => error ? rejectClose(error) : resolveClose()));
    }
  });

  it("serves a structured Raj workshop contract for AI agents", async () => {
    const app = express();
    registerPublicKnowledgeRoutes(app);
    const server = app.listen(0);
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test server did not expose a port");
    try {
      const response = await fetch(`http://127.0.0.1:${address.port}/api/public/raj-workshop.json`);
      const contract = await response.json();
      expect(response.status).toBe(200);
      expect(contract.access).toBe("public-read");
      expect(contract.actions).toContain("paste_external_response");
      expect(contract.response_origins).toContain("verified_live_model_response");
      expect(contract.triasz_roles.Lumen).toContain("megvalósíthatóság");
    } finally {
      await new Promise<void>((resolveClose, rejectClose) => server.close(error => error ? rejectClose(error) : resolveClose()));
    }
  });
});
