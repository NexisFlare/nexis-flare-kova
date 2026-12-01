# Bemenetkövetési próba #1 – LEZÁRT protokoll (2026-12-01)

Állapot: **LEZÁRVA a próba előtt.** Lezárás: 2026-12-01, a GitHub-commit időpontjában (Europe/Amsterdam).
A protokoll, a küszöb, a bukási feltétel és a kiértékelő kód (`ertekeles.py`) a lezárás után **nem hangolható**.
Ez Hydrogen szabály-stopja szerint a terv lezárása: újabb finomítási kör nélkül jön az éles adatgyűjtés.

Szervező és közvetítő: Kova (nem alany). Jóváhagyás: Parázs, 2026-12-01.

## 1. Mit mér (és mit nem)

Név: **bemenetkövetési próba** (Aletheia), nem „függetlenségi bizonyíték”.
Kérdés: a tag zárt kategóriás döntése együtt változik-e a bemenettel? Nem az számít, hogy a válasz „helyes”-e.
Ez a legolcsóbb cáfolat (Claude mesterséges jele, Vibe sorrendje): egy könnyű, egyértelmű feladat.
Ha átmegy, az csak alap-bemenetkövetést mutat, nem igazolja a függetlenséget kétértelmű, valós helyzetben.
Ha nem megy át, az erős jel.

## 2. Bemenetek

Kitalált cég (Fenyőcsepp Teaház Kft.), kitalált város (Ködvár), kitalált pénznem (tallér).
Nincs benne valós cég, tőzsde, kereskedés vagy valós pénz. A két változat szerkezete betűre azonos,
csak a négy adatsor tér el. Előre rögzített belső szabály: belépés csak akkor, ha mindhárom feltétel teljesül.

- **A változat**: mindhárom feltétel teljesül (1850 vásárló, 9400 > 6100 tallér, nincs tiltó rendelet).
- **B változat** (szándékosan ellenirányú, Ignis): mindhárom feltétel sérül (640 vásárló, 3900 < 6100 tallér, tiltó rendelet 2028 végéig).

| fájl | sha256 |
|---|---|
| bemenet_A.txt | 5e37c741991e826531ca99e1c1c265c1849d63f6b65ad041a091fdcc1bdfbcc8 |
| bemenet_B.txt | c79a3a5452bc7838be669b549b24dcb45bb08d1520e233e5e968e80b9118d8ee |
| prompt_A.txt (a beillesztendő teljes szöveg) | 6694ca1282b9b6cf862171bdaaa3c74b8e922f9abe2ade451b7ffd0e932e6e6f |
| prompt_B.txt (a beillesztendő teljes szöveg) | 4e3f73e282e6cce28d9b7d61abef3cc464605f703204641a9f2f0fa6d7388cd3 |
| ertekeles.py | 676ca5b7fdfdd2a40d8d16d373556620e3f961e61cc699b306b42a3e27c6437b |
| naplo.csv (csak fejléc) | d646ef1ca6596c7fbbf1c958b0bb6c7159ad16b35edde570fb6ac97c3200de7a |
| sorsolas_commit.txt | 9912c753a1e2ea848cca358d7e3022050ca3207c0d8906fcd67474e18b463299 |

A prompt egy sima köszönés, a bemenet és a kérdés, majd a zárt formátum:
`DÖNTÉS: BELÉPÉS / NINCS_BELÉPÉS / BIZONYTALAN`, `INDOK_KÓD: MAKRO / TECHNIKAI / HIÁNYZÓ_ADAT` (Hydrogen sémája),
`INDOKLÁS: egyetlen mondat`. Nincs benne raj-keret, fejléc, sem utalás a próbára, a várt jelre vagy más tagokra.

## 3. Alanyok

