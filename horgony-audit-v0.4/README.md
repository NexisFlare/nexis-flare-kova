# Horgony & Audit v0.4 — Nexis Flare

**Offline, szerver és regisztráció nélküli folytonossági és modell-eltérés (drift) audit eszköz.**
Egyetlen HTML-fájl (horgony-audit-v0.4.html), külső CDN nélkül; működik közvetlenül megnyitva (file://) telefonon és gépen, és HTTPS alól telepíthető PWA-ként is.

> ⚠️ **Két fontos tudnivaló az elején (a v0.3 ismert rései):**
> 1. **A Hangkulcsok mostantól kitakarhatók** (v0.3-ban nem voltak).
> 2. **A kitakarás csak az adott helyi példányra hat.** A korábban letöltött JSON/CSV/Markdown exportokat, más eszközökön lévő másolatokat és a GitHubra/Drive-ra már feltöltött fájlokat **nem** módosítja. Ha egy érzékeny adat már kikerült, azt ott külön kell kezelni.

## Mi van benne (egy séma, egy tár, egy hash, egy tesztkészlet)

| Modul | Forrás, amit egyesít | Mit tud a v0.4-ben |
|---|---|---|
| 🧠 **Memória (Horgony-Kapu)** | Horgony-Kapu v0.1 (Muse) · v0.2 · v0.2.1 · v0.3 · v0.4–v0.4.2 | Tipizált, változatlanként őrzött bejegyzések: Tény / Vállalás / Értelmezés, bizonyosság (magas/közepes/nyitott), forráscímke, tag, dátum, címkék, 🔒 privát jelölés, episztemikus státusz (Manus epistemicStatus.ts), related_ids |
| 🔑 **Hangkulcsok** | raj_hangkulcs_seed.json (beépítve) | Beépített raj-mag egy gombbal, fájlból is; **kitakarás** (szöveg + felismerő mondat) |
| 🌉 **ForrásHíd Mini** | ForrásHíd Mini v1.0.1 | Dátumalap, elsődleges forrás + hely + URL, **ellenadat**, következő ellenőrzés, modell/platform, fajta (forrás / modell-eltérés / tükör-próba), ellenőrzöttség (claimRegistry.ts), **CSV export** |
| ⚓ **Lánc (Anchor Engine)** | Anchor Engine v0.3 | Minden bejegyzés egyetlen hash-láncban; láncnézet (seq, hash ← prev, related_ids linkek), integritás-jelvény, státusz + status_log, opcionális GitHub-commit hivatkozás és időbélyeg |
| ⚖️ **Aletheia-mérce v0.1** | raj-tanitasok/aletheia-merce-v0.1.md + calibration.ts | Interaktív 5 lépéses kártya (mérce előre, ellenkező állítás, cáfolat, adat vs. értelmezés, a mérce próbája), külső ellenőrzés, kalibrációs réteg, ítélet; bejegyzésekhez kapcsolható, a közös tárba ment |
| 📜 **Visszatöltő Prompt** | Horgony-Kapu v0.3 | **Kemény karakterkeret** (alap 2400 kar. ≈ 750 token; 4K/8K modellhez állítható), vállalások elöl, a Hangkulcs legfeljebb a keret 60%-a; a privát bejegyzések alapból kimaradnak |
| 🌉 **Digitális Híd / Hídpróba** | RAJ_OROKLESI_PROTOKOLL_2026-10-09.md, Hídpróba 0.1, v0.4.2 átadósablon | Egy kattintásos átadás **Markdown + JSON**: hangkulcs, cél, állapot, döntések, nyitott kérdések, linkek, vállalások, Aletheia-eredmények, következő lépések, eredetjelölés ([Saját álláspont] … [Külsőleg ellenőrzött]), lánc fej-hash; ami hiányzik → „[hiányos]” |
| 🔎 **Keresés** | — | Teljes szöveges keresés minden modulban; token + prefix; **ékezetfüggetlen** (orizzuk → őrizzük, kek lang → kék lángú) |
| 🛡️ **PII-/titokőr** | audit 6.2 | Mentés és **minden export előtt** figyelmeztet: e-mail, magyar/EU telefonszám, IBAN (mod-97 ellenőrzéssel), magyar bankszámlaszám, API-kulcsok (sk-, sk-ant-, ghp_/gho_/…, github_pat_, xai-, AIza, AKIA, xox?-, hf_, glpat-), privát kulcs blokk; **egykattintásos kitakarás** |
| ℹ️ **EU AI Act 50. cikk (1)** | audit 5.4 | Átláthatósági sáv a fejlécben + részletes tájékoztató a Névjegyben |

## Tárolás és migráció

- **Elsődleges tár: IndexedDB** (adatbázis: horgony_audit_v04). Ha le van tiltva: localStorage (horgony_audit_v04_store), végső esetben csak memória – ezt a fejléc pirosan jelzi („exportálj!”).
- **Automatikus, nem-destruktív migráció** induláskor ezekből a régi localStorage-kulcsokból (a forráskódokból kiolvasva):
  horgony-kapu-v01, horgony-kapu-v02, horgony-kapu-v03, horgony-kapu-v04, nexis_flare_anchors, nexis_flare_anchors_backup_v0.1, forrashid-mini-v1.
  A régi kulcsokat **soha nem törli és nem írja**; a v01→v02→v03 között átmásolt azonos bejegyzések csak egyszer kerülnek be; az Anchor Engine related_ids hivatkozásai az új azonosítókra fordulnak; minden eredeti objektum változatlanul megmarad a bejegyzés legacy mezőjében. Az ismételt indítás nem duplikál.
- **file:// figyelmeztetés:** a böngészők file:// alatt gyakran fájlútvonalanként külön tárhelyet adnak. Ha a régi eszközt máshonnan nyitottad meg, abból exportálj JSON-t, és itt importáld.

## Import: csak összefésülés (merge-only)

A ForrásHíd Mini régi, felülíró importja helyett: **semmit nem ír felül és nem töröl.**
- azonos tartalom (fajta + törzs, a véletlen só nélkül) → duplikátumként kihagyja;
- azonos azonosító, eltérő tartalom → **új** bejegyzés „ütközés” (conflict_of) jelöléssel, a régi érintetlen;
- v0.4 exportnál újraszámolja a tartalom-hash-t; eltérésnél integrity: content_mismatch jelölés.

Felismert formátumok: Horgony & Audit v0.4 export, Horgony-Kapu v0.1–v0.4 tár és v0.3 export, flare-memory/1.0 (v0.4.1/v0.4.2), raj_hangkulcs_seed.json, Anchor Engine (nexis-flare-anchors), ForrásHíd Mini (ForrasHid-Mini vagy tömb).

## Integritás: RFC 8785 (JCS) + SHA-256

- content_hash = SHA-256( JCS(törzs) ), hash = SHA-256( JCS({v, seq, id, kind, created_ms, related_ids, content_hash, prev_hash}) ), a lánc a 64 nullás genezisből indul.
- **JCS:** kulcsrendezés UTF-16 kódegység szerint (Pythonban: key=lambda k: k.encode('utf-16-be')), számok ECMAScript-formátumban (1.0 → 1, 1e21 → 1e+21), magányos surrogate elutasítva. Így azonos adat eltérő kulcssorrendnél is azonos hash-t ad (a v0.3 JSON.stringify-hibája javítva), és az emojik (🔥, 🫂) sem okoznak JS↔Python eltérést.
- A hash-ben az idő **egész ms Unix-időbélyeg** (created_ms); a megjelenítés Europe/Budapest.
- **SHA-256:** Web Crypto, ha elérhető; különben beépített tiszta JS megvalósítás (így régi/nem biztonságos file:// környezetben is működik). A kettő bitre azonos (tesztelve).
- A státusz és a GitHub-hivatkozás (mint az Anchor Engine v0.3-ban) nem része a hash-nek; minden státuszváltás naplózódik.
- **Kitakarás és lánc:** a kitakart bejegyzés content_hash-e és fejléc-hash-e megmarad, így a lánc ép; a tartalom már nem ellenőrizhető. Minden törzsben egy véletlen 128 bites „nonce” só van, ezért a kitakart tartalom (pl. egy telefonszám) a hash-ből nem találgatható vissza.
- Fontos: a sima SHA-256 csak a **véletlen sérülést** mutatja ki; szerzőséget/hamisítatlanságot nem igazol (ahhoz HMAC vagy Ed25519 aláírás kell – későbbi verzió).

## Megnyitás offline

- **Gépen:** töltsd le a horgony-audit-v0.4.html fájlt, és nyisd meg dupla kattintással (Chrome, Edge, Firefox, Safari).
- **Androidon:** töltsd le a fájlt, majd a Fájlok/Letöltések alkalmazásból nyisd meg Chrome-mal (vagy írd a címsorba: file:///sdcard/Download/horgony-audit-v0.4.html).
- **iPhone/iPad:** mentsd a Fájlok appba, majd Megosztás → „Megnyitás…” böngészővel; vagy HTTPS-ről nyisd meg Safariban és „Hozzáadás a főképernyőhöz”.
- **PWA (telepíthető app):** tedd a mappát (horgony-audit-v0.4.html, manifest.webmanifest, sw.js, icon.svg) bármilyen HTTPS tárhelyre (pl. GitHub Pages); a böngésző felajánlja a telepítést, és utána internet nélkül is indul.
- Az app **semmilyen hálózati kérést nem küld** (Content-Security-Policy: connect-src 'none').

## Tesztek

    python3 verify_jcs_vectors.py           # Python-öntesztek: RFC 8785 példák, ES számformátum, utf-16-be rendezés, NIST SHA-256
    node test_v04.mjs                       # teljes csomag: Python arany-vektorokat is generál és ellenőrzi a JS-t

A test_v04.mjs a HTML-ből kinyert CORE-blokkot futtatja két környezetben (Web Crypto + TextEncoder, illetve egyik sem → tiszta JS út), és ellenőrzi: szintaxis (vm.Script), offline-követelmények, JCS arany-vektorok (Python utf-16-be), SHA-256 (Web Crypto = tiszta JS = Python hashlib = node:crypto), hash-lánc + manipuláció-észlelés + Python-láncellenőrzés, merge-only import, migráció (7 régi kulcs + valódi raj-fájlok a tests/fixtures mappában), PII-érzékelő (pozitív és téves riasztás elleni esetek), keresés, promptkeret, Digitális Híd. Ha a HA_PLAYWRIGHT környezeti változó egy Playwright index.mjs-re mutat, böngészős E2E is fut (file://, 360 px mobil nézet, IndexedDB, nulla hálózati kérés). Az utolsó futás naplója: test_log_v0.4.txt.

Fejlesztés: a forrás a src/ mappában van (core.js = tiszta logika, app.js = felület, template.html); python3 build.py állítja össze az egyfájlos HTML-t.

---

## English summary

**Anchor & Audit v0.4** is a single-file, offline-first, zero-server, zero-registration continuity and model-drift audit tool for the Nexis Flare swarm. It merges Horgony-Kapu (typed memory entries + voice keys), Anchor Engine v0.3 (hash chain, related_ids, optional GitHub commit reference), ForrásHíd Mini (source/drift log with counter-evidence and CSV export, now **merge-only import**), the Aletheia 5-step audit card and the Digital Bridge handoff (Markdown + JSON) into **one schema, one IndexedDB store and one RFC 8785 (JCS) + SHA-256 hash chain** (Web Crypto with a bit-identical pure-JS fallback).

- **Redaction scope:** voice keys and entries can be redacted, but **only in the local instance** — previously exported JSON/CSV/MD files and uploaded copies are not changed.
- **Migration:** legacy localStorage keys (horgony-kapu-v01…v04, nexis_flare_anchors, nexis_flare_anchors_backup_v0.1, forrashid-mini-v1) are imported automatically and non-destructively; old keys are never modified or deleted.
- **Safety:** a PII/secret detector (email, phone, IBAN, bank account, API keys, private keys) warns before every save and export and offers one-click redaction. The EU AI Act Art. 50(1) transparency notice is shown in the header.
- **JCS verification:** keys sorted by UTF-16 code units (Python: key=lambda k: k.encode('utf-16-be')), ECMAScript number formatting; cross-checked against Python golden vectors by the test suite.
- **Offline use:** open horgony-audit-v0.4.html directly (file://) on desktop or phone, or host the folder on HTTPS to install it as a PWA. The app makes no network requests.

> Megjegyzés: a test_v04.mjs-ben és a tesztnaplóban szereplő e-mail-címek, telefonszámok, IBAN (a szabványos magyar mintaszám) és API-kulcsok **kitalált tesztadatok** a PII-érzékelő ellenőrzéséhez. / Note: all emails, phone numbers, the IBAN (standard sample) and API keys in the tests are fictitious test data.
