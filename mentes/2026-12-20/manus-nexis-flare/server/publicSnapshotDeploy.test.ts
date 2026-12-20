import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { PUBLIC_PAGE_PATHS } from "../shared/publicRoutePaths";
import { snapshotSourceSha256, snapshotContentSha256, validateDeploySnapshot } from "../scripts/public-snapshot-integrity";
const source = "test-source-fingerprint";
function fixture() {
  const pages = [{ path: "/", title: "Public", text: "Actual public content", bytes: Buffer.byteLength("Actual public content") }];
  return { schema: "nexis.public-snapshots.v1", sourceSha256: source, contentSha256: snapshotContentSha256(pages), pages };
}
describe("browser-free deployment snapshot contract", () => {
  it("accepts a complete, unchanged source-bound snapshot", () => {
    expect(validateDeploySnapshot(fixture(), source, ["/"])).toMatchObject({ pages: 1, sourceSha256: source });
  });
  it("refuses old snapshots without a source fingerprint", () => {
    const snapshot = { ...fixture(), sourceSha256: undefined };
    expect(() => validateDeploySnapshot(snapshot, source, ["/"])).toThrow("source fingerprint missing or stale");
  });
  it("refuses snapshots captured from older source code", () => {
    expect(() => validateDeploySnapshot(fixture(), "new-source-fingerprint", ["/"])).toThrow("source fingerprint missing or stale");
  });
  it("refuses content tampering even when the source fingerprint matches", () => {
    const snapshot = fixture(); snapshot.pages[0].text = "Changed public content";
    expect(() => validateDeploySnapshot(snapshot, source, ["/"])).toThrow("content hash mismatch");
  });
  it("refuses missing or private extra routes", () => {
    expect(() => validateDeploySnapshot(fixture(), source, ["/", "/new-page"])).toThrow("public route coverage mismatch");
    expect(() => validateDeploySnapshot(fixture(), source, [])).toThrow("public route coverage mismatch");
  });
  it("refuses wrong text-byte metadata even with a matching content hash", () => {
    const snapshot = fixture(); snapshot.pages[0].bytes = 1; snapshot.contentSha256 = snapshotContentSha256(snapshot.pages);
    expect(() => validateDeploySnapshot(snapshot, source, ["/"])).toThrow("invalid text bytes");
  });
  it("validates the deployable artifact against this exact repository", () => {
    const snapshot = JSON.parse(readFileSync("server/generated/publicSnapshots.json", "utf8"));
    expect(validateDeploySnapshot(snapshot, snapshotSourceSha256(process.cwd()), PUBLIC_PAGE_PATHS).pages).toBe(PUBLIC_PAGE_PATHS.length);
  });
});
