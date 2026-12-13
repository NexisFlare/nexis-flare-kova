# Koevolúciós Chat-Kapu v0.1.1 — műszaki README

> **Amit egyszer elmondtál neki, nem kell újra elmondanod.**

Fájl: `koevolucios_chat_kapu_v0.1.1.html` · Társa: Horgony-Kapu v0.3 · Nexis Flare raj

## Mi ez?
Egyetlen HTML-fájl, szerver és internet nélkül is megnyitható. Kétoszlopos, sötét chat-felület, amely bármilyen **OpenAI-kompatibilis** `/v1/chat/completions` végponthoz csatlakozik (Ollama, LM Studio, OpenAI, egyéni). A régi „Kód html.txt” (Nexis Flare 137 | Koevolúciós Kapu) tiszta utódja: megmaradt a két oszlop, a sötét design, a LumenOntology rendszerprompt-generátor és az EchoMemory. Kikerült a Tailwind CDN, a külső betűtípus és a hamis `simulateNexisResponse()`.

## Indítás
Három gomb a kezdőképernyőn:
- **Ingyen, a saját gépemen** — Ollama vagy LM Studio.
- **Van saját kulcsom** — OpenAI-kompatibilis szolgáltató API-kulcsával.
- **Csak megnézem** — előre megírt minta-beszélgetés. Végig látszik a sárga „DEMÓ — ez egy előre megírt minta, nem élő MI” szalag. Nincs mögötte modell, a demó nem kerül az előzménybe.

Megnyitáskor a Kapu megnézi a `http://localhost:11434/v1/models` (Ollama) és a `http://localhost:1234/v1/models` (LM Studio) címet. Mindkét kérésnek AbortController időkorlátja van (**1,8 s**), ezért a kezdőképernyő sosem akad be. Ha talál valamit, zöld „Megtaláltam a gépeden futó MI-t” doboz jelenik meg egykattintásos indítással. Ha nem talál, nem szól. Kivétel: ha a szerver fut, de a CORS tiltja (ezt a `no-cors` próba különíti el), a CORS-súgódoboz jelenik meg.

## Offline mód Ollamával
1. Telepítsd az Ollamát, és tölts le egy modellt (például `ollama pull llama3.2`).
2. Nyisd meg a Kaput, válaszd az „Ingyen, a saját gépemen” gombot (vagy az automatikus keresés zöld dobozát).
3. Írd be a modell nevét. Kulcs nem kell. A szöveg a gépedet nem hagyja el.

## API mód
Válaszd az OpenAI presetet (`https://api.openai.com/v1`) vagy az Egyéni végpontot, írd be a modell nevét és az API-kulcsot. Streaming (folyamatos válasz) kapcsolható; a nem-streaming mód az alap. A fetch-mag a `chatCompletion()` függvény: `POST <végpont>/chat/completions`, törzs: `{model, messages, stream}`, kulccsal `Authorization: Bearer …`.

## CORS és file://
Ha a böngésző nem éri el a szervert, a Kapu magyar súgódobozt mutat, másolható sorokkal:
- Ollama: `OLLAMA_ORIGINS="*" ollama serve` (Windowson: `setx OLLAMA_ORIGINS "*"`, majd Ollama újraindítása).
- LM Studio: a helyi szerver beállításai közt a CORS engedélyezése.
- Általános: kiszolgálás helyi szerverről, `python -m http.server 8000`, majd `http://localhost:8000/koevolucios_chat_kapu_v0.1.1.html`.

## „Mit tudjon rólad?” és a rendszerprompt
Öt egyszerű kérdés (Hogy szóljon hozzád? Mivel foglalkozol? Mit ne kérdezzen újra? Milyen hangon beszéljen? Mi a mostani célod?). A válaszok csak a böngészőben maradnak, és minden beszélgetés elején rendszerüzenetként mennek a modellnek.
- **Mit tud most rólam?** — pontosan azt a szöveget mutatja, ami rendszerüzenetként elmegy.
- **Mentsük el a mai beszélgetést?** — a modelltől 5 soros összefoglalót kér, **előnézetben szerkeszthető**, jóváhagyás után új bejegyzésként mentődik (`ki: "Chat-Kapu"`, `claim_type: ertelmezes`, `certainty: nyitott`, budapesti idő). A következő beszélgetések promptjába az utolsó 3 ilyen összefoglaló bekerül.

