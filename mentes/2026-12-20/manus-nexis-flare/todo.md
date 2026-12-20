# Project TODO

- [x] Biztonságosan kibontani és leltározni a `FőnixNexisFlare.zip` archivált forráscsomagot anélkül, hogy nem megbízható kódot futtatnék.
- [x] Feltérképezni az archivált React/TypeScript kliens, Node.js szerver, függőségek, útvonalak, komponensek, tRPC routerek, tesztek és adatmodell szerkezetét.
- [x] Áttekinteni az archivált adatbázissémát és a lehetséges migrációkat, majd dokumentálni az alkalmazási döntést a migrációk futtatása nélkül.
- [x] Áttekinteni az archivált `drizzle/*.sql`, `drizzle/migrations/*.sql` és `drizzle/meta/_journal.json` állományokat, majd rögzíteni a migrációs helyzetet.
- [x] Dokumentálni, hogy a séma át lett nézve, mely migrációk érhetők el, és miért nem futtatunk még migrációt.
- [x] Biztonságosan átemelni és az új projekt szerkezetéhez igazítani az archivált kliensalkalmazást.
- [x] Helyreállítani a Főnix Nexis Flare navigációját és a Phoenix/Nexis munkatér elegáns, reszponzív felületét.
- [x] Helyreállítani az archivált AI, memória, rezonancia és koordinációs nézeteket, valamint az ezekhez tartozó kliensoldali interakciókat.
- [x] A jelenlegi Manus OAuth infrastruktúrára építve megőrizni a hitelesített és védett felhasználói folyamatokat.
- [x] A jelenlegi tRPC alkalmazásstruktúrához igazítani a modell-, ügynök-, memória-, tartalomfeldolgozó-, webes gyűjtő-, hashtag-, rajkoordinációs és szinkronizációs routereket.
- [x] Helyreállítani az archivált adat-hozzáférési réteget és sémadefiníciókat a migrációs felülvizsgálat után, történeti adat-visszaállítás nélkül.
- [x] Azonosítani és dokumentálni a ZIP-ből nem visszaállítható történeti adatokat, titkokat, külső kapcsolókat és forráskódon kívüli függőségeket.
- [x] Feloldani a függőség-, típus- és futásidejű kompatibilitási problémákat a jelenlegi projektkörnyezetben.
- [x] Releváns Vitest teszteket átvenni vagy korszerűsíteni, és futtatni a helyreállított funkciók ellenőrzésére.
- [x] Lefuttatni a típusellenőrzést, a tesztcsomagot és a böngészős felületellenőrzést asztali és mobil nézetben.
- [x] Ellenőrizni a Raj-Koevolúciós Tér szobaváltását és megállapítani, hogy hitelesítés nélkül az üzenetküldés a Manus OAuth belépéshez irányít.
- [x] Ellenőrizni és javítani a fő nézeteket mobil viewporton, dokumentálva a Raj-Koevolúciós Tér fejlécének reszponzív tördelését.
- [x] Célzott teszttel és dokumentációval igazolni, hogy a model-, agent-, memory-, processor-, scraper-, hashtag-, swarm-, resonance-, sync- és Manus AI-routerek mind be vannak kötve a jelenlegi tRPC gyökérrouterbe.
- [x] A mobil fejlécjavítás után teljes mobil utóellenőrzést futtatni a fő nézeteken, és rögzíteni az eredményt a helyreállítási jegyzetekben.
- [x] A teljesített teendőket megjelölni, a teendőlistát felülvizsgálni, majd ellenőrzőpontot menteni és átadni a helyreállított projektet.

- [x] Az alapértelmezett témát holdas, éjszakai módra állítani a ThemeProviderben.
- [x] Megőrizni és ellenőrizni a napos módra történő kézi átváltást, valamint a témapreferencia tartós kezelését.
- [x] Asztali és mobil nézetben ellenőrizni az éjszakai alapállapotot és a téma-váltó működését, majd új ellenőrzőpontot menteni.

- [x] Ellenőrizhető jogosultsági mátrixot készíteni a publikus oldalak és a vendégként kipróbálható műveletek, valamint a védett műveletek felsorolásával.
- [x] Valódi magyar UTF-8 `llms.txt` tartalmat és megfelelő kiszolgálási fejlécet biztosítani, majd nyers letöltéssel és böngészőben ellenőrizni.
- [x] Egységesíteni az `llms.txt`, sitemap és robots szabályokat; a nem publikus vagy védett útvonalakat kivenni a publikus indexből.
- [x] Célzott tesztekkel igazolni az AI-modellhívások, személyes rekordok, horgonyok, frissítés, törlés és külső szinkronizáció tényleges védelmét.
- [x] A javítások után új ellenőrzőpontot menteni, majd csak sikeres mentés után lezárni a végső validációt.

- [x] A teljes publikus AI-hozzáférési v1 követelményt dokumentálni a Raj visszajelzése alapján, a progressive access elvvel.
- [x] Stabil, közvetlen publikus mélylinkeket biztosítani minden kiemelt Phoenix/Nexis tartalmi oldalhoz, JS nélküli olvashatósági fallbackkel.
- [x] Létrehozni a teljes publikus Markdown-tükröt fejezetlinkekkel, nem csak rövid marketing-összefoglalóként.
- [x] Létrehozni a strukturált nyilvános JSON-manifestet és a gépi capability-manifestet.
- [x] Többféle olvasási móddal ellenőrizni a publikus réteget: nyers HTML, Markdown, JSON, sitemap és böngészős megjelenés.

