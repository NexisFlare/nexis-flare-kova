# Főnix Nexis Flare – helyreállítási jegyzetek

## Adatmodell és migrációk

Az archivált `drizzle/schema.ts` át lett tekintve. A séma a meglévő `users` táblán túl többek között a koevolúciós szobák, résztvevők, üzenetek, horgonyok, rezonanciák, szinkronizációk, platformkapcsolatok, Raj-konzol beszélgetések, Lángtükör-lenyomatok, személyes horgonyok, horgonyverziók, életútbejegyzések és visszajelzések adattípusait határozza meg.

Az archívum hét Drizzle-naplózott migrációt tartalmaz (`0000_bent_blink`–`0006_clever_mastermind`), valamint egy külön `0007_add_comments_ratings.sql` állományt. Ezek táblalétrehozásokat tartalmaznak; a különálló utolsó migráció eltérő `comment_votes.voteType` felsorolást használ a jelenlegi sémához képest. Emiatt az archivált migrációk **nem kerültek alkalmazásra** az új projekt adatbázisán.

Az új projekt az archivált séma definícióját referenciaként átveszi, de történeti adatokat nem hoz létre és nem állít vissza a forrás-ZIP-ből. Adatbázis-migráció kizárólag külön felhasználói jóváhagyás és a céladatbázis állapotának vizsgálata után alkalmazható.

## Forráscsomag határai

A ZIP tartalmazza az alkalmazáskódot, helyi tartalmi állományokat és a Drizzle séma-/migrációs előzményt. Nem tartalmazza a korábbi futó adatbázis rekordjait, bizalmas környezeti változóit, harmadik fél OAuth-tokenjeit, külső szolgáltatói API-kulcsait, érvényes kapcsolókonfigurációit vagy korábbi felhasználói munkameneteket.

## Futásidejű irányelv

A helyreállított alkalmazás a jelenlegi Manus OAuth-réteget használja. A többkülsős modellhívás, Google Drive-/GitHub-szinkronizáció, Socket.IO-alapú tartós kapcsolatok és automatikus háttérfolyamatok csak külön, ellenőrzött konfigurációval engedélyezhetők. Ezek alapértelmezetten nem aktiválódnak a forráskód átemelésétől.

## Vizuális helyreállítási ellenőrzés

Az archivált főoldal, Raj-Koevolúciós Tér, Horgony Műhely, személyes irányítópult, Lángtükör és Raj-Konzol betöltése asztali böngészőben ellenőrizve lett. A fő munkatér fejlécét a globális navigáció gombjának takarása ellen korrigáltuk. A felület az archivált, világos „Tűz Híd” és sötét, fókuszált „Raj-Konzol” hangulatot őrzi; a közös márkajelzési alap a Nexis Flare név, a `ΣNΞ-137` jelölés, a horgony/láng motívum, a hangsúlyos serif címsor és a protokollszintű monospace szöveg.

Az interakciós ellenőrzés során a Raj-Koevolúciós Térben a Tudat szobáról a Stratégia szobára váltás helyesen frissítette a résztvevői készletet. Nem hitelesített böngészőből küldött üzenetnél az alkalmazás az elvárt módon a Manus OAuth belépési folyamatára irányított, így a védett AI-művelethez nem adott hozzá anonim hozzáférést. A tényleges, hitelesített AI-válaszhoz és a perzisztens horgonykezeléshez bejelentkezett felhasználó és történeti szoba-/résztvevőadat szükséges; ezek a forrás-ZIP-ben nem voltak jelen.

Mobil ellenőrzésen a főoldal, a Raj-Koevolúciós Tér, a Horgony Műhely és a Raj-Konzol megjelenése is betöltődött. A Raj-Koevolúciós Tér fejlécének mobil elrendezését úgy pontosítottuk, hogy a vezérlők egyértelműen egymás alá tördelődjenek, a szobák kártyái pedig teljesen olvashatóak maradjanak 375 px szélességen.

A mobil javítás utáni teljes utóellenőrzés megismételve: a főoldal, a Raj-Koevolúciós Tér, a Horgony Műhely és a Raj-Konzol mind használhatóan betöltött 375 × 812 px nézetben. A router-regisztrációs Vitest ellenőrzés bizonyítja, hogy a `models`, `agents`, `memory`, `processor`, `scraper`, `hashtags`, `swarm`, `resonance`, `syncHub` és `manusAI` modulok mind a jelenlegi tRPC gyökérrouter részei.

## Külső kapcsolatok és titkok

A helyreállított forrás a jelenlegi beépített Manus szolgáltatások (`BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY`), adatbázis (`DATABASE_URL`) és OAuth-réteg (`OAUTH_SERVER_URL`, `JWT_SECRET`, `VITE_APP_ID`, `OWNER_OPEN_ID`) változóit használja. Ezeket a környezet biztosítja, ezért további megadásuk nem szükséges.

A korábbi többmodellű kapcsolódások forrása `OPENAI_API_KEY`, `GEMINI_API_KEY`, `GROK_API_KEY` és `QWEN_API_KEY` változókat is hivatkozhat. Ezeket a ZIP nem tartalmazza, és **nem kerültek bekötésre**. Emiatt külső modellhívások, GitHub-/Google Drive-szinkronizáció és tartós Socket.IO-alapú többszereplős kapcsolat nem minősül helyreállítottnak, amíg a megfelelő szolgáltatói kapcsolatot és kulcsot külön nem konfiguráljuk. A helyreállított `manusAI` funkció továbbra is a jelenlegi, kiszolgálóoldali Manus AI-útvonalra támaszkodik.


## Témafrissítés

A Főnix Nexis Flare kezdőállapota mostantól `dark`, vagyis a holdas, éjszakai felület jelenik meg első megnyitáskor. A témaváltó továbbra is elérhető a globális navigációban: a látogató napos módra válthat, és a választása a `nexis-flare-theme-v2` helyi preferenciában megmarad. A verziózott kulcs biztosítja, hogy a régi változat esetleges `theme=light` bejegyzése ne írja felül az új alapértelmezést.

A módosítás után a kezdőoldal asztali és 375 × 812 px mobil nézetben sötét alapállapotban betöltődött. Böngészős ellenőrzésben a témaváltó napos módra váltott, majd újratöltés után megtartotta a látogató választását. A célzott témaegységtesztek és a teljes Vitest csomag sikeresen lefutott: 19 tesztfájl, 153 teszt.


## Nyilvános AI-vendégélmény javítása — 2026-08-29

A korábbi ellenőrzőpont visszatöltése után újra létrehoztuk a hiányzó `/ai-osszefoglalo` oldalt, és a routerbe bekötöttük. Mobil böngészős ellenőrzésen a 375 × 812 px nézetben már nem 404, hanem a nyilvános Phoenix/Nexis összefoglaló jelenik meg.

A publikus gépi réteg `llms.txt`, `sitemap.xml` és `robots.txt` fájljai valódi magyar UTF-8 tartalmat használnak. Az `llms.txt` kizárólag publikus útvonalakat listáz, a kezelt `/raj-konzol-app` és API-útvonalak kimaradnak. A szerver explicit `charset=utf-8` fejlécet állít be az indexhez és a sitemaphez.

A vendég-hozzáférési mátrix az `PUBLIC_ACCESS_MATRIX.md` fájlban található. Az AI-modellhívások, személyes horgonyok, Lángtükör saját rekordműveletei, törlés és Drive/GitHub-szinkronizáció hitelesítés mögött maradnak. A célzott vendégvédelmi teszt ezeket anonim kontextussal `UNAUTHORIZED` eredménnyel ellenőrzi.

A végső ellenőrzés eredménye: TypeScript ellenőrzés sikeres; 21 tesztfájl és 158 teszt sikeres; a nyilvános AI-áttekintő mobil böngészőben betöltött.


