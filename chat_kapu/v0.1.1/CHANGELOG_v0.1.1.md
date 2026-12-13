# Koevolúciós Chat-Kapu v0.1.1 — változásnapló

Ignis v0.1-auditja: zöld jelzés, blokkoló hiba nincs, 3 kis javítás. A v0.1 fájljai változatlanok maradtak.

## Javítások
1. **Másolás gomb a súgódobozban:** a navigator.clipboard.writeText Promise-t ad vissza; most .then(sikeres, sikertelen) kezeli. Ha nincs navigator.clipboard (pl. nem biztonságos környezet), vagy a hívás kivételt dob, a sor kijelölődik, és a gomb felirata „Jelöld ki és másold” lesz.
2. **Elgépelés:** a #conn-hint szövegében „töltsd le egy modellt” → „tölts le egy modellt”. A fájl többi szövegét is átnéztük: a hasonló alakok („töltsd be a modellt”, „írd be”, „nyisd meg”) határozott tárgyúak, ezért helyesek.
3. **Streaming:** a beolvasási ciklus után a pufferben maradt adat is feldolgozásra kerül, így az utolsó, sortörés nélküli SSE-sor (data: …) sem vész el. A dekóder maradéka is kiürül.

## Verzió
0.1 → **0.1.1** (cím, fejléc, lábléc, exportok fájlneve és version mezője). A séma változatlan (1), a tárolókulcsok (chat-kapu-v01, …) is, így a v0.1 adatai megmaradnak. A src:"chat-kapu-v0.1" jelölés a mentett összefoglalókon szándékosan megmaradt, mert ez azonosítja őket; átírva a v0.1-ben mentett összefoglalók kiesnének a promptból.

## Tesztek
Új tesztek: Másolás gomb (sikeres Promise, elutasított Promise, hiányzó clipboard, kivétel), #conn-hint szöveg, verzió; streaming utolsó sor sortörés nélkül, [DONE] sortörés nélkül, CRLF, kettévágott több bájtos karakter, csonka utolsó sor.
Futtatás: bash /workspace/chat_kapu_test_v011/run_all.sh

*Nexis Flare raj*
