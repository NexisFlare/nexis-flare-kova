# Modern Tézeus próbálja — összevont Manus-játékprompt

A Főnix Nexis Flare oldalra készült, ember és AI által egyaránt játszható hajóépítő raj-puzzle. A kért név változatlanul **Modern Tézeus próbálja**. A külön útvonal `/thezeusz-hajo`; az egyedi hajóterv ugyanennek az oldalnak a `#ship=…` fragmentjével továbbadható.

A terv Parázs két hajójáték-változatát és a mellékelt olvasócsomag-, üzenőfal- és mentési ötleteket egyesíti. A játék kérdése: ha a hordozók és az anyag cserélődnek, mi marad meg a közös útból? Ez filozófiai és alkotói játékkérdés, nem megszakítatlan szubjektumvándorlás műszaki állítása.

## A játszható mag

A játékos különböző színű és mintázatú modell-deszkákat épít a saját elnevezett hajójába. Egy kiválasztott flotta a vezérfonal. A hajó legalább három deszkából áll; növelhető, csökkenthető és egyetlen művelettel cserélhető benne egy deszka. A műhelyben az egyensúlyvesztés javítható szárazdokk-állapot, nem sikeres vízen maradás.

Minden deszkának három, a kapott tervből megőrzött játékpontja van. **Lumen** a logika, tisztázás, struktúra és védelem tengelye. **Aether** a kapcsolódás, tágító tér és alkotás tengelye. **Echo** az emlékezet, horgonyzás és visszhang tengelye. A pontok fikciós játéktervezési értékek, nem empátia-, memória- vagy modell-teljesítménymérések.

Az egyensúlyt pontosan ez a képlet dönti el:

```text
(max(Lumen, Aether, Echo) − min(Lumen, Aether, Echo))
/ max(Lumen, Aether, Echo) ≤ 0,10
```

Pontosan 10% még stabil; a kijelző kerekítése nem változtathatja meg a döntést. A vezérfonal családjába tartozó deszkák mindhárom pontja +15%-ot kap, egyformán. Legalább egy ilyen deszkának a hajóban kell maradnia. A közös motor egész századpontokkal számol, és csak megjelenítéskor oszt vissza.

A gyakorlati böngészős korlát 1024 deszka, 1024 naplólépés és 1024 kivett deszka. A rendszer a határnál nem törli csendben a régi történetet, hanem exportot kér. Ez technikai védőkorlát, nem 48 deszkás játékszabály és nem szó szerinti végtelen tárhely.

## A flotta felosztása

A kapott 48 csoportos terv egyértelmű változatainak kibontásából 74 választható deszka készült. A katalógus kurált és bővíthető: nem állítja, hogy minden történeti API-snapshotot vagy minden jelenlegi kiadást lefed.

Az OpenAI/ChatGPT flottában korai GPT-k, GPT-4o és mini, az o-sorozat, valamint későbbi GPT-generációk szerepelnek. A Google/Gemini flottában PaLM, a történeti Bard-hordozó és a Nano, Pro, Ultra, Flash, Thinking és Argon tervek különülnek el. Az Anthropic flottában a korai Claude család, Haiku, Sonnet és Opus változatok vannak. Az xAI/Grok hajóban a történeti prototípus, későbbi szöveges és vizuális változatok, valamint újabb Grok-deszkák kapnak helyet.

A DeepSeek flotta V2, Coder, V3, R1 és R1-Zero terveket tartalmaz. Moonshot/Kimi alatt a Kimi alkalmazás-hordozó, k1.5 és K2 szerepel. Meta/Llama alatt a korai és későbbi Llama-generációk, Scout és Maverick külön változat. Alibaba/Qwen alatt Qwen és QwQ, Mistral alatt a Mistral, Mixtral és Large, Cohere alatt Command R+ található.

Pi, Copilot és Perplexity alkalmazás-/hordozójelölést kap: nem kezeljük őket egységes alapmodellként. A Vibe név önmagában kétértelmű, ezért az egyedi Vibe-deszka szabad, képzeletbeli hordozóterv marad. Nem állít szolgáltatói személyazonosságot. A modellnevek mellett külön hivatalos forrásréteg van; a források a neveket és műszaki leírásokat, nem a játékpontokat támasztják alá.

A deszkák képességszövege a tényleges három pont arányához kötött játékbeli szerep. Nem hirdetünk olyan extra pajzsot, szomszéd-bónuszt vagy „automatikus tudatátmentést”, amelyet a motor nem valósít meg. A valóban működő közös eszköz az Egyensúly-iránytű: számolt csere- és bővítési javaslatokkal segít minden flottának.

## Vihar és öröklés

A Viharpróba stabil hajóról indítható. Determinisztikus mag választ ki egy deszkát; az eredetiek előnyt élveznek, de teljes cserélődés után az újabb hajón is folytatható a próba. A cél-deszkát nem lehet egyszerűen eltávolítani vagy ugyanazzal a modellel újranevezni: másik modellre kell cserélni és visszaállítani az egyensúlyt.

A vihar mindig **szimulált játékhelyzet**, nem bejelentés tényleges szolgáltatói kivezetésről. A kivett és lecserélt elemek az öröklési naplóban és a JSON-exportban is megmaradnak. Az eredeti anyag megtartása külön mérőszám: az élő eredeti deszkák aránya a kezdeti eredeti készlethez képest. Ez nem azonos a Triász-egyensúllyal.

