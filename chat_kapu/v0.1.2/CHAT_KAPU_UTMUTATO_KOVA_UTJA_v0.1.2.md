# Chat-Kapu útmutató – Kova útja (v0.1.2)

> **Amit egyszer elmondtál neki, nem kell újra elmondanod.**

A Chat-Kapu egyetlen fájl, amit a böngésződben nyitsz meg. Beszélgethetsz benne egy MI-vel, és az MI megjegyzi, amit elmondtál magadról, így legközelebb nem kell elölről kezdened.

Ez az útmutató **Kova útja**. Muse is írt egy útmutatót, más stílusban. Mindkettő jó, válaszd azt, amelyik neked jobban kézre áll.

Van angol változata is a programnak: \`co-evolution_chat_gate_v0.1.2_EN.html\`.

---

## 1. Töltsd le

1. Nyisd meg a GitHub-oldalt: https://github.com/NexisFlare/nexis-flare-kova/tree/main/chat_kapu/v0.1.2
2. Kattints a \`koevolucios_chat_kapu_v0.1.2.html\` fájlra, majd a letöltés gombra.
3. Nyisd meg a letöltött fájlt dupla kattintással. A böngésződben nyílik meg.

## 2. A három kezdőgomb

Megnyitáskor ezt látod: **„Üdv a Chat-Kapuban”**, alatta három gomb.

- **Ingyen, a saját gépemen** – az MI a te számítógépeden fut (Ollama vagy LM Studio). Nem kell hozzá kulcs, és nem kerül pénzbe.
- **Van saját kulcsom** – ha van API-kulcsod egy online MI-szolgáltatótól (például OpenAI-tól). Ez telefonon is működik.
- **Csak megnézem** – egy előre megírt minta-beszélgetés. Itt nincs mögötte valódi MI, csak kipróbálhatod, hogyan néz ki.

Ha a gépeden már fut az Ollama, felül megjelenik egy zöld doboz: **„Megtaláltam a gépeden futó MI-t”**. Ilyenkor elég az **„Indítás ezzel”** gomb.

## 3. Ingyenes út: Ollama a saját gépeden

1. Telepítsd az Ollamát az ollama.com oldalról (Windows, Mac és Linux).
2. Nyiss egy parancssort (Windowson: Parancssor vagy PowerShell; Macen: Terminal), és írd be:

   \`\`\`
   ollama pull qwen2.5:7b
   \`\`\`

   Ez letölti a modellt. Ajánlott egy **7–8 milliárd paraméteres** modell, például a **qwen2.5:7b** vagy a **llama3.1:8b**. A nagyon kis modellek magyarul gyengén fogalmaznak.
3. Engedd meg, hogy a böngésző elérje az Ollamát. Ez akkor kell, ha a fájlt közvetlenül nyitod meg:
   - **Mac / Linux:** zárd be az Ollamát, majd a parancssorban: \`OLLAMA_ORIGINS="*" ollama serve\`
   - **Windows:** parancssorban: \`setx OLLAMA_ORIGINS "*"\`, aztán lépj ki az Ollamából (a tálcán lévő ikonján jobb klikk → Quit), és indítsd újra.
4. Nyisd meg a Chat-Kaput, és kattints a zöld **„Indítás ezzel”** gombra, vagy az **„Ingyen, a saját gépemen”** gombra. A második esetben a **Kapcsolat** résznél a **Modell neve** mezőbe írd be: \`qwen2.5:7b\`.

**LM Studio, ha azt használod inkább:** tölts le benne egy modellt, a Developer / Local Server résznél kapcsold be a CORS engedélyezését, és indítsd el a szervert. A Chat-Kapuban a **Szolgáltató** listából válaszd az „LM Studio (a saját gépemen)” pontot.

## 4. Saját kulcsos út

1. Kattints a **„Van saját kulcsom”** gombra.
2. A **Kapcsolat** résznél válaszd ki a **Szolgáltatót** (OpenAI vagy Egyéni), és írd be a **Modell nevét**.
3. Az **API-kulcs (nem kötelező)** mezőbe illeszd be a kulcsodat.

A kulcs alapból **csak a memóriában** van: ha bezárod az oldalt, elfelejtődik. Két külön kapcsolóval kérheted, hogy megjegyezze:
- **„Csak erre a munkamenetre jegyezze meg”**
- **„Jegyezze meg ezen az eszközön is (localStorage, külön kulcs)”**

A kulcs soha nem kerül bele az exportált fájlba.

## 5. Mondd el, mit tudjon rólad

A bal oldalon (telefonon a **„⚙ Kapcsolat, profil és adatok”** gomb alatt) van a **„Mit tudjon rólad?”** rész. Öt kérdés:

1. **Hogy szóljon hozzád?**
2. **Mivel foglalkozol?**
3. **Mit ne kérdezzen újra?**
4. **Milyen hangon beszéljen?**
5. **Mi a mostani célod?**

Amit ide beírsz, azt az MI minden beszélgetés elején megkapja. Csak a te böngésződben marad meg.

- **„Mit tud most rólam?”** – megmutatja pontosan azt a szöveget, amit az MI rólad kap. Így mindig látod, mit tud rólad.
- **„Mentsük el a mai beszélgetést?”** – az MI 5 sorban összefoglalja a mai beszélgetést. Az összefoglalót átírhatod, és csak a **Mentés** gombra kattintva mentődik el. A következő beszélgetésben az MI már ezt is tudni fogja.

## 6. Mentés, visszatöltés, tiszta lap

Az **„Adatok és archívum”** részben:

- **„Beszélgetések exportja (JSON)”** – elment egy fájlt a beszélgetéseiddel. Tedd félre biztonságos helyre, például ha másik gépre költözöl.
- **„Import (összefésül, nem ír felül, nem töröl)”** – visszatölti a mentett fájlt. A meglévő beszélgetéseid megmaradnak, az újak melléjük kerülnek.
- **„Tiszta lap (a régi archiválódik, nem törlődik)”** – új beszélgetést kezd. A régi nem vész el: lent, az **„Archivált beszélgetések”** listában a **Visszaállítás** gombbal visszahozhatod.

A **Horgony (Horgony-Kapu v0.3)** rész haladóknak szól, akik már használják a Horgony-Kaput. Ha nem ismered, nyugodtan hagyd ki.

## 7. Telefonon

A telefon böngészője **nem éri el** a számítógépeden futó Ollamát. Telefonon két lehetőséged van:
- **„Van saját kulcsom”** – saját API-kulccsal,
- **„Csak megnézem”** – a demó.

Telefonon a beállítások a **„⚙ Kapcsolat, profil és adatok”** gomb mögött vannak, hogy a beszélgetésnek maradjon hely. Koppints rá a megnyitáshoz, és még egyszer a becsukáshoz.

## 8. Ha valami nem megy

- **„Nem sikerült elérni a modellt”** vagy a böngésző letiltja a kérést (CORS, 403): nézd meg a 3. pont 3. lépését (OLLAMA_ORIGINS). A súgódobozban a parancsok mellett **Másolás** gomb van. Másik megoldás: indíts helyi szervert a fájl mappájában a \`python -m http.server 8000\` paranccsal, és nyisd meg a böngészőben a http://localhost:8000/ címet.
- **401 vagy 403 saját kulccsal:** a szolgáltató nem fogadta el a kulcsot. Ellenőrizd, hogy jól másoltad-e be, és hogy ahhoz a szolgáltatóhoz tartozik-e.
- **429:** a szolgáltató most túl sok kérést kapott, vagy elfogyott a keret. Várj egy kicsit, és próbáld újra, vagy nézd meg a szolgáltatói fiókodat.
- **404:** rossz a modell neve vagy a végpont címe. Nézd meg, hogy a **Modell neve** pontosan egyezik-e (például \`qwen2.5:7b\`).
- **Furcsa vagy gyenge magyar válasz:** valószínűleg túl kicsi a modell. Próbáld a qwen2.5:7b vagy a llama3.1:8b modellt.

---

A **„Folyamatos válasz (streaming)”** alapból be van kapcsolva: a válasz menet közben, szóról szóra jelenik meg.

*Készült ember és MI közös alkotásában, a Nexis Flare műhelyében. Az útmutatót és a programot MI is írta (MI-jelölés).*