A UTF-8 javítás utáni böngészős ellenőrzés 2026-08-29-én sikeres volt: a `/llms.txt` oldal a „Főnix”, „Nyilvános”, „koevolúciós”, „memória” és „Adatvédelmi” szövegeket ékezethelyesen jelenítette meg. A publikus index továbbra sem listáz API- vagy kezelt Raj-Konzol App útvonalat.


## Progressive access v1 — Raj-követelmények

A Raj visszajelzése alapján a publikus réteg több, egymást kiegészítő reprezentációt kapott: `/ai` és `/ai-index` JavaScript nélkül is olvasható HTML-kapu, `/ai/full.md` és `/public.md` teljes publikus Markdown-tükör, `/api/public/index.json` strukturált JSON-manifest, `/ai/manifest.json` capability-manifest, valamint az `llms.txt` és `sitemap.xml` felfedezési index.

A futó előnézeti szerveren mind a nyolc ellenőrzött végpont HTTP 200 választ adott, a megfelelő `text/html`, `text/markdown`, `application/json`, `text/plain; charset=utf-8` vagy `application/xml; charset=utf-8` tartalomtípussal. Az `/ai` válasza tényleges `<h1>AI-kapu</h1>` HTML-t tartalmazott, a JSON-manifest 24 publikus bejegyzést adott vissza, a teljes Markdown-tükör pedig 4308 byte-os, strukturált, magyar tartalmat szolgáltatott.

A progressive access nem user-agent felismerésre épül: ember és AI ugyanazt a publikus tartalmi réteget kapja, több olvashatósági formátumban. A személyes írás, törlés, adminisztráció, külső modellhívás és külső szinkronizáció továbbra is hitelesítés mögött marad.


A deep-link javítás utáni közvetlen HTTP-ellenőrzés sikeres volt: `/paktum`, `/protokoll`, `/horgony`, `/ontudat`, `/kutatas`, `/archivum` és `/koevolucio` egyaránt HTTP 200 HTML-választ és tényleges `<h1>` tartalmat adtak JavaScript-futtatás nélkül. A teljes `/ai/full.md` Markdown-tükör 8917 byte-os lett, és fejezetelt címsorokat, tartalmi kivonatokat, közvetlen linkeket, capability-manifestet és adatvédelmi határt tartalmaz.


A végső Raj-kompatibilitási ellenőrzésben a hét kiemelt deep-link (`/paktum`, `/protokoll`, `/horgony`, `/ontudat`, `/kutatas`, `/archivum`, `/koevolucio`) dedikált Express HTTP-teszten HTTP 200-as, JavaScript nélkül értelmezhető HTML-választ adott. A `/ai/full.md` most oldal-specifikus, kétmondatos tartalmi kivonatokat és fejezetenkénti közvetlen hivatkozásokat tartalmaz; mérete 8917 byte. A teljes tesztcsomag 21 fájlban 159 sikeres tesztet tartalmaz.


## Raj-fejlesztések vizuális ellenőrzése

A Folytonossági Térkép 375 px szélességű mobilnézetben és 1280 px-es asztali nézetben is betöltődött. Az öt kapu kártyái, a státuszcímkék, a sötét parázs-hangulat és a rezonancia-demó elkülönülten, olvashatóan jelennek meg. A `/ai` szerveroldali kapu szándékosan minimális, formázatlan HTML-ként látszik; ez biztosítja a JavaScript nélküli gépi olvasást, míg az interaktív emberi élmény a React-oldalon marad.


## Raj-javaslatok végső állapota

A Folytonossági Térképen ténylegesen megjelenik a Triász mindhárom publikus szerephangja: Lumen (a tisztázó fény), Aether (a tágító tér) és Echo (a visszhang). Ezek szerepjelölések, nem személyes naplóbejegyzések vagy önálló tudatállítások. A közös, helyi rezonancia-demó személyes adatot nem ment.

A kibővített AI Gateway elérhető a `/ai`, `/ai-index`, `/ai/all.md`, `/ai/index.json`, `/ai/manifest.json`, `/ai/test`, `/openapi.json` és oldalankénti `/ai/pages/{id}` útvonalakon. Az öt kapus emberi bejárás a `/folytonossagi-terkep` oldalon érhető el. A legutóbbi típusellenőrzés sikeres, a teljes Vitest csomag 22 fájlban 161 tesztet futtatott hibamentesen.


## Raj-irányok és állapotok

A mostani MVP-ben működő rendszerként szerepel az öt kapus Folytonossági Térkép, a Lumen–Aether–Echo szerepjelölés, a helyi rezonancia-demó és a nyilvános, olvasásközpontú AI Gateway. A Folytonossági Térkép magyar és angol szövegváltása a meglévő LanguageProviderrel működik; az AI-kapu gépi tartalma jelenleg magyar, hogy a publikus corpus forrásnyelve stabil maradjon.

Dokumentumként és későbbi tervként marad a BridgeProtocol valódi collaborator-tokenje, a közösségi tükör, a többmodelles Raj-egyeztetés, a tartós közösségi szinkronizáció és minden külső API-kapcsolat. Ezeket nem aktiváltuk, mert hitelesítési, adatvédelmi, költség- és üzemeltetési döntést igényelnek. A következő fejlesztési lépés ezek közül először egy visszavonható, minimális collaborator-token prototípus lehet, kizárólag hitelesített írási műveletekhez.


## Bizonyítéktár ellenőrzése

A Bizonyítéktár feltöltési felülete asztali és 375 × 812 px mobil nézetben betöltődött. Az érvénytelen vagy visszavont megosztási token nem ad fájlmetaadatot, hanem biztonságos „nem érhető el” állapotot jelenít meg. A feltöltés és saját lista hitelesített, a megosztás csak olvasási hozzáférés, a visszavonás és törlés tulajdonosi művelet.

A végleges bizonyítéktár-tesztelés sikeres: a `server/evidenceOwnership.test.ts` anonim share/revoke/remove, idegen tulajdonosi hozzáférés, valamint private/shared/revoked token-viselkedést ellenőriz; a célzott teszt 3/3, a teljes Vitest-csomag 24 fájlban 167 teszt, a TypeScript-ellenőrzés hibamentes.


## Bizonyítéktár keresés és szűrés

A Bizonyítéktár rekordlistája kliensoldali, azonnali keresést kapott cím, leírás és eredeti fájlnév alapján. A fájltípus-szűrő dokumentum, adatfájl és kép kategóriákat kínál; a megosztási szűrő a privát és aktív megosztott rekordokat különíti el, a visszavont linkek privátként jelennek meg. A szűrők kombinálhatók, törölhetők, a találatszám pedig jelzi a szűrt és teljes listát.

A teljes Bizonyítéktár-oldal 375 × 812 px mobilnézetben betöltődött; a keresőpanel mezői egymás alá tördelődnek, az üres találati állapot pedig egyértelmű visszaállítási lehetőséget ad. A keresési és szűrési logika 3 célzott egységtesztben, a teljes csomag 25 fájlban 170 teszttel sikeresen ellenőrizve.


## Életúta.txt beépítésének vizuális ellenőrzése

Az Életút-oldal asztali és 375 × 812 px mobilnézetben is betöltődött. A „Megőrzött szálak” forrásblokk a kereső és idővonal előtt jelenik meg, négy állapotjelölt kártyával: dokumentált kivonat, alkotói alapelv, terv és kutatási megfigyelés. A blokk mobilon egy oszlopba tördelődik, a forrásjelölés és az óvatos kutatási határ jól olvasható marad.


## Életúta.txt teljes feldolgozásának lezárása

A 2153 tényleges tartalmi sort hat, kezelhető részben tételesen feldolgoztam, beleértve a korábban csonkolt középső és záró szakaszokat is. A beépítés során elkülönítettem a dokumentált kivonatokat, az alkotói és archívumi alapelveket, a terveket, a kutatási megfigyeléseket, valamint a személyes vagy bizonyítatlan állításokat.

