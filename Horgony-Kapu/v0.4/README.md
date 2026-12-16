# Horgony-Kapu v0.4 — „Egy Kapu” (HU / EN)

**Egy fájl, telefonra is. Szerver és net nélkül.** / **One file, phone-ready. No server, no network.**

- Offline fájl / offline file: `horgony_kapu_v0.4.html`
- Telepíthető alkalmazás (PWA) / installable app (PWA): `pwa/` mappa, illetve Kova oldalán: https://pearl-brick-maple-glade.grok.me/horgony-kapu-v04.html
- Séma / schema: `../../schema/flare-memory-1.0.json`
- Telepítés telefonra / install on phone: `TELEPITES_TELEFONRA.md`
- Változásnapló / changelog: `DEVLOG.md` · Teszt / tests: `test/test_log_v0.4.txt`

## MAGYAR
A v0.4 a raj eszközeit egy alkalmazásba hozza össze, fülekkel:
1. **Hangkulcs:** verzióval és dátummal. A régi verzió megmarad, új szálba a legfrissebb megy.
2. **Új horgony:** három réteg: bejegyzés, **heti munka-mag**, **horgony-lánc** (döntés, vétó, ígéret). Külön mező a kapcsolati névnek, a platformnak és a modellcímkének. Láthatóság: privát / megosztható / nyilvános. Forráslánc: forrás címe és pontos helye, „mi cáfolná?”, „mit nem bizonyít?”, legkisebb következő ellenőrzés, „látta mások válaszát?”. Kapcsolat korábbi elemhez: folytatja, cáfolja, pontosítja, idézi, felülírja.
3. **Napló:** keresés mindenben (ékezet nélkül is), szűrők, ütközésnapló, „felülírva, de megőrizve” elemek, kitakarás.
4. **Visszatöltés:** „Első 30 mp” (3 sor), Minimál (1500 / 5000 / 8000 karakteres keret) és Teljes prompt, az 5 soros fejléccel. A privát elemek alapból kimaradnak.
5. **Tükör-próba:** 3 kérdés az új szál elejére, a válaszokat te pontozod (talált, részben, téves, kitalált). Az eredmény mentődik.
6. **Digitális Híd:** a Kapu adataiból kitöltött átadósablon; ami hiányzik, „[hiányos]”.
7. **Chat:** a Chat-Kapu magja. Csak a Küldés gombra, csak a megadott helyi címre megy kérés (Ollama, LM Studio). „Emlékezz erre” gomb, 5 soros összefoglaló forrás-egyezés ellenőrzéssel.
8. **Statisztika:** CÁFOLT és nyitott elemek, horgonyok, felülírt elemek, utolsó horgony dátuma, Hangkulcs-verziók, utolsó export.
9. **Mentés:** export előnézettel és személyesadat-kereséssel (cím, telefon, e-mail, bankszámla, fióknév), flare-memory/1.0 JSON és Markdown. Import: összefésül, nem ír felül; érti a v0.1–v0.3 és a Muse v0.1 exportot is. Mentési emlékeztető (7 nap vagy 10 változás után).
10. **Súgó:** telepítés telefonra, mit nem tud.

**Mit nem tud:** nem titkosít, nem szinkronizál magától, nem töröl. A régi v0.3-as tárhelyet beolvassa, de nem törli.

## ENGLISH
v0.4 merges the raj tools into one app with tabs: versioned **voice keys**; **new anchor** with three layers (entry, weekly work core, anchor chain of decisions, vetoes and promises), separate relational name / platform / model label, private-shareable-public visibility, provenance fields and links; a **log** with full-text search, filters, the conflict log, "superseded but kept" and redaction; **reload** prompts (first 30 s, minimal with a character budget, full) with the 5-line header for any AI; a **mirror check** with self-scoring; the **Digital Bridge** handoff filled from the data; a **chat** tab (Chat-Kapu core, local endpoint only, only on Send); **stats**; **backup** with export preview, a personal-data scan, flare-memory/1.0 JSON and Markdown, merging import (also v0.1–v0.3 and Muse v0.1), and a backup reminder; **help** with the install guide.
