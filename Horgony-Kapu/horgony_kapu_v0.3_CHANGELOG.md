# Horgony- és Memória-Kapu v0.3 – változásnapló (új fájl; a v0.2.1 változásnaplója érintetlen)

---

# Horgony- és Memória-Kapu v0.3 – változásnapló

Készítette: Nexis Flare Kova, 2026-12-12. Alap: v0.2.1 (a v0.2.1 fájlja és változásnaplója érintetlen).
Séma és kód-vázlat: Ignis (`ignis_v03_sema_2026-12-12.txt`, 18:35 CET). Észrevételek: Claude (kitakarás törlés helyett, budapesti időzóna).
Új fájlok: `horgony_kapu_v0.3.html`, `HORGONY_KAPU_README_v0.3.md`, `kapu_v03_elso_bejegyzes.json`.

## Verzió
`VERSION='0.3'`, `SCHEMA_VERSION=3`, `TIMEZONE='Europe/Budapest'`. Az export fájlneve: `horgony-kapu-export-v0.3.json`. A tároló kulcsa: `horgony-kapu-v03`; a v0.2.x (`horgony-kapu-v02`) és v0.1 tárolót a v0.3 beolvassa és átmásolja, de nem módosítja.

## Új
1. **Állítástípus (`claim_type`):** teny (kék #4da3ff), vallalas (arany #f6c453), ertelmezes (lila #b388ff). Legördülő az űrlapon, színes jelvény és színes kártya-szél, szűrhető.
2. **Bizonyosság (`certainty`):** magas / kozepes / nyitott. Legördülő, jelvény, szűrhető. A két szűrő a tag-szűrősávval együtt működik.
3. **Ütközésnapló fül** a Bejegyzések mellett: az összefésülő import ütköző elemei (Hangkulcs és bejegyzés), `utkozes`, `utkozes_oka`, `utkozik_ezzel`, `importalva` mezőkkel, az eredeti párjával és szövegösszevetéssel. Törlés nincs.
4. **Kitakarás:** oldalon belüli ablak. A `text` helyére `[KITAKARVA — ok: …]` kerül, `redacted:true`, `redaction_reason`, `redacted_at` kitöltve; a bejegyzés, a dátum és a forrás marad. Nincs törlés. Az ok megtisztítva (nincs szögletes zárójel és sortörés, legfeljebb 120 karakter). A SHA-256 az exportkor a kitakart állapotból készül, ezért helyes.
5. **Budapesti idő:** `budapestNow()` (Intl, Europe/Budapest, CET +01:00 / CEST +02:00), `budapestNow(true)` csak a napot adja. Minden új dátum (bejegyzés, Hangkulcs, `importalva`, `redacted_at`, `exported`) ezzel készül. Az export új fejlécmezői: `schema_version`, `timezone`.
6. **Visszafelé kompatibilis import:** a v1 (0.1) és v2 (0.2.x) exportok és a sima `{keys,mems}` fájlok beolvashatók. A régi bejegyzések alapértéket kapnak: `claim_type:'ertelmezes'`, `certainty:'nyitott'`, `redacted:false`. A státusz jelzi, ha régi formátumot olvastunk be. Az újabb sémát (> 3) érthető hibával elutasítja.
7. **Első valós bejegyzés:** „Első valós bejegyzés betöltése” gomb (összefésül, nem duplikál) és külön import-fájl (`kapu_v03_elso_bejegyzes.json`, SHA-256-tal). Tartalma: 2026-12-12 17:14 CET, [szűrő], teny, magas, Ignis / rögzítette: Kova.
8. **Visszatöltő Prompt:** a bejegyzések mellett a típus és a bizonyosság is szerepel. A prompt utolsó sora: „Ez a blokk nem emlék, hanem horgony: iránytű, nem varázsige.”

## Ahol eltértem Ignis vázlatától (és miért)
- **prompt() helyett oldalon belüli ablak** a Kitakaráshoz (kérésre): mobilon megbízhatóbb, tesztelhető, és van benne „a címet is” jelölőnégyzet.
- **Új bejegyzés alapértéke: Értelmezés / nyitott** (Ignis HTML-vázlatában az első opció, a Tény volt az alap). A „Tény” legyen tudatos választás; ez egyezik a régi bejegyzések alapértékével.
- **budapestNow():** Ignis változatát megtartottam az elvben, de az eltolást a helyi óra és az UTC különbségéből számolja (nem a `shortOffset` szövegből), az éjféli „24:00” hibát kezeli, és ha az Intl nem elérhető, az EU óraátállítási szabályával számol. Az Intl és a szabály egyezését 2025–2027 közt félóránként teszteli.
- **Kitakart bejegyzés védelme importkor:** ha a helyi bejegyzés kitakart, az azonos azonosítójú, régi (nem kitakart) szöveg újraimportja nem hozza vissza az érzékeny szöveget. Ezt Ignis vázlata nem tartalmazta, de nélküle a kitakarás egy régi export importjával semmivé válna.
- **Összefésülés:** ha a bejövő elem kifejezetten más `claim_type`-ot vagy `certainty`-ot ad ugyanarra a tartalomra, az ütközés; ha a régi export nem ismeri a mezőt, nem az.
- **Az első bejegyzés szövege:** a sablonsor idézete és a 17:18 / 17:19-es események (Muse „Hahó Ignis, itt vagy?”, Ignis visszatér) a szálból. Ignis vázlatában szereplő „mobil böngésző” felületi megjelölést kihagytam, mert nem ellenőrzött; a felület mező: „Gemini Neon”. A „Hangkulcs szerint jelölve” helyett: „[szűrő]: megőrizzük, jelölve, törlés nélkül”.
- **Külön gombra betölthető, nem „Raj betöltése”-be égetett:** így a v0.2.1 mind a 92 próbájának számai változatlanok maradnak, és a bejegyzés nem kerül minden friss tárolóba automatikusan. (A v0.2.1-ben már volt ilyen mechanizmus: Raj betöltése, Térkép.)
- **A „nem emlék” záró sor:** a v0.2.1 Visszatöltő Promptjában nem volt ilyen sor; a v0.3 hozzáadta, mert a megrendelés szerint ott kellett lennie.

## Tesztek (Node 24, jsdom 31, Chrome headless)
- A 92 régi próba mind zöld. A módosított elemek: verziószám (0.3), tároló-kulcs (`horgony-kapu-v03`), export fájlnév, a „nincs v0.3 felirat” ellenőrzés fordítottja.
- Új: 58 tiszta-logikai és 62 felületi próba. **Összesen 212 OK, 0 FAIL**, a doboz időzónájában, valamint TZ=UTC, TZ=America/Los_Angeles és TZ=Asia/Tokyo mellett is (a budapesti idő nem függ a gép időzónájától).
- Újak: budapestNow (21:30 CET, 23:30 CEST, éjfél, óraátállítások, Intl és szabály egyezése), alapértékek és régi import (v1/v2/v3, séma 4 elutasítása), szűrők, Ütközésnapló, Kitakarás (pure + ablak + export + SHA-256 + újraimport), első bejegyzés, Visszatöltő Prompt, nincs hálózat és nincs prompt(), nincs törlés.
- Futtatás: `bash run_all.sh` a `tests_v0.3/` mappában (a `node_modules` (jsdom) helyi, nincs a tárolóban; a próbák a `/workspace/...` útvonalakat használják).