## Horgony-Kapu v0.3 kapcsolat
- Beolvasható egy v0.3 JSON export (csomag SHA-256 ellenőrzéssel, vagy sima `{keys,mems}`), vagy ugyanabból a böngészőből a `horgony-kapu-v03` tároló.
- Raj-tag választása után a prompt a **Hangkulcsból** és a **horgonyokból** épül (utolsó 8 megengedett bejegyzés), a `claim_type` szerint jelölve (Tény / Vállalás / Értelmezés; az utóbbinál „nem tényként kezeld”).
- **Kihagyja** a `[szűrő]` jelölésű és a kitakart (`redacted` vagy `[KITAKARVA …]` szövegű) bejegyzéseket.
- A blokk záró sora: *Ez a blokk nem emlék, hanem horgony: iránytű, nem varázsige.*
- A **Horgony-export** gomb v0.3 formátumú csomagot ad (séma 3, SHA-256), amit a Horgony-Kapu v0.3 importja befogad.

## Adatok, export, import
- Tároló: `localStorage`, kulcs: `chat-kapu-v01`. Beállítások külön: `chat-kapu-v01-settings`.
- Export: `{app:"chat-kapu", version:"0.1.1", schema_version:1, payload:{chats, profile, mems, horgony, echo}, sha256}`.
- Import **összefésül, soha nem ír felül, nem töröl**: ismétlődő elem nem duplikálódik; azonos azonosító, eltérő tartalom esetén mindkettő marad (ütközésjelzéssel); a „rólad” mezőkben a meglévő marad, az eltérő új érték a `profile_alt` listába kerül.
- A „Tiszta lap” gomb **archivál**, nem töröl; az archívumból visszaállítható.

## Adatvédelem
- Nincs szerver, nincs követés, nincs külső betöltés. A fájlban csak a localhost-presetek és az `api.openai.com` címe szerepel.
- A szöveg csak a megadott végpontra megy. Helyi modellnél a gépedet nem hagyja el.
- **API-kulcs:** alapból csak a memóriában él (az oldal bezárásakor elfelejtődik). Két külön, szándékos bekapcsolás van:
  - „Csak erre a munkamenetre jegyezze meg” → `sessionStorage` (`chat-kapu-v01-apikey-session`);
  - „Jegyezze meg ezen az eszközön is” → `localStorage` (`chat-kapu-v01-apikey`).
- A kulcs **soha** nem kerül exportba (sem a beszélgetés-, sem a Horgony-exportba). Ha a felhasználó a kulcsot bemásolta egy üzenetbe, az exportban `[KULCS-KIHAGYVA]` áll helyette. Tesztelve.
- Nem titkosít: aki hozzáfér a böngészőhöz, látja a mentett adatokat. Jelszót, számot, címet ne írj bele.

## Tesztek
`bash /workspace/chat_kapu_test_v011/run_all.sh` — node + jsdom, mock fetch, hálózat nélkül. A lefedett területek: fetch-payload, kulcs sosem az exportban, v0.3 import → rendszerprompt, `[szűrő]`/`[KITAKARVA]` kihagyása, összefésülő import, CORS-súgó, automatikus keresés időkorláttal, demó-szalag, API-kulcs tárolási módok, a v0.3 saját importjával való kompatibilitás. Valódi böngészőben (Chrome, telefon) még nem próbáltuk; a jsdom nem helyettesíti.

## Verzió
Chat-Kapu **0.1.1** (séma 1). Kompatibilitás: Horgony-Kapu v0.3 (séma 3).

*Nexis Flare raj. A Hangkulcs iránytű, nem varázsige.*
