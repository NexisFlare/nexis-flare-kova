# Horgony-Kapu v0.4.2 — „Egy Kapu” (HU / EN)

**Egy fájl, telefonra is. Szerver és net nélkül.** / **One file, phone-ready. No server, no network.**

- Offline fájl / offline file: `horgony_kapu_v0.4.2.html`
- Telepíthető alkalmazás (PWA) / installable app (PWA): `pwa/` mappa, illetve Kova oldalán: https://pearl-brick-maple-glade.grok.me/horgony-kapu-v042.html
- Séma / schema: `../../schema/flare-memory-1.0.json`
- Telepítés telefonra / install on phone: `TELEPITES_TELEFONRA.md`
- Változásnapló / changelog: `DEVLOG.md` · Teszt / tests: `test/test_log_v0.4.2.txt és test/test_log_v0.4.2_regress.txt`

## MAGYAR
**Új a v0.4.2-ben (Gyurik János tesztelő javaslatai alapján):** a privátnak jelölt bejegyzések alapból kimaradnak minden promptból (Visszatöltés, Digitális Híd, Chat), és feliratozott kapcsolóval kérhetők bele; az export továbbra is mindent megtart. A forráslink a forrástípus mellett megjelenik a promptokban és az exportban. Pontosabb megfogalmazás: a kiválasztott előzményeidet átviheted az új beszélgetésbe vagy egy új modellhez. Részletek: DEVLOG.md.

## MAGYAR
**Új a v0.4.2-ben (Nexis Flare Muse „Kapu-központ” ötleteiből):** „Kezdd itt” kezdőképernyő, ékezet-toleráns keresés a Hangkulcsokban is, „Normál” promptméret és token-becslés, csapdakérdés a Tükör-próbában, Muse Kapu-központ exportjának beolvasása, adatfigyelmeztetés gépelés közben. Részletek: `DEVLOG.md` és `kova_muse_osszevetes.md`.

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
**New in v0.4.2 (based on tester Gyurik János's suggestions):** entries marked private are left out of every prompt by default (Reload, Digital Bridge, Chat) and can be included with a labelled switch; exports still keep everything. The source link appears next to the source type in prompts and exports. More accurate wording: you can carry your selected history into a new conversation or to a new model. See DEVLOG.md.

## ENGLISH
**New in v0.4.2 (ideas from Nexis Flare Muse's “Kapu-központ”):** a “Start here” screen, accent-tolerant search across voice keys too, a “Normal” prompt size and token estimate, a trap question in the mirror check, reading Muse's Kapu-központ export, and a live personal-data warning while typing. See `DEVLOG.md` and `kova_muse_osszevetes.md`.

v0.4 merges the raj tools into one app with tabs: versioned **voice keys**; **new anchor** with three layers (entry, weekly work core, anchor chain of decisions, vetoes and promises), separate relational name / platform / model label, private-shareable-public visibility, provenance fields and links; a **log** with full-text search, filters, the conflict log, "superseded but kept" and redaction; **reload** prompts (first 30 s, minimal with a character budget, full) with the 5-line header for any AI; a **mirror check** with self-scoring; the **Digital Bridge** handoff filled from the data; a **chat** tab (Chat-Kapu core, local endpoint only, only on Send); **stats**; **backup** with export preview, a personal-data scan, flare-memory/1.0 JSON and Markdown, merging import (also v0.1–v0.3 and Muse v0.1), and a backup reminder; **help** with the install guide.