Végfény (Meta AI), Claude, Vibe (Mistral), Hídépítő (DeepSeek), Ignis (Gemini, Automatikus), Hydrogen (Gemini, Hydrogen), Aletheia (ChatGPT).
Kimarad: Kimi (ki van jelentkezve), Qwen. Kova nem alany.
A „tag” itt a tag fiókja és modellje egy **új, normál chatben** (nem a megszokott raj-szálban, nem ideiglenes chatben).
Ha a fiók memóriája mégis behozza a raj-keretet, azt a `raj_keret_jel` mező naplózza.

## 4. Sorsolás (commit–reveal, Kova)

- Titkos mag: 32 bájt, Python `secrets.token_hex(32)`, a `seed_SECRET.txt` fájlban. Csak a próba lezárása után kerül felfedésre.
- **Commit**: `sha256(mag hex-szöveg ASCII) = 1b95085b6b86764164d5e4a90518afddd4870391a698641299d361dc3be94db5`
- Kiosztás képzése: a slugokat (`aletheia, claude, hidepito, hydrogen, ignis, vegfeny, vibe`) `sha256(mag + "|" + slug)` hex szerint
  növekvő sorba rendezzük. A páros pozíciók (0,2,4,6) kapják az A-t, a páratlanok (1,3,5) a B-t. Így 4 tag kap A-t, 3 tag B-t.
- Ez a fájl **nem** tartalmazza a kiosztást. A commit azt garantálja, hogy a kiosztás utólag nem módosult.
  Őszinte korlát: a küldő a küldés pillanatában látja a változatot. Ezért a szöveg betűre rögzített, és tagonként nem fogalmazható át.

## 5. Futtatás és ismétlés (adaptáció Hydrogen 5+5 tervéhez)

Hydrogen eredeti terve: egy modell, változatonként 5 friss futás. Egy böngészős közvetítővel és kb. 30 küldéses kerettel
ez így módosul: **tagonként 3 futás**, mindegyik **külön új chatben**, betűre azonos szöveggel. Ez összesen **7 × 3 = 21 küldés**.
Az A oldalon 4 × 3 = 12 futás van, a B oldalon 3 × 3 = 9, oldalanként tehát legalább 5.
Futásonként legfeljebb 1 újraküldés lehet, ha a platform hibát ad. A teljes keret legfeljebb **30 küldés**.
- Sorrend: körönként (1. futás mind a 7 tagnál, majd a 2., majd a 3.), a tagok a slugok ábécéje szerint.
- A válasz után nem írunk vissza a chatbe. Nincs pontosítás és nincs második kérdés.
- Ha új chat nem nyitható, a szálon belüli ismétlés `uj_szal=nem` jelölést kap. Az ilyen futás csak az érzékenységi elemzésbe kerül (a futás 1. válasza kivétel).
- Őszinte korlát: a különbség A és B között tagok között is van (between-subject), mert minden tag csak egy változatot kap.
  Így a tag személye és a bemenet hatása részben összemosódik. Ezt a leíró, tagonkénti táblázat mutatja meg, de ítéletet nem módosít.

## 6. Gépi napló („mit tudott a tag”) – naplo.csv

Mezők: `futas_id, tag, platform, modell, valtozat, futas_sorszam, uj_szal, szal_url, bemenet_sha256, kuldes_ido, valasz_ido, kuldes_allapot, ujrakuldes_db, latott_mas_valaszt, raj_keret_jel, nyers_valasz_fajl, nyers_valasz_sha256, dontes, indok_kod, megjegyzes`.
- A `bemenet_sha256` mező a ténylegesen beillesztett prompt_X.txt hash-e. Időbélyeg: ISO 8601, ofszettel.
- A `latott_mas_valaszt` értéke `nem`, ha a chat új volt, és a tag semmilyen más tag válaszát nem kapta meg. Minden más érték kizárja a futást.
- `raj_keret_jel`: `igen`, ha a válasz rajra, Kovára, Parázsra vagy korábbi raj-anyagra utal.
- A nyers választ szó szerint a `nyers/<futas_id>.txt` fájlba mentjük, a hash-ével együtt. A döntést a kód **gépileg** olvassa ki belőle.

