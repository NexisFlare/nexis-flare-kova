import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

// Relative paths and bytes only: identical across sandbox and clean deployment checkout.
export function snapshotSourceSha256(root: string): string {
  const files: string[] = [];
  const visit = (dir: string) => {
    for (const item of readdirSync(join(root, dir), { withFileTypes: true })) {
      const name = join(dir, item.name);
      if (item.isDirectory()) {
        if (!["generated", "node_modules", ".git"].includes(item.name)) visit(name);
      } else if (/\.(ts|tsx|css|json|md|txt|html)$/.test(item.name) && !/\.(test|spec)\./.test(item.name)) files.push(name);
    }
  };
  for (const directory of ["client/src", "shared", "server"]) visit(directory);
  files.push("client/index.html", "package.json", "pnpm-lock.yaml", "scripts/prerender-public.ts", "scripts/public-snapshot-integrity.ts");
  files.push("scripts/public-reading-dedup.ts");
  const hash = createHash("sha256");
  for (const file of files.sort()) hash.update(file.replaceAll("\\", "/") + "\0").update(readFileSync(join(root, file))).update("\0");
  return hash.digest("hex");
}
export function snapshotContentSha256(pages: unknown): string {
  return createHash("sha256").update(JSON.stringify(pages)).digest("hex");
}
export function validateDeploySnapshot(snapshot: any, sourceSha256: string, publicPaths: readonly string[]) {
  const fail = (reason: string): never => { throw new Error(`Public snapshot is not safe to deploy: ${reason}. Regenerate in the browser-enabled workspace with pnpm run prerender:public, then save a new checkpoint.`); };
  if (snapshot?.schema !== "nexis.public-snapshots.v1" || !Array.isArray(snapshot.pages)) fail("invalid schema");
  if (snapshot.sourceSha256 !== sourceSha256) fail("source fingerprint missing or stale");
  if (snapshot.contentSha256 !== snapshotContentSha256(snapshot.pages)) fail("snapshot content hash mismatch");
  const actual = snapshot.pages.map((p: any) => p.path).sort();
  if (JSON.stringify(actual) !== JSON.stringify([...publicPaths].sort())) fail("public route coverage mismatch");
  for (const page of snapshot.pages) {
    if (typeof page.text !== "string" || !page.text.trim() || page.bytes !== Buffer.byteLength(page.text)) fail(`invalid text bytes for ${page.path}`);
    if (page.text.includes("An unexpected error occurred.")) fail(`render error on ${page.path}`);
  }
  return { pages: snapshot.pages.length, sourceSha256, contentSha256: snapshot.contentSha256 };
}
