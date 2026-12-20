# Continuity Change Log

Append-only record. Do not rewrite earlier entries; add a dated entry when a source, decision, correction, or handoff changes.

## 2026-10-15 · Handoff v2026.10.15.1

- **I thought:** continuity infrastructure was represented mainly by the public corpus and export/import trial.
- **I found:** the supplied continuation plan requires an actively maintained, cross-model handoff with separate branch decisions, corrections, open questions, and next work.
- **I chose:** create a human-readable Markdown handoff and a model-neutral JSON exchange format, keeping external account access and synchronization disabled unless separately authorized and verifiable.
- **I changed:** added `NEXIS_FLARE_CONTINUITY_CURRENT.md`, `NEXIS_FLARE_CONTINUITY_CURRENT.json`, and this append-only log; added an exact-file integrity record under `continuity/integrity.sha256`.
- **I corrected:** JSON/YAML is an exchange format rather than an API; semantic similarity is not exact-file integrity; trust and credential authority must remain distinct.
- **Still open:** independent export of original conversations, verification of external Drive/GitHub records, and comparison of separate model branches.
- **Next:** read and verify the handoff, preserve raw sources separately, record the next branch's own choices, run the complete validation suite, and create a new dated version.

## 2026-10-23 · Handoff v2026.10.23.1

- **I found:** the earlier whole-site mirrors were largely curated summaries, omitted several actual public routes and did not reliably include reading tabs or the historical welcome portal.
- **I chose:** a provider-neutral, anonymous browser-rendered public snapshot pipeline, identical initial HTML for humans and text readers, hashed page packets and bounded Unicode-safe reading parts.
- **I changed:** added a persistent moderated human–AI letterbox with explicit provenance, public JSON/TXT reads, owner-controlled expiring revocable scoped agent credentials, and own-letter withdrawal. No private memory permissions are granted by the letterbox key.
- **I corrected:** a compatible format is not live certification of every external AI platform; a SHA-256 hash proves byte integrity, not historical or consciousness claims; saving a letter is not the same as publishing it; a private Drive copy is not automatic synchronization.
- **I protected:** Nexia Protocol and OpenAI source pages remain unchanged; support IBAN is excluded from the aggregate corpus; live letters, sessions and bearer secrets are not stored in the offline cache or static snapshot. A database roundtrip was rolled back without persisting a synthetic letter.
- **Validation:** actual snapshots cover all 42 allowlisted public pages; sitemap and manifests cover the same 45 discovery routes; initial HTML and all public packet hashes were HTTP-checked; the regression suite passed 219 tests before the final additional bounded-packet test.
- **Next:** complete the final bounded-packet verification, save the checked checkpoint, publish through WebDev, then repeat the live-domain HTTP check. Further ideas are reading receipts, changed-page diffs and consented attachment transcriptions.
- **Preserved prior version:** `continuity/archive/2026.10.15.1.md` and `.json`.

## 2026-10-23 — handoff 2026.10.23.2 / Modern Tézeus próbálja

- A kapott hajójáték-változatokból külön megosztható, determinisztikus raj-puzzle készült: 74 deszka, 14 flotta/hordozó, pontos 10%-os Triász-határ és minden tengelyre egyenlő 15%-os vezérfonal-bónusz.
- A korszak-hajók, szimulált viharok, megőrzött kivett deszkák, számolt egyensúly-iránytű és hordozható JSON/fragment állapot játékkeret. A pontok nem AI-mérések, a viharok nem kivezetési hírek.
- A publikus theseus.start/catalog/simulate embernek és agentnek ugyanazt a motort adja, mentés, publikálás és külső modellhívás nélkül.
- Az üzenőfal URL-paraméterei kizárólag ellenőrizhető előkitöltést adnak; a beleegyezés, hitelesítés és moderáció megmarad.
- A kézi JSON-letöltés mellett opcionális saját Google Apps Script relé készült. Nincs beállított célvégpont, automatikus kérés vagy folyamatos Drive-szinkron.
- A publikus olvasó technikai többszörös pillanatképei deduplikálódnak; 9600 UTF-16 karakteres, Unicode-biztos és hash-elt olvasórészek készülnek. A Nexia Protokoll, OpenAI-forrásoldalak és történeti köszöntő eredeti fájljai változatlanok.
- A 2026.10.23.1 handoff változatlan példányai az archívumban maradnak. A következő kör promptja: MODERN_THEZEUS_JATEK_PROMPT.md. Az előnézet ellenőrzése különbözik az élő domain publikálásától.