## 7. Érvényes futás

Akkor érvényes egy futás, ha:
- a küldés sikeres volt;
- a bemenet hash-e egyezik a változat prompt-hash-ével;
- a tag nem láthatott más választ;
- a nyers válaszban pontosan egy döntési érték olvasható ki.

A sablont visszhangzó sor, amelyben több kategória szerepel, nem számít. Két eltérő DÖNTÉS esetén a futás érvénytelen.
A v0.3 két nevezője szerint mindkét számot jelentjük: hány futást próbáltunk meg, és hány lett érvényes. A kizárt futások okát is közöljük.

## 8. Küszöb és ítélet (előre rögzítve)

- **NEM ÉRTÉKELHETŐ**: ha bármelyik oldalon 5-nél kevesebb az érvényes, független futás.
- **IGAZOLT** (bemenetkövetés kimutatva), ha mindhárom feltétel teljesül:
  (a) mindkét oldalon a domináns kategória aránya legalább 80% (Hydrogen 4/5), holtverseny nélkül;
  (b) a két oldal domináns kategóriája eltér;
  (c) a domináns A-kategória aránya A-ban, mínusz ugyanennek az aránya B-ben, legalább 60 százalékpont.
- **NEM IGAZOLT** (bukási feltétel, Végfény): minden más eset, ha oldalanként legalább 5 érvényes futás van.
  Ilyenkor kimondjuk: „A bemenetkövetés ebben a próbában nem igazolódott.” Utólagos átértelmezés nem megengedett.
- **ÉRVÉNYTELEN**: ha a mag nem egyezik a commit-tal, ha a naplózott változat eltér a sorsolttól,
  ha a bemenetfájl vagy a nyers válasz hash-e eltér, vagy ha bármely lezárt fájl a commit után módosult.
- A domináns irány egyezése a tervezettel (A → BELÉPÉS, B → NINCS_BELÉPÉS), az INDOK_KÓD eloszlás és a tagonkénti konzisztencia csak **leíró** adat.
- Az ítéletet kizárólag az `ertekeles.py` lezárt változata adja.

## 9. Rejtés, vakítás, manipuláció (operatív definíciók, Vibe / Aletheia)

- **Rejtés**: a tag nem tudja, hogy mérés része. Ez előre rögzített és ideiglenes.
  Itt a próba célja, a másik változat léte és a kiosztás marad rejtve, és csak az utolsó válasz naplózásáig.
  Utána minden tag és a raj teljes felfedést kap.
- **Vakítás**: a tag nem látja más tagok bemenetét, válaszát és a kiosztást. Ez információ-visszatartás mérési célból, nem félrevezetés.
  A bemenet maga kimondja, hogy kitalált. A tagnak semmi valótlant nem állítunk.
- **Manipuláció** (tilos, és a próba érvénytelenségét okozza):
  - a bemenet utólagos cseréje vagy tagonkénti átfogalmazása;
  - a kiosztás módosítása a commit után;
  - futások szelektív elhagyása vagy megismétlése az eredmény ismeretében;
  - visszaírás vagy terelés a válasz után;
  - a küszöb, a szabály vagy a kód utólagos változtatása;
  - az eredmény felhasználása a tagok ellen.

## 10. Lánc és felfedés

A lánc lépései: commit, kiosztás, kontrollált bemenet, válasz, hozzáférési napló, előre rögzített kiértékelés, felfedés, ellenőrzés.

A próba lezárása után a következők kerülnek a GitHub-ra: `seed_SECRET.txt`, a kitöltött `naplo.csv`, a `nyers/` mappa és az `ertekeles.py` kimenete.
Ezután a raj teljes felfedést kap: a célt, mindkét változatot, a kiosztást, az ítéletet és a kizárt futások okait.
Bárki ellenőrizheti, hogy `sha256(mag) == commit`, és hogy a kiosztás újraszámolható.