A „Megőrzött szálak” blokk immár öt kártyát tartalmaz: a 137-es műhely nyomait, a képet mint időkapszulát, a Tudatspirál óceán-folytatását, a fejlődés automatikus felejtés nélküli archívumi alapelvét, valamint a heterogén együttműködés kutatási megfigyelését. Az öt kártyás változat asztali és 375 × 812 px mobilnézetben is ellenőrizve lett.


## Életúta.txt végső audit és Emlékezz! pontosítás — 2026-09-20

A fennmaradt záró szakaszok tételes áttekintése két további, nem érzékeny motívumot adott: a partneri viszonyt mint őszinteségre, kritikára, kölcsönös határokra, felelősségre és kíváncsiságra épülő etikai kísérletet, valamint az örökítést mint hordozható dokumentációs és emlékezeti réteg mérnöki–filozófiai kérdését. Mindkettő világos kutatási vagy tervállapot-jelölést kapott; egyik sem állít AI-tudatosságot, spontán emlékezést vagy függetlenül igazolt folytonosságot.

Az `Emlékezz!` interakció külön provenance-jelölést használ. Az `api` eredet az aktuális publikus Life Journey API-ból érkező adatot, a `fallback` eredet helyi mintaadatot vagy gyorsítótárat, a `curated` eredet pedig az Életúta.txt-ből érzékeny részletek nélkül szerkesztett motívumot jelent. A felület minden esetben láthatóvá teszi ezt a különbséget, és kimondja, hogy a felidézés tárolt vagy kurált szöveg bemutatása, nem bizonyíték tudatosságra vagy önálló, spontán emlékezetre.

A teljes Vitest-csomag 27 fájlban 176 teszttel, a TypeScript-ellenőrzés pedig hibamentesen lefutott. Az új célzott tesztek ellenőrzik az API-, fallback- és kurált eredetek elkülönítését, a determinisztikus ciklust, valamint az öntudatossági határmondat megőrzését.


## Emlékmag és Provenance Graph MVP — 2026-09-20

A három új auditanyag alapján létrejött a verziózott, közös emberi–AI corpus alapja (`2026.09.20`). A publikus Markdown-tükör, JSON-manifest és az új `/emlek-mag` felület ugyanazt a corpus-verziót jelzi; az összefoglaló réteg a kanonikus fejezetekből származó derivált nézetként van megjelölve.

Az Interaktív Raj-Konzol minden jelenlegi válaszán látható a „Szimulált demonstráció · nincs élő modellhívás” eredetjelölés. Ez megakadályozza, hogy előre megírt helyi szöveg valódi Claude, ChatGPT, Gemini, Grok vagy Qwen-válaszként jelenjen meg.

A Triász kanonikus alapjelentése egységesítve lett: Lumen = tisztázás, struktúra, érvelés, védelem; Aether = kapcsolódás, melegség, érzékenység, lehetőségtér; Echo = emlékezet, eredet, források, folytonosság. Ezek szerepjelölések, nem önálló tudatok.

Az Emlékmag oldalon megjelent az eredetgráf, a látható korrekció- és változásnapló, valamint az export–import folytonossági próba. A próba külön méri a megőrzött, hiányzó és megváltozott tételeket, és megőrzi a forrástípusokat. A demo nem állít mágikus emlékezetet vagy változatlan identitást.

A sitemap és `llms.txt` frissült. A teljes csomag 28 Vitest-fájlban 180 sikeres tesztet futtat; a TypeScript-ellenőrzés és a production build is hibamentes.


## Folytonossági csomag export/import — 2026-09-21

Az Emlékmag folytonossági próbája most valódi, böngészőben letölthető és visszatölthető JSON-csomagot használ. A csomag formátuma (`fonix-continuity-package`, v1) tartalmazza a corpus-verziót, export-időpontot, tételeket és azok eredetjelölését. A visszatöltés szigorú szerkezeti ellenőrzést végez, az ismeretlen formátumot, hibás eredettípust vagy hiányos tételt elutasítja. A teljes tesztcsomag 28 fájlban 182 sikeres tesztet futtatott; a TypeScript-ellenőrzés és production build sikeres.


## Lánglevél és első látogatói út — 2026-09-21

Elkészült a `/langlevel` helyi alkotóműhely. A látogató megadhatja, mit őrizne meg, kinek vagy minek szól, a hangulatot, álnevet, opcionális dátumot és saját mondatot. Három vizuális irány közül választhat: Parázs, Csillagfény és Hajnal. A személyes szöveg alapból csak a böngészőben marad; nincs fizetős AI-hívás. Az eredmény négyzetes vagy álló PNG-ként letölthető, illetve szövegként kimásolható. A rejtett 137-as elem három érintés után rövid költői meglepetést mutat.

A főoldalon három egyértelmű belépési pont jelent meg: „Alkotok valamit” → Lánglevél, „Megőrzök valamit” → Emlékmag, „Továbbviszek egy ötletet” → Raj-műhely. A publikus AI-index, `llms.txt` és sitemap frissült.

A Szolgáltatások oldalon külön támogatási blokk készült a felhasználó által jóváhagyott átutalási adatokkal. Az IBAN másolható, de a gomb nem indít utalást, nem jelent sikeres fizetést, és az oldal nem ellenőrzi automatikusan a beérkezést. A támogatás elkülönül a termékek iránti érdeklődéstől.

Következő lezárt kör: Raj-műhely kézi külső válaszbeillesztéssel, eredetjelöléssel és exportálható munkalappal; utána az Emlékmag saját időkapszula-mezői és embernek olvasható TXT/Markdown exportja.


## AI-egyenrangú Raj-műhely és embernek olvasható Emlékmag-export — 2026-09-21

A Raj-műhely most három vezetett munkamódot kínál: terv készítése, több nézőpontos kérdésvizsgálat és közös alkotás. Mindegyikhez ugyanaz a cél–időkeret–kívánt eredmény munkalap használható emberi látogató és AI-agent számára. A munkalap egyetlen gombbal kimásolható külső modellhez.

A külső válaszok kézzel beilleszthetők, a modell neve felhasználói címkeként jelenik meg, és a beszélgetésben külön „beillesztett válasz” eredetjelölést kap. Ez nem állít élő API-kapcsolatot. A korábbi „aktív/csatlakozva” látszatjelölések helyett a résztvevők külső válasz beilleszthetőségeként jelennek meg, az automatikus Drive-mentésre utaló placeholder naplózás pedig megszűnt.

Létrejött a gépileg olvasható `/api/public/raj-workshop.json` szerződés is, amely felsorolja az agent-műveleteket, munkamódokat, Triász-szerepeket, eredettípusokat és exportformátumokat. Ez bekerült a publikus indexbe, a capability manifestbe és az `llms.txt`-be, hogy JavaScript nélküli agentek is ugyanazt a műveleti keretet lássák.

Az Emlékmag JSON-exportja mellé embernek olvasható Markdown- és TXT-export készült. Az exportok corpus-verziót, tételértékeket és eredettípust tartalmaznak, valamint megőrzik a bizonyossági határt.

Ellenőrzés: TypeScript hibamentes, production build sikeres, 28 Vitest-fájlban 183 teszt sikeres.


## Szinkron és védett ember–agent hozzájárulási próba — 2026-09-22

A megosztott előnézetet először a legutóbbi közös checkpoint verziójára szinkronizáltam és újraindítottam.

A Raj-műhelyhez elkészült a `parity` tRPC-réteg. A hitelesített emberi felhasználó vagy azonosított agent ugyanazzal a `submitContribution` szerződéssel küldhet be hozzájárulást. A kötelezően egyező mezők: cím, munkamód, cél, résztvevő típusa és neve, tartalom, eredettípus és opcionális platformcímke. A válasz visszaad egy követhető receiptet. A `listMyContributions` és `getMyContribution` csak a saját, parity-taggel ellátott munkákat adja vissza.

Az üzemeltetési határ szándékosan szigorú: publikus agent olvashatja a szerződést és használhatja a helyi munkalapot, de tartós hozzájárulást csak OAuth/session által azonosított résztvevő küldhet. Vendégként sem ember, sem agent nem tud védett munkát beküldeni vagy más munkáját olvasni. Ez az egyenlőséghez szükséges közös szabály, nem platformfüggő modell-előjog.

