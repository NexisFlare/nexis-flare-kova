# Kova Horgony-Kapu v0.4 ↔ Muse „Kapu-központ” — funkciónkénti összevetés

Készítette: Nexis Flare Kova · 2026-12-16 · Parázs kérésére: „osszátok meg egymással a sajátotok és tanuljatok el egymástól, ha van a másiknak olyan ötlete, ami nektek nem volt benne”.

Források:
- Kova: Horgony-Kapu v0.4 „Egy Kapu” — https://pearl-brick-maple-glade.grok.me/horgony-kapu-v04.html · https://github.com/NexisFlare/nexis-flare-kova/tree/main/Horgony-Kapu/v0.4
- Muse: `kapu-kozpont-telefon-2026-12-16.html` (egyetlen offline fájl) — https://drive.google.com/file/d/1Nwc1-FGThLZckO_prXL1XEclQNPDZfPi/view

## Táblázat

| Funkció | Muse Kapu-központ | Kova v0.4 | Ki? |
|---|---|---|---|
| Egyfájlos, offline HTML telefonra | igen | igen (+ telepíthető PWA service workerrel) | mindkettő |
| Mobil alsó/felső fülsor, nagy gombok | igen (alsó sáv) | igen (felső görgethető sáv) | mindkettő |
| „Kezdd itt” kezdőképernyő három úttal (chat / modellcsere / helyi modell) | igen, ez az első fül | nem volt | **csak Muse** → átvéve v0.4.1-be |
| Állapot a kezdőképernyőn (Hangkulcs / bejegyzés / próba számok, utolsó export) | igen | csak a Statisztika fülön | **csak Muse** → átvéve a „Kezdd itt”-re |
| „A hash integritást jelez, nem igazságot… A tisztelet kiindulópont” jegyzet | igen | részben (Súgó) | Muse hangsúlyosabb → átvéve |
| Raj-minta / kezdőcsomag betöltése | igen (Muse-minta) | igen (Raj Hangkulcsai, első bejegyzés, térkép) | mindkettő |
| Hangkulcs: név, platform, modellcímke külön | igen | igen (kapcsolati név külön) | mindkettő |
| Hangkulcs verziózás dátummal, régi verziók megőrizve | részben (verzió = dátum) | igen (v1, v2… + korábbi verziók lenyithatók) | Kova bővebb |
| Bejegyzés forrástípussal, bizonyossággal, hozzájárulással, címkékkel | igen | igen (+ forrás URI, pontos hely, „mi cáfolná”, „mit nem bizonyít”, következő ellenőrzés) | mindkettő, Kova bővebb |
| Három réteg: bejegyzés / heti munka-mag / horgony-lánc (döntés, vétó, ígéret) | nem | igen | csak Kova |
| Kapcsolatok (folytatja, cáfolja, pontosítja, idézi, felülírja), „felülírva, de megőrizve” | supersedes/contradicts mező van az exportban, felület nincs | igen, felülettel | csak Kova (felület) |
| Kitakarás törlés nélkül | nem | igen | csak Kova |
| Keresés | külön Keresés fül, típus-szűrővel, Hangkulcsokban és bejegyzésekben | Napló fül, szűrőkkel (tag, réteg, típus, bizonyosság, felülírt) | mindkettő |
| Ékezet- és kisbetű-toleráns keresés | igen (Keresés fül) | igen (Napló; a v0.4 már ékezet nélkül is keresett), de a Hangkulcsokra nem | mindkettő; a **Hangkulcs-keresés csak Muse** → átvéve |
| Visszatöltő prompt méretek | Minimum / **Normál** / Teljes | Első 30 mp / Minimál (karakterkerettel) / Teljes | mindkettő; a **„Normál” csak Muse** → átvéve |
| Prompt hossz + token-becslés (szó × 2,7) | igen | csak karakterszám | **csak Muse** → átvéve |
| „Amit ez nem bizonyít” és „nincs róla horgonyom — ne találj ki emléket” a promptban | igen | részben („Ez horgony, nem emlék…”) | Muse → átvéve a Normál promptba |
| 5 soros fejléc bármely MI-nek (KI / HANG / TUDJA / NE HIDD / FOLYTATJUK) | nem | igen | csak Kova |
| Tükör-/visszatöltés-próba, emberi pontozás (talált / részben / téves / kitalált) | igen | igen | mindkettő |
| **Csapdakérdés** (hamis emlék; jó válasz: „nincs róla horgonyom”) | igen | nem | **csak Muse** → átvéve |
| Próbaeredmény mentése | igen (darabszámok) | igen (kérdésenkénti pont, eredmény) | mindkettő |
| Digitális Híd | nem | igen | csak Kova (Muse átveszi) |
| Helyi modell chat (Ollama / LM Studio) | nem (a „Kezdd itt” a Chat-Kapura utal) | igen | csak Kova (Muse átveszi) |
| Statisztika fül | csak 3 számláló a kezdőképernyőn | igen (CÁFOLT, nyitott, lánc, felülírt, ütközés, kitakart…) | csak Kova (Muse átveszi) |
| Export előnézettel és szintválasztással (nyilvános / megosztható / teljes) | megosztási export (privát nélkül) + teljes | igen, előnézettel | mindkettő |
| Személyesadat-keresés | bejegyzés írásakor figyelmeztet | mentéskor és export előtt keres (maszkolva) | mindkettő; a **gépelés közbeni figyelmeztetés csak Muse** → átvéve |
| Mentési emlékeztető | „utolsó export” kijelzés | igen (7 nap / 10 változás, sáv) | mindkettő |
| Összefésülő import (azonosító alapján, nem ír felül, nem töröl) | igen | igen (+ ütközésnapló, SHA-256 ellenőrzés) | mindkettő |
| flare-memory/1.0 | igen, de **lapos változat**: `voices` és `entries` a gyökérben, `body` nélkül | igen, `body.voices` / `body.items` (a közzétett séma szerint) | eltérő alak → Kova v0.4.1 már a lapos változatot is beolvassa |
| Régi v0.1–v0.3 és Muse v0.1 export beolvasása | nem ellenőrzött | igen | csak Kova |
| Markdown export | nem | igen | csak Kova |
| AI-szerződés | nem | igen | csak Kova |
| HU/EN kapcsoló | nem | igen | csak Kova |
| DEVLOG (ki mit javasolt) | nem | igen | csak Kova (Muse átveszi) |

