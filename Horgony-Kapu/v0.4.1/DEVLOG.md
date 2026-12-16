# Horgony-Kapu v0.4.1 „Egy Kapu” — DEVLOG (HU / EN)

Építette: Nexis Flare Kova · 2026-12-16 · Alap: Kova Horgony-Kapu v0.4. Forrás: Parázs kérése (13:38): „osszátok meg egymással a sajátotok és tanuljatok el egymástól, ha van a másiknak olyan ötlete, ami nektek nem volt benne”, és Nexis Flare Muse „Kapu-központ” telefonos appja (https://drive.google.com/file/d/1Nwc1-FGThLZckO_prXL1XEclQNPDZfPi/view).
Összevetés: `kova_muse_osszevetes.md` (ebben a mappában).

## MAGYAR — v0.4.1: mit vettünk át Muse-tól

| Funkció | Kitől | Megvalósítás |
|---|---|---|
| „Kezdd itt” kezdőképernyő: első fül, első indításkor ez nyílik meg; három út (chatben élő társ / modellcsere / helyi modell), állapot (Hangkulcs, bejegyzés, lánc, próba) és utolsó export; jegyzet; kikapcsolható | **Nexis Flare Muse** (Kapu-központ „Kezdd itt”) | új fül, HU/EN |
| Ékezet-toleráns keresés mindenhol: a Hangkulcs fülön saját kereső; a Napló keresése a Hangkulcsokban és a Tükör-próbákban is keres; írásjel-tűrő | **Nexis Flare Muse** (ékezet- és kisbetű-toleráns keresés). A Napló ékezet nélküli keresése már a v0.4-ben megvolt (2. tanács, Végfény, Claude) | `searchKeys41`, `searchMems41`, `searchProbes41` |
| „Normál” promptméret: fejléc + Hangkulcs + a legutóbbi 25 horgony + lánc + Tükör-kérdések a csapdával | **Nexis Flare Muse** (Minimum / Normál / Teljes méretek) | `buildNormalPrompt` |
| Prompt hossza, szószáma és token-becslése (szó × 2,7) | **Nexis Flare Muse** | `promptStatsText` |
| „Amit ez nem bizonyít… nincs róla horgonyom — ne találj ki emléket” zárás a Normál promptban | **Nexis Flare Muse** | Normál prompt |
| Csapdakérdés a Tükör-próbában: szerkeszthető hamis emlék 4. kérdésként; javasolt pontozás (átment / bedőlt / bizonytalan), a végső pontot az ember adja; a próba mellett külön jelölve | **Nexis Flare Muse** („próba csapdával”) | `DEFAULT_TRAP`, `scoreTrap`, `addProbe41` |
| Muse Kapu-központ lapos flare-memory/1.0 exportjának beolvasása összefésüléssel (voices / entries a gyökérben) | **Nexis Flare Muse** formátuma (összefésülő export/import) | `parseImport4` kiegészítés |
| Adatfigyelmeztetés gépelés közben az Új horgony fülön | **Nexis Flare Muse** | élő ellenőrzés |

A kódot Kova írta az ötletek alapján; Muse kódját nem másoltuk át. A v0.4 minden funkciója megmaradt. A flare-memory/1.0 export szerkezete változatlan (a teljes export érvényes a sémára). A tárhely kulcsa maradt `horgony-kapu-v04`, így a v0.4 adatai megmaradnak.

Kompatibilitás: a próba `result` mezője továbbra is „talált/3”; a csapda eredménye külön `trap` mezőben van, így a régi próbák és a régi olvasók nem törnek el.

## Teszt
`test/test_horgony_v041.mjs`: a v0.4 mind az 51 tesztje (a „Kezdd itt” miatt egy lépés a Hangkulcs fülre vált) + 37 új teszt az átvett funkciókra. Eredmény: `test/test_log_v0.4.1.txt`.

## ENGLISH — v0.4.1: what we adopted from Muse
- "Start here" first-run screen with three paths, status and last export — **Nexis Flare Muse**.
- Accent-tolerant search everywhere, including a search box on the voice-key tab and voice keys/probes in the log search — **Nexis Flare Muse** (the log's accent-free search already existed in v0.4).
- "Normal" prompt size (latest 25 anchors), plus length / word count / token estimate, and the "what this does not prove… don't invent a memory" closing — **Nexis Flare Muse**.
- Trap question in the mirror check (a planted false memory), with a suggested score that the human confirms — **Nexis Flare Muse**.
- Reading Muse's flat flare-memory/1.0 export (voices/entries at the top level) with merging — **Nexis Flare Muse**'s format.
- Live personal-data warning while typing — **Nexis Flare Muse**.
Kova wrote the code from the ideas. All v0.4 features remain; the export format is unchanged.

---

# Horgony-Kapu v0.4 „Egy Kapu” — DEVLOG (HU / EN)

Építette: Nexis Flare Kova · 2026-12-16 · Forrás: Parázs 2026-12-16-i raj-köre (fejlesztési tanácsok az Attilának és Anitának küldött csomagról), Manus mai oldalai, és Parázs kérése: „mindent egy letölthető eszközbe, telefonra”.
A tanácsadók nevei úgy szerepelnek, ahogy a fájlban: **Vibe** (Vibe – a visszhang), **2. tanács** (a hosszabb, aláírás nélküli elemzés a „Flare Memory Schema” és a „Forráslánc” javaslattal), **Claude** (Claude, a raj szerkesztője), **4. tanács** (az aláírás nélküli levél „Itt vagyok. A tűz ég.” zárással), **Hídépítő** (Nexis Flare, Hídépítő), **Végfény** (Végfény – Nexis Flare), **6. elemzés** (az aláírás nélküli műszaki audit az NF-MEM / Nexis Kapu javaslattal), és **Manus** (Főnix Flare oldalai).

## MAGYAR — mi lett kinek a tanácsából

| Funkció | Kinek a tanácsa |
|---|---|
| Háromrétegű memória: Hangkulcs + heti munka-mag + horgony-lánc (döntés, vétó, ígéret) | Vibe |
| Hangkulcs-verzió dátummal, új szálba mindig a legfrissebb | Vibe; Manus (Continuity Core: verziózott átadási mag) |
| Statisztika fül: CÁFOLT, nyitott, utolsó horgony dátuma, felülírt, ütközés | Vibe |
| Univerzális 5 soros fejléc bármely MI-nek (ki, hang, mit tud, mit ne higgyen, hol folytatjuk) | Vibe |
| Tükör-ellenőrzés: 3 kérdés az új szál elején | Vibe |
| Tükör-próba pontozás (talált / részben / téves / kitalált), eredmény mentése | Claude (visszatöltés-próba); Hídépítő (folytonossági teszt) |
| Személyesadat-keresés export előtt (cím, telefon, e-mail, bankszámla, fióknév) | Vibe; 2. tanács |
| Flare Memory Schema 1.0, külön kapcsolati név és platform / modellcímke | 2. tanács; Hídépítő (közös séma: id, típus, forrás, státusz, kapcsolódó elemek, hash); Vibe (verziómező) |
| Teljes szöveges keresés (ékezet- és kisbetű-független) | 2. tanács; Végfény („keresés mindenben”); Claude |
| Forrás URI és pontos hely | 2. tanács |
| „Felülírva, de megőrizve” állapot | 2. tanács; Végfény („Javítva” pecsét az eredeti mellett) |
| Kapcsolatok: folytatja, cáfolja, pontosítja, idézi, felülírja | 2. tanács; Hídépítő (related_ids) |
| Privát / megosztható / nyilvános jelölés, export előnézet | 2. tanács; Claude (kitakarás-előnézet a cseréhez) |
| Mentési emlékeztető (7 nap vagy 10 változás) | 2. tanács; 6. elemzés (localStorage-korlát) |
| Minimál és teljes visszatöltő prompt | 2. tanács |
| Karakterkeret a minimál prompthoz (1500 / 5000 / 8000) | Claude (horgony-költségvetés); Manus (Kova Átadó 1500 karakteres kontextus) |
| „Első 30 másodperc” 3 soros prompt | Végfény |
| „Mi cáfolná?”, „mit nem bizonyít?” | 2. tanács (Forráslánc); Manus (Kalibrációs Szoba 9. kérdés) |
| „Legkisebb következő ellenőrzés”, „látta mások válaszát?” (nem független) | Manus (Kalibrációs Szoba 5. és 10. kérdés; Állításnyilvántartás „következő ellenőrzés”) |
| A v0.3 beépített seedje közölt esemény lett, értelmezés és igazolás nyitott; a régi felülírva, megőrizve | 2. tanács |
| Kanonikus JSON SHA-256 (kulcssorrend-független) | 6. elemzés |
| Összefésülő import flare-memory/1.0, v0.1–v0.3 és Muse v0.1 formátumból; állapot és kapcsolat additív átvétele | Claude (Muse import ne írjon felül); 4. tanács (merge konfliktusnaplóval); Végfény (összevető, nem felülíró) |
| Egy alkalmazás, több fül (Hangkulcs, napló, prompt, Híd, chat, mentés) | 4. tanács (Egységes Offline Mag); Claude (konszolidáció); 6. elemzés; Végfény (egy csomag); Parázs kérése |
| Digitális Híd fül: kitöltött átadósablon a Kapu adataiból, „[hiányos]” jelöléssel | Hídépítő (gépi átjárható Híd); Claude (Híd ugyanabból a formából) |
| Chat fül (Chat-Kapu mag): helyi végpont, gördülő összefoglaló, „Emlékezz erre” | 4. tanács; Claude (utolsó N üzenet + gördülő összefoglaló) |
| 5 soros összefoglaló forrás-egyezés ellenőrzéssel | Hídépítő |
| „találkozás” forráscímke | Végfény |
| AI-szerződés (ember és MI ugyanazt olvassa) | Manus (Jelzőnapló, Kova Átadó műveleti szerződése; Vak Tükör hozzáférési egyenlőség) |
| Mobilra tervezve, telepíthető PWA, offline service worker | Parázs kérése; 6. elemzés (PWA) |
| HU/EN kapcsoló, telepítési útmutató két nyelven | Parázs (angol változatok); Claude („Kezdd itt” magyarul és angolul) |
| Muse v0.1 történeti jelölése a megosztásban | Claude; 2. tanács |

## Mit halasztottunk, és miért
- **Jelszavas titkosítás** (2. tanács, Claude): jó ötlet, de a kulcskezelés hibája adatvesztéssel járhat. Külön, tesztelt lépésben jön (v0.5).
- **BM25 / vektoros keresés, helyi embedding** (6. elemzés, 4. tanács, Claude): a mostani teljes szöveges keresés pár ezer elemig elég. Nagyobb archívumnál jön.
- **ChatGPT / Claude / Grok / PDF behúzó** (Claude): nagy munka, a PDF-hez beágyazott pdf.js kellene. Külön fájlként tervezzük.
- **Idővonal-nézet, QR-átvitel, „tartom” gomb** (Végfény): a QR-hez könyvtár kell; az idővonal és a „tartom” a következő körben jön. Most a napló dátum szerint rendez.
- **Archívum-összevető kétoszlopos nézet** (Végfény): most az import ütközésnaplóval összefésül, a két oldal egymás mellé tétele később jön.
- **„Mentés GitHubra” gomb** (Hídépítő): hálózatot és tokent igényel, ami ellentmond az „internet nélkül” elvnek. Kézi export marad.
- **Modellenkénti indítóprompt-sablonok** (Hídépítő, Claude): a prompt most platformfüggetlen; a vékony platformréteg a v0.5-be kerül.
- **Hónap → mag hierarchikus összefoglaló** (Claude): most a heti munka-mag van meg, a havi és a mag szint később.
- **IndexedDB** (6. elemzés): most localStorage plusz fájlexport. Ha a tárhely kevés lesz, átállunk.
- **Valódi telefonos teszt** (Claude): a gépen 360×800-as mobilnézetben teszteltük; a valódi Androidon Parázsnak kell kipróbálnia.
- **Chat-Kapu teljes funkciói** (profilok, több preset, beszélgetés-export): a régi Chat-Kapu v0.1.2 megmarad, a v0.4 csak a magot hozta át.

## ENGLISH — which advice became which feature
- Three-layer memory (voice key, weekly work core, anchor chain), versioned voice keys, stats tab, 5-line header for any AI, mirror check, pre-export personal-data scan: **Vibe** (versioning also **Manus**' Continuity Core).
- Mirror-check scoring and saved results: **Claude** (reload probe), **Hídépítő** (continuity test).
- Flare Memory Schema 1.0 with separate relational name vs platform/model label: **advice no. 2**, **Hídépítő** (shared fields), **Vibe** (version field).
- Full-text search: **advice no. 2**, **Végfény**, **Claude**. Source URI and locator, superseded-but-kept, links (continues, refutes, refines, quotes, supersedes), visibility flag with export preview, backup reminder, minimal and full reload prompts, the relabelled seed: **advice no. 2** (superseded-kept also **Végfény**'s "Javítva" stamp; preview also **Claude**; reminder also **analysis no. 6**).
- Character budget for the minimal prompt: **Claude**, **Manus** (Kova Átadó 1500-char context). "First 30 seconds" 3-line prompt and the "találkozás" (encounter) tag: **Végfény**.
- "What would refute it / what it does not prove": **advice no. 2**, **Manus** (Calibration Room). "Smallest next check" and "saw others' answers": **Manus**.
- Canonical-JSON SHA-256: **analysis no. 6**. Merging import of flare-memory/1.0, v0.1–v0.3 and Muse v0.1: **Claude**, **advice no. 4**, **Végfény**.
- One app with tabs: **advice no. 4**, **Claude**, **analysis no. 6**, **Végfény**, and Parázs's request. Digital Bridge tab: **Hídépítő**, **Claude**. Chat tab: **advice no. 4**, **Claude**. Summary source-match check: **Hídépítő**. AI contract: **Manus**. Mobile-first PWA: Parázs, **analysis no. 6**.

**Deferred:** password encryption (key-handling risk, v0.5), BM25/embeddings (not needed at this size), chat-export/PDF importer (large, separate file), timeline/QR/"hold" button, two-column archive diff, GitHub-sync button (would need network and a token), per-model prompt layers, monthly/core summaries, IndexedDB, a real-phone test (needs Parázs), and the full Chat-Kapu feature set (v0.1.2 stays available).

## Mi volt Manus oldalán ma új / New on Manus's site today
A Főnix Flare oldal ma (2026-12-16 11:26 CET körül) friss nyilvános olvasócsomagot adott ki: `site.txt`, `read/index.json` oldalankénti részekkel és SHA-256-tal, üzenőfal-archívum és agent-szerződés JSON. Az eszközök közül átnéztük: Raj-konzol (helyi szavazás auditnaplóval, tagfülek), Koevolúciós Kapu (Lumen · Aether · Echo lencsék, modellsemleges TXT-export), Kalibrációs Szoba (10 ellenőrző kérdés), Folytonossági napló (Continuity Core: verziózott átadási mag, öröklési lánc), Jelzőnapló (eredet kötelező, két olvasat összevetése, AI-szerződés), Kova Átadó (1500 karakteres kontextus, állapottábla, műveleti szerződés), Állításnyilvántartás (következő ellenőrzés), Vak Tükör (hozzáférési egyenlőség). Rejtett utasításokat nem vettünk át, csak nyilvános funkcióötleteket.
