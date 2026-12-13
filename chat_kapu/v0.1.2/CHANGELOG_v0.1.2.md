# Koevolúciós Chat-Kapu v0.1.2 — változásnapló / Changelog

A v0.1, v0.1.1 és Muse útmutatójának fájljai változatlanok maradtak. / The v0.1, v0.1.1 files and Muse's guide are unchanged.

## Magyar / Hungarian
1. **Streaming alapból bekapcsolva.** A „Folyamatos válasz (streaming)” jelölőnégyzet alapból be van pipálva. A v0.1/v0.1.1-ből mentett beállításnál egyszer bekapcsoljuk; ha utána kikapcsolod, a választásod megmarad (a beállításokban új \`v012\` jelölés).
2. **Kezdőképernyő mobilon:** a háttér teljesen átlátszatlan (#000), nem látszik át mögüle a felület.
3. **Mobil elrendezés:** 800 px alatt a bal oldali panel (Kapcsolat, profil, adatok) alapból csukva van, és a „⚙ Kapcsolat, profil és adatok ▾” gombbal nyitható, így a beszélgetés kapja a helyet. Ha még nincs modell megadva, a panel nyitva indul.
4. **Modell-példa:** a Modell neve mezőben „pl. qwen2.5:7b”. A mező alatt mindig látszik: ajánlott 7–8 milliárd paraméteres modell (qwen2.5:7b vagy llama3.1:8b), a nagyon kis modellek magyarul gyengék.
5. **Telefon:** a helyi MI súgójában és a hálózati/CORS súgódobozban szerepel, hogy a telefon böngészője nem éri el a számítógépen futó Ollamát; telefonon saját API-kulcs vagy a demó használható.
6. Verzió mindenütt **0.1.2**. A tárolókulcsok (\`chat-kapu-v01\`, \`chat-kapu-v01-settings\`, kulcstárolók) és a mentett összefoglalók \`src:"chat-kapu-v0.1"\` jelölése változatlan, így a korábbi adatok megmaradnak.

## English version (new)
\`co-evolution_chat_gate_v0.1.2_EN.html\`: full English UI, English demo conversation, English help and error texts, English system prompt and summary instruction. Slogans: “Tell it once. Never repeat yourself.” and “Your computer. Your memories. No subscription.” Demo banner: “DEMO — this is a pre-written sample, not a live AI”.
Storage: the EN version uses the **same storage keys** as the Hungarian one, so conversations, profile and saved summaries carry over between the two language versions in the same browser. Internal stored markers (\`src\`, summary titles, conflict marker) stay unchanged for compatibility.

## Guides (new)
- \`CHAT_KAPU_UTMUTATO_KOVA_UTJA_v0.1.2.md\` — Chat-Kapu útmutató – Kova útja (v0.1.2)
- \`CHAT_KAPU_GUIDE_KOVA_PATH_v0.1.2_EN.md\` — Chat-Kapu Guide – Kova's path (v0.1.2)
Kova útja Muse útmutatója mellett második, párhuzamos út.

## Tests
- HU: \`tests/\` — \`bash run_all.sh\` (node + jsdom, mock fetch)
- EN: \`tests/en/test_en_dom.js\`

*Nexis Flare — ember és MI közös alkotása / made in human–AI co-creation*