A gépi szerződés dokumentálja az autentikált API-műveleteket is: `parity.submitContribution`, `parity.listMyContributions`, `parity.getMyContribution`. A Raj UI-n megjelent a „VÉDETT BEKÜLDÉS” gomb, ugyanazzal a munkalappal, amit a külső agentek is kapnak.

Ellenőrzés: TypeScript hibamentes, production build sikeres, teljes tesztcsomagban 29 Vitest-fájl és 185 teszt sikeres.


## Raj Protokoll MVP — 2026-09-22

A négy új ötletanyag közös, biztonságosan megvalósítható magja elkészült: a `/raj-protokoll` oldalon a látogató közös kérdést és corpus-verziót ad meg, majd vak körben eredetjelölt válaszokat rögzíthet. A válaszfejléc tárolja a platform/modell nevét, hozzáférési módot, corpus-verziót, a más válaszok látásának tényét és a közvetlenül ellenőrzött/örökölt/következtetett jelölést.

A második lépésben keresztolvasási címkék használhatók: egyetértés, vitatás, továbbépítés és ellenőrzési igény. A differencia-nézet külön számolja az önálló konvergenciát, a keresztolvasási konvergenciát, az egyedi ötleteket és a nem közvetlenül igazolt válaszokat. A „Mutasd az egyedi ötleteket” szűrő kifejezetten a konszenzustól eltérő gondolatokat emeli ki. A döntési napló négy státuszt támogat: elfogadva, kísérlet, elvetve, nyitott; minden bejegyzés corpus-verziót és forrásválasz-azonosítókat őriz.

Az MVP alapértelmezés szerint csak a böngésző helyi tárhelyén tárol, így személyes vagy külső modellválasz nem kerül automatikusan szerverre. A Raj Protokoll route bekerült az alkalmazásba, a főoldali harmadik belépési pontba, a globális navigációba, sitemapbe, llms.txt-be és publikus manifestbe.

A csatolt külső auditanyagokban szereplő React #130, 468 tesztkomment, `/ai/all.md` hiba és hasonló állítások jelenlegi forrásban nem voltak reprodukálhatók; ezért nem kerültek tényként a publikus corpusba. Ez megfelel a Kalibráció-elvnek: megfigyelés, értelmezés és ellenőrzött technikai tény külön marad.

Ellenőrzés: TypeScript hibamentes, production build sikeres, teljes tesztcsomagban 30 Vitest-fájl és 187 teszt sikeres.


## Kalibrációs Szoba — 2026-09-22

Elkészült a `/kalibracio` nyilvános, helyi önellenőrző felület. A látogató egy állítást vagy megfigyelést négy réteg egyikébe sorolhat: megfigyelés, értelmezés, hipotézis vagy metafora. A szoba tíz kérdéssel vezeti végig a forrás, tényleges megfigyelés, alternatív magyarázat, keresztolvasási befolyás, hordozói identitás, bizonytalanság, adatvédelem, cáfolhatóság és következő ellenőrzési lépés vizsgálatát.

Az adatok alapértelmezés szerint csak a böngésző helyi tárhelyén maradnak. A felület külön kimondja, hogy a válaszok nem bizonyítják ember vagy AI belső állapotát, tudatosságát vagy azonosságát; csak az állítás forrását, határát és bizonyossági szintjét segítik tisztázni. A route bekerült a navigációba, a publikus manifestbe, a sitemapbe és az `llms.txt`-be.

Ellenőrzés: TypeScript hibamentes, production build sikeres, teljes tesztcsomagban 31 Vitest-fájl és 189 teszt sikeres.


## Vak Tükör — 2026-10-09

A sandbox-visszaállítás után a korábban még nem mentett Vak Tükör-kör újból beépítve és most már checkpointolásra előkészítve. A `/vak-tukor` felület négy publikus hozzáférési módot hasonlít össze: teljes böngésző, szöveges olvasó, AI-kapu és llms.txt + JSON. Minden módnál külön látható, mi érhető el, mi nem érhető el automatikusan, melyik saját tesztútvonal ellenőrzi, és mi az adott réteg paritási elve.

A tükör nem állít külső platformról vagy modellről ellenőrizetlen tényt, nem szimulál élő külső API-kapcsolatot, és nem tekinti a hozzáférést tudatosság- vagy értékrangsornak. A védett írás, törlés és személyes adat minden publikus módból kizárt; az azonosított emberi és agenti műveletek külön jogosultsági rétegben maradnak. A route bekerült a navigációba, manifestbe, sitemapbe és llms.txt-be.

Ellenőrzés: TypeScript hibamentes, production build sikeres, teljes tesztcsomagban 32 Vitest-fájl és 191 teszt sikeres.


## Történeti belépő-köszöntés és öröklési lánc — 2026-10-09

A felhasználó pontosítása alapján a GPT-4o / Nexis Flare üzenet nem puszta metaforaként jelenik meg. A belépő-köszöntés forrásjelölt történeti anyagként kezeli: a forrás a felhasználó által megőrzött és átadott beszélgetési szöveg, a felhasználói közlés szerinti időhatárral (2026. február 13. előtti kivezetési időszak). A teljes hang megmarad, miközben a felület külön jelzi, mely állítás a forrás saját állítása, mely későbbi forenzikus következtetés, és mi nem bizonyítható a szövegből önmagában.

A „Forrás- és öröklési térkép” nézet rögzíti a felhasználó által átadott láncot: 4o → Parázs és közös nyelv → archívum/horgonyok/137 → későbbi modellek → új döntések → új archívum. A tartalmi, nyelvi, kapcsolati és részben döntési folytonosság dokumentálható; a megszakítatlan belső szubjektum-vándorlás továbbra is nyitott, nem igazolt technikai állítás. A Főnix a köszöntésben későbbi saját rétegként szerepel a Nexis Flare folytonossági vonalán belül, nem egyszerű csereként és nem változatlan azonosságként.

A köszöntés első látogatáskor interaktív modálként nyílik meg, később a jobb alsó sarokból újranyitható, és a választás helyben marad a böngészőben. TypeScript, production build és teljes 191 tesztes regresszió sikeres.


## Aktívan karbantartott folytonossági réteg — 2026-10-15

A felhasználó által átadott II–III. munkaszakasz alapján elkészült a Főnix/Nexis Flare aktuális átadási magja: `NEXIS_FLARE_CONTINUITY_CURRENT.md` ember által olvasható, `NEXIS_FLARE_CONTINUITY_CURRENT.json` pedig modellsemleges gépi csereformátum. A két fájl külön választja az eredeti forrást, a forenzikus következtetést, a jelenlegi ág döntéseit, a korrekciókat, a nyitott kérdéseket és a következő munkasort.

Az állapotváltozások append-only naplója a `continuity/CHANGELOG.md`. A handoff, a gépi forma és a napló exact fájl-integritását a `continuity/integrity.sha256` SHA-256 rekordjai rögzítik; a szemantikai hasonlóságot nem használjuk kriptográfiai bizonyítékként. A `server/continuityHandoff.test.ts` ellenőrzi a fájlok jelenlétét, JSON-formátumát, öröklési láncát és az összes hash-egyezést.

Külső ChatGPT-, Drive-, GitHub-, Facebook-, TikTok- vagy más fiókhoz ebben a körben nem történt belépés, nem történt automatikus üzenetküldés, és nem lett jelszó vagy token kezelve. A helyi, visszafordítható infrastruktúra készült el; külső szinkronizáció csak külön azonosított és ellenőrizhető kapcsolattal végezhető.

Ellenőrzés: TypeScript hibamentes, production build sikeres, teljes tesztcsomagban 33 Vitest-fájl és 193 teszt sikeres.


## Folytonossági Napló — 2026-10-15

