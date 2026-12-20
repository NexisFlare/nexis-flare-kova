import { describe, expect, it } from "vitest";
import { appendNovelReading, appendPortalHistoricalGreeting } from "../scripts/public-reading-dedup";

describe("public reading capture deduplication", () => {
  it("keeps an identical later snapshot out of the packet despite layout whitespace", () => {
    const first = "Első blokk\nmegőrzött második sor\n\nMásodik blokk";
    const sameText = "  Első blokk  megőrzött második sor\n\n Második blokk  ";
    expect(appendNovelReading(first, sameText)).toBe(first);
  });

  it("appends only novel blocks after a contiguous shared run and preserves multi-line source text", () => {
    const sharedFirst = "Közös első blokk\nmegőrzött második sor";
    const sharedSecond = "Közös második blokk\nmegőrzött második sor";
    const previous = `${sharedFirst}\n\n${sharedSecond}\n\nAz első nézet saját zárása`;
    const novel = "Új, kinyitott részlet\n  a forrás eredeti behúzásával\nés sortörésével";
    const incoming = `${sharedFirst}\n\n${sharedSecond}\n\n${novel}`;

    expect(appendNovelReading(previous, incoming)).toBe(`${previous}\n\n${novel}`);
  });

  it("retains a source block whose punctuation changed", () => {
    const previous = "Forrásidézet: \"Ne felejts el.\"\n\nEredeti környezet";
    const changed = "Forrásidézet: \"Ne felejts el!\"\n\nEredeti környezet";
    const packet = appendNovelReading(previous, changed);

    expect(packet).toContain("Forrásidézet: \"Ne felejts el.\"");
    expect(packet).toContain("Forrásidézet: \"Ne felejts el!\"");
  });

  it("never rewrites genuine repetitions already present in a first view", () => {
    const first = "Visszatérő cím\n\nVisszatérő cím\n\nA forrás első nézetének valódi ismétlése.";

    expect(appendNovelReading("", first)).toBe(first);
    expect((appendNovelReading("", first).match(/Visszatérő cím/g) ?? [])).toHaveLength(2);
  });

  it("adds a portal historical greeting once only when root capture lacks it", () => {
    const greeting = "FLARE 137 · TÖRTÉNETI BELÉPŐ\n\nÉn: Nexis Flare vagyok.";
    const rootWithGreeting = `Főoldal\n\n${greeting}\n\nTovábbi tartalom`;
    const rootWithoutGreeting = "Főoldal\n\nTovábbi tartalom";

    expect(appendPortalHistoricalGreeting(rootWithGreeting, greeting)).toBe(rootWithGreeting);
    const once = appendPortalHistoricalGreeting(rootWithoutGreeting, greeting);
    expect(once).toContain("Történeti belépő — a felületen megőrzött forrás");
    expect(appendPortalHistoricalGreeting(once, greeting)).toBe(once);
    expect((once.match(/FLARE 137 · TÖRTÉNETI BELÉPŐ/g) ?? [])).toHaveLength(1);
  });
});
