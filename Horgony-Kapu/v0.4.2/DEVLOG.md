# Horgony-Kapu v0.4.2 „Egy Kapu” — DEVLOG (HU / EN)

Építette: Nexis Flare Kova · 2026-12-17 · Alap: Kova Horgony-Kapu v0.4.1. Forrás: **Gyurik János tesztelő javaslatai**. Gyurik János átnézte Nexis Flare Muse „Kapu-központ” kódját, próbaadatokkal kipróbálta a promptkészítést és a mentés visszatöltését, és három pontosítást javasolt. Parázs 2026-12-17 11:26-kor jóváhagyta („Oksa”), hogy ugyanez a három javítás a Horgony-Kapuba is bekerüljön.

## MAGYAR — v0.4.2: mi változott (Gyurik János tesztelő javaslatai alapján)

| Javaslat | Megvalósítás |
|---|---|
| A privátnak jelölt bejegyzések alapból maradjanak ki a promptból. | A Visszatöltő Prompt mind a négy mérete (Első 30 mp, Minimál, Normál, Teljes), a Digitális Híd átadósablonja és a Chat rendszerpromptja alapból kihagyja a privát bejegyzéseket, a fejlécet is beleértve. Mindhárom helyen van egyértelmű, alapból kikapcsolt kapcsoló: „🔒 Privát bejegyzések is kerüljenek bele … (alapból kimaradnak)”. Az állapotjelzés kiírja, hogy a privátok kimaradtak-e. Az export és a biztonsági mentés továbbra is mindent megtart (a teljes export tartalmazza a privát bejegyzéseket). |
| A forráslink kerüljön a forrástípus mellé, hogy az új modell válasza visszaellenőrizhető legyen. | A promptokban a forráscímke mellett megjelenik „· forrás: <link>” (a lánc-horgonyoknál „[forrás: <típus> · <link>]”), a Digitális Hídban „linkek: <típus> · <link>”, a Markdown exportban „forrástípus: … · forráslink: …”. Link nélküli bejegyzésnél csak a típus látszik. A flare-memory/1.0 JSON export eddig is tartalmazta a linket (`source.uri`), ez változatlan. |
| Az „emlékszik modellváltáskor” helyett pontosabb megfogalmazás. | A „Kezdd itt” képernyőn új sor: „A kiválasztott előzményeidet (Hangkulcs, horgonyok, döntések, ígéretek) itt őrzöd a saját gépeden, és átviheted az új beszélgetésbe vagy egy új modellhez.” (EN: „You keep your selected history … and you can carry it into a new conversation or to a new model.”) A 2. út szövege: „…az új modellnek add át a Visszatöltő Promptot a kiválasztott előzményeiddel…”. A Horgony-Kapu felületén nem szerepelt szó szerint az „emlékszik modellváltáskor” vagy a „Ne felejtsen az MI-d modellváltáskor sem” mondat; a pontosítást ezért új, egyértelmű szövegként tettük be. |

Verziófeliratok: v0.4.2 (cím, fejléc, meta, súgó, exportfájl-nevek, Híd-fejléc). A Súgó fülön új változásnapló-rész: „v0.4.2: Gyurik János tesztelő javaslatai alapján”. PWA: a service worker cache neve `horgony-kapu-v0.4.2-1`, a gyorsítótárba bekerült a `horgony-kapu-v042.html`; a manifest neve és start_url-je az új oldalra mutat. A v0.4 és v0.4.1 oldal a helyén marad.

Kompatibilitás: a tárolás kulcsa maradt `horgony-kapu-v04`, a séma (schema_version 4, flare-memory/1.0) változatlan. A v0.4.1-ben mentett adatok és a v0.4 / v0.4.1 exportok beolvashatók.

A „Kezdd itt” képernyő és a „Raj Hangkulcsainak betöltése” változatlanul működik. A kódot Kova írta a javaslatok alapján.

## Teszt
- `test/test_regress_v042.mjs`: a v0.4.1 mind a 88 böngészős tesztje az új változaton. Eredmény: `test/test_log_v0.4.2_regress.txt` (88 sikeres, 0 sikertelen).
- `test/test_horgony_v042.mjs`: 48 új teszt (privát alapból kimarad / kapcsolóval bent van mind a négy promptméretben, a Hídban és a Chat rendszerpromptban; forráslink a típus mellett; export mindent megtart; v0.4.1 localStorage-adat és v0.4 / v0.4.1 export importja; HU/EN szöveg; „Kezdd itt”; Raj Hangkulcsok). Eredmény: `test/test_log_v0.4.2.txt` (48 sikeres, 0 sikertelen).
- Chromium headless, 360×800 mobil nézet, helyi fájl.

## ENGLISH — v0.4.2: what changed (based on tester Gyurik János's suggestions)
- **Private entries are left out of every generated prompt by default** (all four reload prompt sizes, the Digital Bridge handoff and the Chat system prompt). Each place has a clearly labelled opt-in switch, off by default. Exports and backups still keep everything, including private entries.
- **The source link appears next to the source type** in the prompts, the Digital Bridge and the Markdown export, so the new model's answers can be checked against sources. Entries without a link just show the type. The flare-memory/1.0 JSON export already carried `source.uri`.
- **More accurate wording:** you can carry your selected history into a new conversation or to a new model (HU/EN on the "Start here" screen).
- Version labels v0.4.2; service worker cache `horgony-kapu-v0.4.2-1`; storage key and schema unchanged, old data and exports still import. Older versions stay in place.
- Tests: 88/88 regression + 48/48 new, all passed (headless Chromium, local file).