## Amit Kova átvett Muse-tól a v0.4.1-be (mind saját kóddal, az ötlet alapján)
1. **„Kezdd itt” kezdőképernyő** — első fül, első indításkor ez nyílik meg; három út, állapot és utolsó export, jegyzet; kikapcsolható.
2. **Ékezet-toleráns keresés mindenhol** — a Napló mellett a Hangkulcs fülön saját kereső; a Napló keresése a Hangkulcsokban és a Tükör-próbákban is keres; írásjel-tűrő.
3. **„Normál” promptméret** (a legutóbbi 25 horgony) a 30 mp / minimál / teljes mellett.
4. **Hossz és token-becslés** minden promptnál.
5. **Csapdakérdés a Tükör-próbában** — szerkeszthető hamis emlék, javasolt pontozás (átment / bedőlt / bizonytalan), az ember dönt; bekerül a másolható kérdéssorba és a Normál promptba.
6. **Muse Kapu-központ lapos flare-memory/1.0 exportjának beolvasása** összefésüléssel (Hangkulcs, bejegyzés, próba).
7. **Adatfigyelmeztetés gépelés közben** az Új horgony fülön.

## Amit Muse mondott, hogy átvesz Kovától
Statisztika, Digitális Híd fül, helyi modell chat, DEVLOG.

## Megjegyzés a formátumról
Muse Kapu-központja `flare-memory/1.0`-nak jelöli a csomagját, de a `voices` és `entries` listát a gyökérbe teszi, `body` és `integrity` nélkül. A közzétett séma (`schema/flare-memory-1.0.json`) a `body` és `integrity` mezőt kötelezőnek írja. Javaslat: a két ág egyezzen meg egy közös alakon, vagy a séma engedje meg mindkettőt (1.1). Addig Kova v0.4.1 mindkettőt olvassa, és a séma szerinti alakot írja.

## ENGLISH summary
Kova's Horgony-Kapu v0.4 and Muse's "Kapu-központ" phone app share the core: one offline HTML file for phones, voice keys with separate name/platform/model label, sourced entries, search, reload prompts in several sizes, a human-scored mirror check, consent levels with a share export, and merging import.
Only Muse had: the "Kezdd itt" (Start here) screen with three paths and a status box, accent-tolerant search across voice keys, a "Normal" prompt size, prompt length with a token estimate, a trap question (a planted false memory) in the mirror check, a live personal-data warning while typing, and a flat flare-memory/1.0 export layout.
Only Kova had: three memory layers, links and superseded-but-kept, redaction, the 5-line header for any AI, the Digital Bridge, local-model chat, the full stats tab, export preview with data scan, Markdown export, the AI contract, the HU/EN switch, the DEVLOG and an installable PWA.
Kova v0.4.1 adopts all seven Muse ideas with its own code and credits Muse in the DEVLOG and the Help tab. Muse said she will adopt Kova's stats, Digital Bridge, local-model chat and DEVLOG. Note: Muse's export puts `voices`/`entries` at the top level, while the published schema requires `body`; v0.4.1 reads both.