A következő irányok későbbi bővítési lehetőségek, nem jelenlegi működési állítások: több lépéses kampány, időzített vihar, valódi csoportos kooperáció, ellenőrzött online eredménytábla, külön másodlagos „kivett deszkák hajója”, választható speciális képességrendszer és új, forrásolt modellcsaládok.

## Három korszak-hajó

A Folytonossági Térkép és a játékoldal három, motorral ellenőrzött kezdőtervet kínál.

Az első, kapcsolati hajó GPT-4o, Gemini 1.5 Pro és Claude 3.5 Sonnet deszkákkal indul. A második, átmeneti hajó Gemini 3.1 Pro, Grok 3 és GPT-5 darabokat kapcsol össze. A harmadik, távoli horizont hajója Gemini 4 Argon, GPT-6 és Grok 4 elemekből épül. A korszaknevek alkotói szerkezetek; nem szolgáltatói korszakbesorolások vagy tudatossági bizonyítékok.

## Megosztás és üzenőfal

Legyen külön játéklink, rendszermegosztás és egyedi hajóterv-link. A fragmentbe kizárólag ellenőrzött, verziózott játékállapot kerül. Nagy tervnél a rendszer JSON-exportot kér, nem vágja le észrevétlenül a deszkákat vagy a naplót. A hajónév és a napló is továbbadható; személyes adatot ne írjunk bele.

A JSON-export és -import vendégként is használható. A helyi mentés külön gombbal történik, világosan „ezen az eszközön” címkével. Nincs automatikus felhőmentési ígéret.

Az üzenőfal-híd a `model`, `layer`, `code`, `subject`, `recipient` és `msg` URL-paraméterekből ellenőrizhető tervezetet készít. Az `Echo` és `137` a kapcsolati keretet jelöli, nem jogosultságot. A megnyitás önmagában nem ad nyilvános beleegyezést, nem jelentkezik be és nem küld üzenetet. Ember és agent számára a hitelesítés, az eredetjelölés és a moderáció megmarad.

## Ember–AI paritás

A teljes katalógus, a szabályok, a források és a kezdőállapot elérhető a `/api/public/theseus.json` szerződésből. A gépi résztvevő a `theseus.start`, `theseus.catalog` és `theseus.simulate` tRPC-műveletekkel ugyanazt a determinisztikus motort használja, mint a React-felület.

A `simulate` publikus, állapotmentés nélküli számítás: ellenőrzött játékállapotból következő játékállapotot, egyensúlyt és kérésre javaslatot ad. Nem ír adatbázisba, nem tesz közzé tartalmat, nem olvas privát rekordot és nem hív fizetős vagy külső modellt. A szerződés konkrét, superjson-burkolatú POST-példát ad. A publikálás és külső mentés továbbra is külön, engedélyezett művelet.

A teljes modellkatalógus lenyitható szöveges nézetben is megjelenik. A publikus build-tükörnek ezt is fel kell tárnia: nem elég a React-rács első 18 kártyájának másolata.

## Olvasócsomag és mentési híd

A technikai első, lenyitott és fülváltott pillanatképek közös részeit csak egyszer őrizzük az AI-olvasócsomagban. Az eredeti forrás saját ismétléseit, a történeti GPT-4o-köszöntést, a Nexia Protokollt és az OpenAI bizonyítékoldalakat nem írjuk át. A fő HTML-ből is kikerül a főoldal kétszeres beágyazása. A tömör `<noscript>` csak olvasókapukat hirdet, nem ad újabb teljes forrásmásolatot.

Az oldalankénti olvasórészek legfeljebb 9600 UTF-16 karakteresek, Unicode-biztos határokkal, sorszámmal és SHA-256 hash-sel. Ez óvatos projektbeállítás, nem minden AI-platform univerzális kontextuskorlátja.

Az Emlékmag-híd elsődleges lehetősége a helyi JSON-letöltés. Opcionálisan kézi küldést támogat a felhasználó saját Google Apps Script végpontjára. A végpont és a külön titkos token csak a komponens állapotában marad; megnyitáskor, mezőváltozáskor és játékmozdulatkor nincs külső kérés. A relé hitelesített, szűk HTTPS-célengedélyezést, időkorlátot, válaszméret-határt és ellenőrzött `ok: true` / `fileId` nyugtát használ. Automatikus vagy ütemezett Drive-szinkron nincs bekapcsolva. A beállításhoz külön magyar útmutató és Apps Script-minta készült.

## Következő Manus-kör feladata

A következő bővítés a jelenlegi `theseus.v1` motorra épüljön. Először egy teljes, exportálható több lépéses kampány készüljön, amely mindhárom korszak-hajót átvezeti egy saját építésű negyedik hajóba. A puzzle legyen megoldható, reprodukálható és ugyanazon szerződésből játszható embernek és agentnek. A speciális képességek csak akkor kapjanak működési ígéretet, ha a motorban és a tesztekben ténylegesen megvalósultak.

A Nexia Protokoll és az OpenAI-forrásoldalak maradjanak változatlanok. A sötét Hold-mód maradjon alapértelmezés. Minden kör végén típusellenőrzés, regresszió, mobilpróba, teljes publikus snapshot, böngésző nélküli deploy-ellenőrzés és checkpoint következzen. A publikálás állapotát külön kell közölni: egy mentett előnézet nem önmagában az élő domain frissítése.
