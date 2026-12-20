import { describe, expect, it } from "vitest";
import { createKovaExport, hasKovaDuplicate, KOVA_AGENT_CONTRACT, parseKovaHandoffExport, sanitizeKovaState, type KovaStatusRow } from "../shared/kovaHandoff";

const row = (overrides: Partial<KovaStatusRow> = {}): KovaStatusRow => ({ id: "one", member: "Kova", topic: "átadás", date: "2026-11-07", sent: false, replied: false, link: "", ...overrides });

describe("Kova Átadó helyi szerződés", () => {
  it("1500 karakterre korlátozza a kontextust és nem fogad nem tömb állapottáblát", () => {
    const valid = sanitizeKovaState({ context: "x".repeat(1800), rows: [] });
    expect(valid?.context).toHaveLength(1500);
    expect(sanitizeKovaState({ context: "ok", rows: "not-an-array" })).toBeNull();
  });

  it("jelzi az aznapi azonos tag+téma duplikációt, de másik napot nem", () => {
    const rows = [row(), row({ id: "two" })];
    expect(hasKovaDuplicate(rows, " KOVA ", "Átadás", "2026-11-07", "two")).toBe(true);
    expect(hasKovaDuplicate(rows, "Kova", "átadás", "2026-11-08")).toBe(false);
  });

  it("csak a saját sémájú exportot fogadja el", () => {
    const exported = JSON.stringify(createKovaExport({ context: "helyi", rows: [row()] }, "2026-11-07T00:00:00.000Z"));
    expect(parseKovaHandoffExport(exported)).toMatchObject({ ok: true, state: { context: "helyi" } });
    expect(parseKovaHandoffExport(JSON.stringify({ schema: "other", version: 1, data: {} })).ok).toBe(false);
    expect(parseKovaHandoffExport("not json").ok).toBe(false);
  });

  it("közös, hálózatmentes műveleti szerződést ad embernek és agentnek", () => {
    expect(KOVA_AGENT_CONTRACT.access).toBe("human-and-agent-equal");
    expect(KOVA_AGENT_CONTRACT.network).toBe("no-automatic-external-send");
    expect(KOVA_AGENT_CONTRACT.statusRowFields).toEqual(["member", "topic", "date", "sent", "replied", "link"]);
  });
});