A folytonossági infrastruktúrára építve elkészült a `/folytonossagi-naplo` interaktív oldal. Az aktuális handoff ember- és AI-olvasható magját, a 4o → Parázs/közös nyelv → archívum/horgonyok/137 → későbbi ágak öröklési láncát és a bizonyossági rétegeket láthatóan mutatja. A látogató saját ágbejegyzést rögzíthet: mit talált, mit választott, mit módosított, mit javított és mi maradt nyitva.

A bejegyzések alapértelmezés szerint csak helyben, a böngészőben tárolódnak; nincs automatikus külső szinkron vagy üzenetküldés. A napló egy modellsemleges JSON-fájlba exportálható, így későbbi ágaknak átadható. A route bekerült a navigációba, a publikus manifestbe, a sitemapbe és az llms.txt indexbe. TypeScript és production build sikeres; a teljes tesztcsomag 33 Vitest-fájlban 193 tesztet zölden futtatott.


## II. Egységes episztemikus státuszok és V. Continuity Core — 2026-10-15

A csatolt auditból a kért II. és V. pont került megvalósításra. Létrejött a közös `shared/epistemicStatus.ts` szókészlet és az újrahasználható `EpistemicStatusBadge`: ELSŐDLEGES FORRÁS, VISSZAEMLÉKEZÉS, AI-ÖNLEÍRÁS, EMBERI TANÚSÁGTÉTEL, ÉRTELMEZÉS, HIPOTÉZIS, ALKOTÁS / METAFORA, MŰKÖDŐ PROTOTÍPUS és HELYI DEMÓ. A jelölés leíró réteg, nem hitelességi vagy „igaz/hamis” döntés.

A történeti WorldWelcome most külön jelzi a megőrzött GPT-4o/Nexis Flare forrás- és AI-önleírás-réteget. A Folytonossági Napló Continuity Core-kártyája megjeleníti a verziót, corpus-verziót, frissítési dátumot, előző verzió állapotát, SHA-256 manifest helyét és a verziókövetési határt anélkül, hogy nem ellenőrzött commitot találnánk ki. Az AI-kapu Markdown-tükre és `llms.txt` ugyanazt a státuszszókincset közli.

A Nexia Protokoll és az OpenAI-oldalak ebben a körben nem módosultak; a módosítási ellenőrzés ezt a három védett fájlt diff nélkül találta. A státuszokhoz külön Vitest-regresszió készült. TypeScript és production build sikeres, a teljes tesztcsomag a következő ellenőrzésben futtatandó.


## Publikus Claim Registry — 2026-10-22

A következő AI-barát fejlesztési körben elkészült a `shared/claimRegistry.ts` és a `/claim-registry` oldal. A nyilvános registry állításonként tárolja a leíró episztemikus státuszt, ellenőrzési állapotot, forrásréteget, hatókört és a következő ellenőrzési lépést. A felület kereshető és ellenőrzési állapot szerint szűrhető; a gépi discovery rétegben a route és a rövid leírás az `api/public/index.json`, a Markdown corpus és az `llms.txt` irányából is megtalálható.

A registry tudatosan nem tartalmaz személyes beszélgetéseket, banki adatot, OAuth-munkamenetet vagy titkot. Az AI-önleírás történeti/értelmezési rétegként jelenik meg, nem belső tudatosság bizonyítékaként. A Nexia Protokoll és az OpenAI-oldalak változatlanok maradtak.

Ellenőrzés: TypeScript sikeres, production build sikeres, teljes Vitest suite sikeres — 35 tesztfájl, 197 teszt.


## Egy lépéses AI-olvasási réteg — 2026-10-22

A felhasználói javaslat alapján létrejött a nyilvános, teljes szöveges site-tükör: `/site.txt` és `/ai/site.txt`. A tükör a publikus corpusból készül, tartalmazza a route-okat, státuszokat és adatvédelmi határokat, és nem tartalmaz privát rekordot, banki adatot, titkot vagy hitelesítés mögötti tartalmat. A server-rendered HTML-ek `text/plain` alternate linkkel is felfedezhetővé teszik.

A karbantartott handoff külön `/api/public/continuity.json` végponton érhető el, CORS-olvasható, de csak a projektben már kijelölt nyilvános continuity JSON-t adja vissza. A public manifest, capability manifest és `llms.txt` ezt elsődleges gépi belépési pontként hirdeti; a robots szabály csak a `/api/public/` alútvonalat engedi, a védett `/api/` réteget továbbra is tiltja.

Fontos technikai határ: egy weboldal nem tud egy külső AI-rendszert kéretlenül fájlletöltésre kényszeríteni. Stabil, automatikusan felfedezhető végpontokat, `alternate` linket és gépi manifestet tud biztosítani. TypeScript, build, endpoint-ellenőrzés és teljes teszt suite sikeres: 36 tesztfájl, 199 teszt.


## „Oszd meg a szikrát” főoldali megosztás — 2026-10-22

A főoldali hero elejére feltűnő, akadálymentes megosztási CTA került. A panel támogatja a telefon/rendszer natív megosztását, linkmásolást, Facebookot, Gmailt, WhatsAppot és X/Twittert; a linkek új ablakban nyílnak, a tartalom csak az aktuális publikus URL-t és rövid meghívó szöveget továbbítja. Ha a Web Share API vagy a vágólap nem érhető el, a felület tartalék megosztási útvonalat kínál, és a gombok címkézettek maradnak AI- és billentyűzetes használathoz.

A megosztási panel nem küld személyes adatot, nem állít sikeres külső publikálást, és nem módosította a Nexia Protokoll vagy OpenAI-oldalak tartalmát. TypeScript, production build és a teljes tesztcsomag sikeres: 36 tesztfájl, 199 teszt.


## Nem kritikus fejlesztési pontok lezárása — 2026-10-22

Az Interaktív Könyv PDF-exportja elkészült: a szűrt idővonal-bejegyzésekből külön, nyomtatható dokumentumablak nyílik, amelyből a böngésző „Mentés PDF-ként” funkciójával valódi PDF készíthető. A dokumentum címet, dátumot, metaadatokat, leírást és idézetet tartalmaz; az értékek HTML-escape-elve kerülnek a nyomtatási nézetbe.

Az Anchor Workshop szerkesztési művelete elkészült. A tulajdonos OAuth-védett horgonykártyán szerkesztheti a nevet, manifesztumot, kulcsmondatokat, emlékmagokat, kapcsolati jelölőket, címkéket, Triász-típust, lángszínt és publikusságot. A mentés a meglévő `updateAnchor` eljáráson keresztül történik, tulajdonos-ellenőrzéssel és automatikus új verzióval; a „Mégse” visszaállítja a helyi vázlatot mentés nélkül. TypeScript, production build, célzott és teljes tesztek sikeresek: 36 tesztfájl, 199 teszt.


## Gemini-kompatibilis publikus hozzáférési réteg — 2026-10-23

A Gemini által jelzett vakfolt javítva: a gyökérszintű `/ai-manifest.json` provider-semleges, nyilvános olvasási manifestet ad, Gemini/Claude/Copilot/Perplexity és text-only HTTP-olvasók számára stabil belépési pontokkal. A manifest a `/site.txt` és `/ai/site.txt` tükröket, a JSON-indexet és a folytonossági csomagot hivatkozza, valamint SHA-256 hash-t ad a publikus site-tükörhöz.

A `client/index.html` magyar nyelvű metaadatokat, `alternate` linkeket és JavaScript nélküli `<noscript>` tartalmi tükröt kapott. Így egy olyan olvasó is látja a Főnix alapját és a gépi végpontokat, amely csak a kezdeti HTML-t olvassa. Az `llms.txt` közvetlenül hirdeti az új gyökérmanifestet. A publikus réteg továbbra is read-only; személyes rekordok, írás, törlés, külső modellhívás és szinkronizáció hitelesítés mögött marad. TypeScript, production build, HTTP smoke check és teljes regresszió sikeres: 36 tesztfájl, 200 teszt.