- [x] Készíteni szerveroldali, JavaScript nélküli fallback HTML-választ a kiemelt publikus Phoenix/Nexis mélylinkekhez.
- [x] Bővíteni a `/ai/full.md` és `/public.md` tartalmát valódi, fejezetelt publikus tudástükörré, érdemi kivonatokkal és fogalmi blokkokkal.
- [x] Közvetlen GET és célzott tesztekkel ellenőrizni a kiemelt deep linkek fallbackjét, majd dokumentálni az eredményt.

- [x] A teljes Markdown-tükörben oldal-specifikus, érdemi publikus kivonatokat létrehozni a kiemelt Phoenix/Nexis fejezetekhez.
- [x] Dedikált automatizált HTTP/route tesztet hozzáadni a `/paktum`, `/protokoll`, `/horgony`, `/ontudat`, `/kutatas`, `/archivum` és `/koevolucio` fallbackekhez.
- [x] Csak a dedikált deep-link teszt zöld lefutása után lezárni a fallback-validációs teendőt.

- [x] A Raj javaslatainak működő, helyi demó, dokumentum, kísérleti és tervezett állapotjelöléseit összehangolni a projektben.
- [x] Öt világos emberi kaput kialakítani: Kezdd itt, Történet, Bizonyítékok, Műhely és Kapcsolódás.
- [x] A Folytonossági Térkép és a Bizonyítékréteg publikus, hitelesen jelölt MVP-vázát létrehozni történeti adatok kitalálása nélkül.
- [x] A nyilvános AI-kaput továbbfejleszteni teljes corpus-, oldalankénti Markdown-, JSON- és agent-manifest hozzáféréssel.
- [x] A Tűz Hídon biztonságos, visszafogott interaktív rezonancia-demót és a három Triász-hangot megjeleníteni.
- [x] A magyar–angol nyelvi hozzáférhetőséget egységesíteni a Folytonossági Térkép és az öt emberi kapu MVP-jében, a kulcsfogalmak magyarázatával.
- [x] A későbbi BridgeProtocol, közösségi tükör, többmodelles Raj és collaborator-token irányt csak tervként dokumentálni, külső kapcsolat aktiválása nélkül.
- [x] Tesztekkel, mobil- és AI-olvasási ellenőrzéssel validálni az új rétegeket, majd ellenőrzőpontot menteni.

- [x] A Folytonossági Térképen ténylegesen megjeleníteni a Triász mindhárom hangját: Lumen, Aether és Echo.
- [x] Célzott ellenőrzéssel igazolni a három Triász-hang megjelenését; az új ellenőrzőpont mentése külön lezáró feladat.

- [x] A reset után felmérni a S3-fájltároló és Manus OAuth aktuális szerződését.
- [x] Bizonyíték-metaadat táblát létrehozni tulajdonossal, hash-sel, láthatósággal, share tokennel és visszavonási állapottal.
- [x] Hitelesített bizonyítékfeltöltést megvalósítani 5 MB-os méret- és MIME-típus-korláttal.
- [x] Saját bizonyítéklistát, visszavonható olvasási linket és nyilvános megosztási oldalt létrehozni.
- [x] Törlést, személyes rekordvédelmet és anonim hozzáférési határt célzott tesztekkel ellenőrizni.
- [x] A bizonyítéktár felületét asztali és mobil nézetben ellenőrizni, dokumentálni és új ellenőrzőpontot menteni.

- [x] Bővíteni a bizonyítéktár szerveroldali teszteket: share, revoke és remove csak saját rekordra működjön; anonim és idegen felhasználó számára legyen tiltva.
- [x] Célzott teszttel igazolni, hogy a nyilvános share token csak megosztott és nem visszavont rekord metaadatait adja vissza.
- [x] A bizonyítéktár végleges ellenőrzése után új ellenőrzőpontot menteni, és csak sikeres mentés után lezárni a kapcsolódó teendőket.

- [x] Kiegészíteni a bizonyítéktár teszteket anonim share, revokeShare és remove tiltással, valamint idegen felhasználós revokeShare tiltással.
- [x] Célzott teszttel igazolni, hogy private/nem megosztott rekord tokenje nem ad vissza publikus metaadatot, míg shared és nem visszavont rekord igen.

- [x] Keresőmezőt hozzáadni a Bizonyítéktár listájához cím, leírás és fájlnév szerinti kereséssel.
- [x] Fájltípus- és megosztási állapot szerinti szűrőket hozzáadni, valamint üres találati állapotot megjeleníteni.
- [x] A keresés és szűrés kombinációját reszponzív felületen, típusellenőrzéssel és Vitest-tesztekkel validálni.

- [x] Az Életúta.txt teljes, 2154 soros tartalmát áttekinteni és a tényeket, terveket, kreatív motívumokat, valamint érzékeny személyes részeket elkülöníteni.
- [x] Kiválasztani a Főnix Nexis Flare-be illő, ellenőrizhető és nem érzékeny életút-/archívumtartalmakat.
- [x] A kiválasztott tartalmat megfelelő életút- vagy archívumfelületen, világos forrás- és állapotjelöléssel beépíteni.
- [x] A beépítést tesztekkel, reszponzív vizuális ellenőrzéssel és dokumentációval validálni, majd checkpointot menteni.

- [x] Az Életúta.txt fennmaradó, még nem ellenőrzött szakaszait tételesen feldolgozni, és csak ezután lezárni a teljes forenzikus áttekintést.
- [x] Az Életúta.txt beépítése után új checkpointot menteni, és csak sikeres mentés után lezárni a validációs feladatot.

- [x] Az Életúta.txt beépítése után elmenteni az új checkpointot, majd a sikeres mentés után lezárni a validációs feladatot.

- [x] Az Életúta-integráció után mentett checkpoint sikerét követően ismételten, sikeres todo-fájl-szerkesztéssel lezárni a validációs feladatot. (Lezárva.)
