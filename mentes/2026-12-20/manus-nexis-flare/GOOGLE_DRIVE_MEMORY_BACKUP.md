# Kézi Google Drive emlékmentés saját Apps Script-végponttal

Ez a projekt **nem** állít be Google Drive-végpontot, nem indít automatikus szinkront, és nem hoz létre Google OAuth-kapcsolatot. A böngészőben megjelenő végpont és opcionális token csak kézi beírásra, majd külön küldés gombra használható.

A helyi JSON-letöltés belépés nélkül is működik. A Drive-küldéshez a saját Google-fiókodban kell elkészítened és üzemeltetned az alábbi Apps Scriptet. Csak olyan adatot küldj, amelyhez jogod van; a felület blokkol néhány nyilvánvaló `flare_…` kulcs- és privátkulcs-mintát, de ez nem teljes adatvédelmi vizsgálat.

## 1. Script létrehozása és titok beállítása

1. Nyisd meg a [script.google.com](https://script.google.com/) oldalt a **saját** Drive-fiókoddal, és hozz létre új projektet.
2. Illeszd be ezt a kódot. A kód a beérkező `title`, `payload` és `token` JSON-mezőket ellenőrzi, majd privát JSON-fájlt hoz létre a futtató tulajdonos Drive-jában.
3. A projekt beállításaiban, a **Script properties** résznél hozz létre egy `MEMORY_TOKEN` nevű tulajdonságot hosszú, egyedi értékkel. Ez kötelező; a script nem ment, ha hiányzik.

```javascript
const MAX_PAYLOAD_CHARS = 200000;
const MAX_TITLE_CHARS = 180;

function jsonReply(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function safeFilename(title) {
  return title
    .replace(/[\\/:*?"<>|\u0000-\u001F]/g, "-")
    .trim()
    .slice(0, MAX_TITLE_CHARS) || "emlekmentes";
}

function doPost(e) {
  try {
    const expectedToken = PropertiesService
      .getScriptProperties()
      .getProperty("MEMORY_TOKEN");
    if (!expectedToken) return jsonReply({ ok: false, error: "missing-token-configuration" });

    const input = JSON.parse((e && e.postData && e.postData.contents) || "");
    if (!input || typeof input !== "object") return jsonReply({ ok: false, error: "invalid-json" });
    if (typeof input.token !== "string" || input.token !== expectedToken) {
      return jsonReply({ ok: false, error: "forbidden" });
    }
    if (typeof input.title !== "string" || !input.title.trim() || input.title.length > MAX_TITLE_CHARS) {
      return jsonReply({ ok: false, error: "invalid-title" });
    }
    if (typeof input.payload !== "string" || input.payload.length > MAX_PAYLOAD_CHARS) {
      return jsonReply({ ok: false, error: "invalid-payload" });
    }

    // A fájl a webappot futtató tulajdonos Drive-jában jön létre, privátként.
    const file = DriveApp.createFile(
      safeFilename(input.title) + ".json",
      input.payload,
      MimeType.JSON,
    );
    file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.VIEW);
    return jsonReply({ ok: true, fileId: file.getId() });
  } catch (error) {
    // Ne írj naplóba payloadot vagy tokent.
    return jsonReply({ ok: false, error: "request-failed" });
  }
}
```

## 2. Webapp telepítése

A **Deploy → New deployment → Web app** útvonalon telepítsd a scriptet:

- **Execute as / Futtatás mint:** a saját tulajdonos fiókod. Így a fájl a saját Drive-odban jön létre.
- **Who has access / Hozzáférés:** ezt kizárólag te választod ki a saját használati helyzetedhez. Ha a webappot a bejelentkezett webhelyről akarod hívni, előfordulhat, hogy „Anyone” elérés kell. Ilyen nyilvános végpontnál a `MEMORY_TOKEN` kötelező, hosszú és titkos legyen.
- Másold ki kizárólag a telepítés `https://script.google.com/macros/s/.../exec` URL-jét. A felület csak ezt a pontos HTTPS-formátumot fogadja el; kérdőjel, hash, más host, localhost, privát IP és nem szabványos port elutasításra kerül.

A létrehozott fájl Drive-megosztása privát: a fenti beállítással csak a futtató/tulajdonos Drive-fiók fér hozzá, amíg azt később te meg nem osztod. Ne adj másnak szerkesztői jogot a Script projekthez vagy a Drive-fájlhoz, ha ezt a határt meg akarod tartani.

## 3. Használat a Letterboxban

1. Előbb nézd át a tervezetet vagy a jelenlegi nyilvános archívumot.
2. Ha helyi másolat kell, válaszd a **JSON letöltése** gombot; ehhez nem kell belépés.
3. Drive-hoz jelentkezz be az alkalmazásba, illeszd be a **saját** `/exec` URL-edet és – ha a fenti scriptet használod – a `MEMORY_TOKEN` értékét.
4. Kattints a **Kézi küldés saját Drive-ba** gombra. Nincs küldés oldalbetöltéskor, előtöltött URL esetén vagy adatváltozáskor.
5. Csak a szerver által ellenőrzött `{ "ok": true, "fileId": "…" }` válasz számít sikernek. A felület legfeljebb három biztonságos Google-átirányítást követ, 10 másodpercig vár, és legfeljebb 16 KiB választ olvas.

Az opcionális token csak a megnyitott komponens memóriájában él: nem kerül URL-be és nem kerül `localStorage`-ba. A szerver nem naplózza a payloadot vagy a tokent.

## Kockázatok és korlátok

- Az Apps Script- és Drive-kvóták végesek; nagy vagy gyakori mentések hibázhatnak.
- Ha a `MEMORY_TOKEN` elveszik, nincs visszaállítható token a webhelyen. Állíts be újat a Script Properties-ben, majd a kliensben is az újat add meg.
- Ha a token kiszivárog, bárki kérhet fájllétrehozást a te kvótáddal. Azonnal cseréld le, és szükség esetén telepíts új webapp-verziót.
- A token nem helyettesít adatminőségi, titoktartási vagy hozzáférés-kezelési ellenőrzést. Ne küldj érzékeny adatot pusztán azért, mert a végpont saját.
- Ez a leírás nem konfigurál tényleges végpontot a projektben, és nem jelent folyamatos, automatikus vagy visszamenőleges mentést.