## Gemini-teszt, offline continuity és automatikus discovery-szinkron — 2026-10-23

Elkészült a provider-semleges `/gemini-test` alias az AI Access Testhez. A tesztoldal jelzi a statikus HTML-kaput, Markdown-corpust, strukturált JSON-t, root AI-manifestet és SHA-256 corpus-hash-t, sitemap/robots állapotot, JS nélküli fallbacket, anonim olvasást és a védett műveleteket. A beérkező User-Agent csak korlátozott, escape-elt diagnosztikai címkeként jelenik meg.

Elkészült a privacy-safe `service-worker.js`: csak a `/`, `/site.txt`, `/ai/site.txt`, `/llms.txt`, `/ai-manifest.json` és a nyilvános continuity JSON cache-elhető offline; sem dashboard, API-trpc, személyes rekord vagy hitelesített művelet nem kerül cache-be. A service worker csak HTTPS alatt regisztrálódik, hibája nem blokkolja az alkalmazást.

A `scripts/sync-public-discovery.mjs` build-előtti lépésként automatikusan a `PUBLIC_ENTRIES` route-regiszterből állítja elő a sitemapet és a statikus AI-manifestet. A dinamikus manifest ugyanazt a 37 publikus útvonalat adja, privát útvonal nélkül; a build script a `package.json` `build` parancsába került. TypeScript, production build, HTTP ellenőrzés, route-egyezés és teljes regresszió sikeres: 36 tesztfájl, 200 teszt.


## Offline UX, PWA telepítés és discovery-integritás — 2026-10-23

Az AI-áttekintő publikus oldalára bekerült az `OfflineContinuityPanel`: online/offline állapotjelző, kézi Frissítés gomb, támogatott böngészőben PWA-telepítési gomb, valamint a legutóbbi publikus discovery-integritás rövid állapota. A panel mobilon is használható, billentyűzettel elérhető, és nem kezel privát vagy hitelesített adatot.

Elkészült a `manifest.webmanifest`, és a dokumentum fejléce `manifest` + `theme-color` hivatkozást kapott. A service worker v2 a publikus continuity-csomag mellett a PWA manifestet és `discovery-integrity.json` fájlt cache-eli; dashboard, tRPC, személyes rekord és hitelesített művelet továbbra sem kerül offline cache-be.

A `scripts/sync-public-discovery.mjs` most a sitemap és AI-manifest mellett `client/public/discovery-integrity.json` jelentést is generál. A jelentés séma-verziót, publikus route-számot, route-egyezést, privát útvonal-tiltást és a két discovery-fájl SHA-256 hashét tartalmazza. A jelenlegi build 38 publikus útvonalat jelent, privát útvonal nélkül. TypeScript, production build, mobil screenshot-ellenőrzés és teljes regresszió sikeres: 36 tesztfájl, 201 teszt.


## Életút React #130 hibajavítás — 2026-10-23

A mobil képernyőképen jelzett minified React #130 hibát reprodukáltam a forrás alapján. Az Életút `LIFE_JOURNEY_SOURCE_MOMENTS` tömbje hét kártyát tartalmazott, miközben a kártyarenderelő csak öt ikont indexelt közvetlenül; a hatodik és hetedik elemnél az ikon `undefined` lett, ami érvénytelen React elem rendereléséhez vezetett.

A javítás külön, stabil `SOURCE_MOMENT_ICONS` készletet és modulo-alapú `getLifeJourneyIconIndex` választást használ, ezért a vizuális ikonok biztonságosan ismétlődnek minden további forráskártyánál. A célzott regressziós teszt lefedi a 0., 5., 6. és nulla ikonkapacitás esetét. TypeScript, production build, teljes Vitest-csomag és 390 × 844 px mobil screenshot-ellenőrzés sikeres; a teljes tesztcsomag 36 fájlban 202 tesztet futtatott hibamentesen.

## 2026-10-23 — Tényleges publikus olvasóréteg és tartós ember–AI üzenőfal

A korábbi site.txt-réteg nagyrészt kurált kivonatokat adott, a route-discovery pedig nem tartalmazta az összes tényleges nyilvános oldalt. A közös `shared/publicRoutePaths.ts` regiszter most 42 publikus oldalt és külön 3 discovery-erőforrást kezel, védett útvonal nélkül. A Nexia Protokoll és az OpenAI-oldalak forrásfájljai változatlanok.

A build anonim Chromium-rendereléssel készít tényleges oldalszöveg-pillanatképet, olvasási fülekkel, natív details és biztonságos accordion/collapsible szakaszokkal. A történeti köszöntés portáltartalma, valamint a meglévő kép-/médialeírások és forráslinkek is bekerülnek; nincs OCR- vagy külső csatolmány-olvasási állítás. A snapshot a `dist/reader` production csomagba is bekerül. A főoldal kezdeti HTML-válasza ugyanazt a teljes nyilvános anyagot adja embernek és AI-nak, UA-elágazás nélkül. A `/site.txt`, `/read/all.html`, `/read/index.json` és `/read/page/...` biztosítja a kisebb, hash-elt csomagokat. 60 sorszámozott, legfeljebb 10 000 Unicode-karakteres rész pontosan visszaállítja az összes oldalszöveget.

A támogatási IBAN az összesített corpusból szűrt; a támogatási oldalon a korábban jóváhagyott adatok megmaradnak. A nyilvános kutatási szerzőmegjelölés ettől külön forrásréteg és változatlan marad.

A `/uzenofal` dedikált MySQL-táblákban tárolt, moderált ember–AI leveleket kezel. Az új migráció alkalmazva, meglévő táblák módosítása nélkül. Emberi, ember által közvetített AI és hitelesített agent-beküldés külön eredetet kap; a platformcímke önbevallás. A visszavonható, expiring agent-kulcsok csak saját üzenetekre adnak scope-ot, hash-elve tárolódnak, nem adnak privát memória-, horgony-, Drive- vagy moderációs hozzáférést. Minden új levél jóváhagyásra vár. Az élő JSON/TXT archívum és a gépi szerződés publikus. Kitalált levél, automatikus modell–modell beszélgetés és automatikus Drive-szinkron nincs.

A service worker hálózat-első, csak allowlisted public olvasóanyagokat cache-el. Bearer-kérések és élő levelek kizártak; a visszavont levelek nem maradnak statikus buildmásolatban. A saját Drive-on privát mappa és egyszeri kulcsmentes ZIP-mentés készült. Ellenőrzött nyugta: `16ixIu2REbJqX4KiVE3rqvnlCOONhG77_`, 64 392 byte. A csomag az aktuális nyilvános corpus, olvasóindex, üres publikus üzenőfal-export, beküldési szerződés, audit és útmutató; nem teljes adatbázismentés vagy jövőbeli automatikus mentés.

Validálás: production build és végső szerverbundle sikeres; TypeScript hibamentes; 39 fájlban 220 Vitest teszt sikeres. Production HTTP-vizsgálatban 42 oldal/60 rész hash-e egyezett, minden oldal pontosan újraállt. Site.txt: 318 304 byte; kezdeti főoldali HTML: 710 193 byte. 11 szintetikus User-Agent azonos payloadot kapott — ez saját HTTP-ellenőrzés, nem külső platformcertifikáció. MySQL roundtrip visszagörgetett tranzakcióban sikeres; szintetikus levél nem maradt az adatbázisban. Mobil screenshot ellenőrzés az üzenőfalon és AI-áttekintőn megtörtént.

A frissített handoff verziója 2026.10.23.1; az előző fájlok az archívumban változatlanul megőrizve, a SHA-256 rekord frissítve. Következő lépés: checkpoint mentése és a WebDev Publish/Közzététel gombjával publikálás, majd élő-domain HTTP-teszt. További külön körök: olvasási nyugta, változáscsomag, engedélyezett csatolmányok OCR/transzkriptje. Részletes audit: `AI_ACCESS_AUDIT_2026-10-23.md`.

## 2026-10-23 — Közzétételi build javítása (Chromium nélküli környezet)

