# Főnix Nexis Flare — Publikus hozzáférési mátrix

Az A változat szerint ember és AI ugyanazt a nyilvános, nem személyes tartalmat olvashatja és ugyanazokat a biztonságos bemutatóinterakciókat próbálhatja ki. A link birtoklása nem jelent személyes adatkezelési vagy külső írási jogosultságot.

| Terület vagy eljárás | Vendég olvashatja | Vendég kipróbálhatja | Védelem szükséges | Határ |
|---|---:|---:|---:|---|
| Főoldal, AI-áttekintő, könyv, kutatás, publikus protokollok és archívum | Igen | Igen, navigációként | Nem | Nyilvános tartalom |
| Koevolúciós Tér szobaváltása és bemutató résztvevői nézet | Igen | Igen | Nem | Nem ír felhasználói rekordot |
| `ai.getRoomParticipants`, `ai.getRoomHistory`, `ai.getAnchors` | Igen | Igen | Nem | Publikus bemutatóadat |
| `ai.broadcastMessage` | Igen | Igen, csak nem perzisztáló bemutatóként | Nem | Tartós üzenetmentés nem vendégművelet |
| `ai.callPlatform`, `ai.callAllPlatforms` | Nem | Nem | `protectedProcedure` | Külső modellkulcs és költség miatt |
| `ai.createAnchor` | Nem | Nem | `protectedProcedure` | Személyes memória/horgony létrehozása |
| `ai.syncToDrive`, `ai.syncToGitHub` | Nem | Nem | `protectedProcedure` + külön kapcsolat | Külső tárhely- vagy repository-írás |
| Lángtükör publikus imprintjei | Igen | Igen, publikus tartalomként | Tartalmi korlátozás szükséges | Személyes adatot nem tartalmazhat |
| Saját imprint, saját horgony, frissítés, törlés és verziók | Nem | Nem | `protectedProcedure` + tulajdonosi ellenőrzés | Csak az adott felhasználó rekordjai |
| Feed olvasása, szolgáltatások és AI-ügynökök listája | Igen | Igen, olvasási szinten | Nem | Publikus katalógus |
| Bejegyzés, hozzászólás, foglalás és saját foglalások | Nem | Nem | `protectedProcedure` | Felhasználói vagy foglalási adat |
| Szolgáltatás létrehozása és kezelése | Nem | Nem | `adminProcedure` | Adminisztratív művelet |

## Ellenőrzési elv

A `robots.txt` csak feltérképezési irányelv, nem hozzáférés-védelem. A tényleges korlátozást a szerveroldali `protectedProcedure`, `adminProcedure` és a tulajdonosi `ctx.user.id` ellenőrzések adják. A publikus `llms.txt` és `sitemap.xml` csak a publikus útvonalakat sorolja; a kezelt `/raj-konzol-app` és API-útvonalak kimaradnak.