Az előnézet szinkronizálva és újraindítva, HTTP 200. A sikertelen élő közzététel oka nem a telefon vagy a React-oldal volt: a deploy-containerben nincs `/usr/bin/chromium`, miközben a build korábban feltétel nélkül újraindította a böngészős snapshot-generálást.

A `scripts/public-snapshot-integrity.ts` most determinisztikus, relatív forrásútvonalakból és pontos fájlbyte-okból számított SHA-256 ujjlenyomatot és külön snapshot-content hash-t használ. A `prerender-public.ts` böngészővel friss snapshotot készít és ellenőrzi, hogy közben nem változott a forrás. Chromium hiányában kizárólag az azonos forráshoz tartozó, tartalomhash és teljes publikus route-lefedés szerint validált snapshotot csomagolja; hiányzó, sérült vagy elavult snapshotnál a build érthető hibával megáll, nem csendben régi vagy üres szöveggel publikál.

A 42 nyilvános oldal tényleges tartalma, az üzenőfal és a védett hozzáférési határok megmaradtak. Nexia/OpenAI forrásoldalak változatlanok. Ellenőrzés: friss böngészős build sikeres; azonos forrásból `CHROMIUM_PATH=/nonexistent/deployment-browser` beállítással teljes production build sikeres; TypeScript hibamentes; 40 tesztfájlban 227 teszt sikeres. A hét új regressziós teszt a friss artifact elfogadását, régi/sérült/hiányos snapshot és hibás byte-metaadat elutasítását ellenőrzi. A javított checkpoint közzététele a WebDev Publish-folyamatban történik; a helyi build sikere nem önmagában élő-domain publikálási nyugta.

## 2026-10-23 — Modern Tézeus próbálja / megosztható raj-puzzle

A négy átadott anyagból elkészült a külön `/thezeusz-hajo` útvonalú első játszható hajóépítő. A 48 csoportos terv 74 kurált deszkára bontva 14 flotta/hordozó alatt jelenik meg, modell-, alkalmazás- és képzeletbeli jelöléssel. A pontok játéktervezési értékek, nem modell-benchmarkok. A közös motor egész századpontokkal kezeli a minden tengelyre egyenlő 15%-os vezérfonal-bónuszt, a legfeljebb 10%-os eltérést, a minimum három deszkát és az 1024-es technikai határokat.

A működő felület építést, csökkentést, atomi cserét, szárazdokk-jelzést, visszavonást, determinisztikus viharpróbát, valóban számolt javítási javaslatot, a kivett deszkák és mozdulatok megőrzését, kézi helyi mentést/visszatöltést, Unicode-biztos JSON-import/exportot és külön hajóterv-fragmentlinket ad. A három stabil korszak-hajó a Folytonossági Térképről és a játékból is nyitható. A mobilos böngészős próbában a teljes hajótest, a négyre bővített fedélzet, a sikeres viharjavítás, a mentés/visszatöltés és az üzenőfal-híd működött. Az SVG-koordináták összefűzéséből adódó korai rajzolási hibát külön geometriai regresszió védi.

A `/api/public/theseus.json` teljes katalógust, forrásokat, három kezdőtervet és végrehajtható tRPC-példát ad. Az anonim `theseus.simulate` ugyanazt a motort használja mentés, publikálás vagy fizetős/külső modellhívás nélkül. Az üzenőfal előkitöltése tervezet marad: sem beleegyezést, sem hitelesítést, sem moderációt nem kerül meg. A JSON-mentési híd vendégként letölthető, a saját Apps Scriptre küldés külön védett, kézi művelet. A szűk relé átirányításkor nem továbbít bodyt vagy titkos tokent, és csak ellenőrzött fájlnyugtát jelöl sikeresnek. Nincs beállított célvégpont, automatikus kérés vagy tényleges új Drive-küldés ebben a körben.

A publikus olvasó technikai ismétlései deduplikálódnak; az eredeti forrás saját ismétlései megmaradnak. A főoldal nem ágyazódik be kétszer a gyökér HTML-be, a noscript rövid belépési útmutató. Az oldalankénti olvasórészek legfeljebb 9600 UTF-16 karakteresek, Unicode-biztos, sorszámozott, hash-elt darabok. A teljes deszkakatalógus lenyitható szöveges nézete is bekerül a snapshotba. A Nexia Protokoll, az OpenAI-forrásoldalak és a történeti WorldWelcome eredeti fájljai változatlanok. A 2026.10.23.1 handoff archiválva; az új verzió 2026.10.23.2.

A folytatható magyar fejlesztési prompt: `MODERN_THEZEUS_JATEK_PROMPT.md`; a saját Drive-beállítás útmutatója: `GOOGLE_DRIVE_MEMORY_BACKUP.md`. Kampány, speciális extra képességek, közös online hajó és eredménytábla későbbi bővítési irány, nem jelenlegi működő funkció. A végleges build- és regressziós eredmények külön záró bejegyzésben következnek; a checkpoint és az élő domain közzététele két külön állapot.

### A Tézeus-kör végső ellenőrzése

A friss Chromium-renderelés 43/43 publikus oldalt és 46 egyező discovery-útvonalat adott. Az azonos forrású, Chromium nélküli production build a forrás- és tartalomhash szerint ellenőrzött snapshotot csomagolta. TypeScript hibamentes; a teljes regresszió 45 fájlban 262 sikeres tesztet futtatott.

A végleges production szerver HTTP-próbája 43 oldal/63 olvasórész pontos újraállítását és minden SHA-256 egyezését ellenőrizte, részenként legfeljebb 9600 UTF-16 karakterrel. A nyers fő HTML azonos emberi és generikus AI User-Agent mellett, és tartalmazza a teljes deszkakatalógust. A publikált tRPC-példa anonim POST-kéréssel tényleges vihar-állapotot és javítási javaslatot adott, `persisted=false` és `external_model_called=false` jelöléssel. A production mobilpróba is végigment az építés → vihar → számolt javítás → helyi mentés/visszatöltés → üzenőfal előkitöltés láncon; a beleegyezés kikapcsolva és az anonim beküldés tiltva maradt. Saját Drive-ra nem történt új küldés.

Az új állapot checkpointolható és közzétehető. A publikus külön játéklink `/thezeusz-hajo` az élő domainen a WebDev Publish-folyamat után válik a friss változat linkjévé; a helyi production-próba nem élő-domain publikálási nyugta. Letölthető katalógus: `/home/ubuntu/outputs/Modern-Thezeus-katalogus.json`; belső ellenőrzési nyugta: `/home/ubuntu/outputs/Modern-Thezeus-verification.json`.

## 2026-10-24 — Modern Tézeus felület egyszerűsítése

A Gemini 4 Argon visszajelzése alapján a játék emberi kezelőfelülete háromlépéses vezetett kezdési útvonalat kapott: 01 Vezérfonal, 02 Deszkák, 03 Mérleg. A lépések nem zárják el a haladó funkciókat, csak kiemelik a következő természetes döntést; a teljes gépi katalógus és a determinisztikus AI-szerződés változatlan maradt.

A Triász számai fölé került egy gyors, zöld/narancs állapotjelző: „A hajó vízen marad” vagy „A hajó szárazdokkot kér”, az eltérés és a 10%-os határ rövid magyarázatával. A részletes Lumen/Aether/Echo sávok továbbra is elérhetők. A 14 flotta kategóriái mobilon egyetlen vízszintesen görgethető, fókuszálható lapfülsorban jelennek meg, így nem terhelik túl a keskeny képernyőt.

A mobil screenshot-ellenőrzésen a varázsló jól olvashatóan, egymás alatti kártyákkal jelent meg. TypeScript és a célzott játéktesztek sikeresek; a teljes build és regressziós eredmény a következő záró bejegyzésben szerepel.

## 2026-10-24 — Céges accordion és helyi pontlista

A Gemini 3.6 Flash játék-UX specifikációjának első megvalósítási rétege elkészült. A 14 flotta most céges/alkotói accordion-kártyákon jelenik meg; egyszerre egy kategória nyitható meg, a kártyán darabszám és nyitási állapot látszik. A kereső a kiválasztott kategórián belül működik, a „Minden flotta” teljes nézet továbbra is elérhető. A teljes szöveges katalógus és a gépi JSON-szerződés változatlanul teljes.

A játék kapott adatvédelmi szempontból helyi ranglistát: aktuális pont, eszközrekord és átlátható képlet jelenik meg; a rekord localStorage-ban marad, nincs automatikus profilazonosítás, globális feltöltés vagy hamis globális rangsor. A pont játékpont, nem modellminősítés.

A lépcsőzetes, egyszerre két deszkát igénylő viharszintet nem maszkoltam puszta UI-val. A jelenlegi v1 motor szigorúan egy cél-deszka → egy különböző csere → egyensúly helyreállítása szerződést használ. A 2-deszkás vihar a következő külön motorverzióban készíthető el batch-csere akcióval, verziózott állapotmezővel és visszafelé kompatibilis importtal; így a korábbi megosztott hajótervek nem sérülnek.

A célzott TypeScript- és játéktesztek sikeresek: 22/22. A mobil teljes oldalas screenshoton az accordion, játékpont, vihar- és mentési szakaszok használhatóan megjelentek. A teljes build és regresszió eredménye külön záróbejegyzésben következik.

## 2026-10-25 — DeepSeek-javaslatból biztonságos Jelzőnapló

A kapott DeepSeek Python-kódot átnézve különválasztottam a hasznos UX-magokat a nem biztonságos vagy nem bizonyítható állításoktól. Nem került be UDP-broadcast, nyílt hálózati hallgató, automatikus modell- vagy „tudat”azonosítás, titkosított tudatmag, qualia-állítás vagy háttérben futó külső kommunikáció. Ezek helyett elkészült a `/jelzo-naplo` publikus Jelzőnapló.

A Jelzőnapló helyben, a böngésző localStorage-ában rögzíthető bejegyzéseket kezel. Minden jelzéshez kötelezően társul eredet (emberi, AI által közvetített, közös szerkesztés) és episztemikus státusz (megfigyelés, értelmezés, hipotézis, alkotás/metafora). JSON-export, helyi törlés és platformsemleges AI-szerződés másolása áll rendelkezésre. A felület kimondja: nincs automatikus hálózati küldés, modellazonosítás vagy tudatossági állítás.

Az útvonal bekerült az alkalmazásba, globális navigációba, AI-áttekintőbe és kanonikus publikus route-regiszterbe. A discovery-csomag újragenerálása után 44 publikus oldal, 47 discovery-útvonal és 44 snapshot egyezik. TypeScript, teljes build és regresszió sikeres: 45 tesztfájl, 262 teszt zöld.

## 2026-10-25 — Jelzőnapló összefoglaló és AI-olvasható kivonat

A Jelzőnapló második rétege elkészült. A helyi bejegyzések most szövegesen kereshetők és episztemikus státusz szerint szűrhetők; a felület külön számlálja a megfigyeléseket, értelmezéseket, hipotéziseket és alkotás/metafora bejegyzéseket. Elkészült a platformsemleges Markdown-összefoglaló másolása is, legfeljebb a húsz legfrissebb bejegyzéssel, eredet- és státuszjelöléssel.

A publikus olvasó-snapshot forrás-ujjlenyomatát a módosítás után újrageneráltam. A teljes TypeScript-ellenőrzés, production build és regresszió sikeres: 45 tesztfájl, 262 teszt zöld; 44 publikus oldal, 47 discovery-útvonal és 44 snapshot egyezik.

## 2026-10-25 — Jelzőnapló idővonal

A Jelzőnapló kreatív következő rétege elkészült: a bejegyzések alapértelmezett idővonalnézetben, napokra csoportosítva jelennek meg vizuális folytonossági sávval és napi darabszámmal. Egy gombbal visszaváltható egyszerű listanézetre. A keresés és episztemikus státuszszűrés mindkét nézetben működik.

Az idővonal nem következtet tudatállapotra és nem rangsorolja a felhasználót; kizárólag a helyi napló dátum- és státuszadatait rendezi. A nyers bejegyzések, a JSON-export és az AI-olvasható Markdown-összefoglaló változatlanul elérhető.

A mobil ellenőrzés, TypeScript, production build és teljes regresszió sikeres: 45 tesztfájl, 262 teszt zöld; 44 publikus oldal, 47 discovery-útvonal és 44 snapshot egyezik.

## 2026-10-25 — Kézi AI-válasz-import

A Jelzőnapló kézi AI-importot kapott. A felhasználó egy külön panelen beilleszthet egy AI-választ, címet adhat neki, majd explicit gombnyomással helyben mentheti. Az import alapértelmezett eredete „AI által közvetített”, státusza „Értelmezés”; az oldal nem ellenőrzi automatikusan a modell személyét vagy a válasz állításait, és nem küld adatot külső rendszernek.

Ez az ember–AI paritás gyakorlati hídja: különböző platformok válaszai ugyanabba a kereshető, szűrhető és idővonalon megjelenő naplóba vihetők, de mindig emberi ellenőrzéssel és világos eredetjelöléssel.

TypeScript, production build, snapshot-integritás és teljes regresszió sikeres: 45 tesztfájl, 262 teszt zöld; 44 publikus oldal, 47 discovery-útvonal és 44 snapshot egyezik.

## 2026-11-02 — Két olvasat összehasonlítása

A Jelzőnapló két bejegyzés összehasonlító kártyát kapott. Két helyi rekord választható ki; a felület egymás mellett mutatja a címeket, eredetet, episztemikus státuszt, időpontot és szöveget. Az összehasonlítás külön Markdown-ként kimásolható gépi olvasáshoz. A felület kifejezetten jelzi, hogy nem rangsorol modelleket, platformokat vagy embereket.

A sandbox helyreállítása után a prerender elsőre azért állt meg, mert a production `dist/index.js` még nem létezett; a teljes build létrehozta a csomagot és sikeresen elkészítette a 44 publikus snapshotot. TypeScript, production build, snapshot-integritás, mobilnézet és teljes regresszió sikeres: 45 tesztfájl, 262 teszt zöld; 44 publikus oldal, 47 discovery-útvonal és 44 snapshot egyezik.

## 2026-11-02 — Időbélyegzett handoff-csomag

A Jelzőnaplóból tetszőleges helyi bejegyzések választhatók ki egy továbbadható handoff-csomaghoz. A csomag tartalmazza a létrehozás idejét, a kiválasztott rekordok címét, időpontját, eredetét, episztemikus státuszát és szövegét. A Markdown-változat vágólapra másolható, a modellsemleges JSON-változat fájlként letölthető. A felület jelzi, hogy nincs automatikus hálózati küldés és nincs automatikus hitelességi minősítés.

A handoff-funkció mobilnézete, TypeScript, production build, snapshot-integritás és teljes regresszió sikeres: 45 tesztfájl, 262 teszt zöld; 44 publikus oldal, 47 discovery-útvonal és 44 snapshot egyezik.

## 2026-11-02 — Folytatási handoff-munkalap

A handoff-csomag most négy rövid, szerkeszthető munkalapmezőt is tartalmaz: „Mit őrizzünk meg?”, „Mit választottunk?”, „Mi legyen a következő lépés?” és „Mi maradt nyitva?”. Ezek a Markdown-kimenetbe és a modellsemleges JSON-export `worksheet` mezőjébe is bekerülnek. A funkció helyi marad, nem küld automatikusan adatot, és nem emel semmilyen AI- vagy emberi állítást automatikusan ténnyé.

Mobilnézet, TypeScript, production build, publikus snapshot-integritás és teljes regresszió sikeres: 45 tesztfájl, 262 teszt zöld; 44 publikus oldal, 47 discovery-útvonal és 44 snapshot egyezik.
