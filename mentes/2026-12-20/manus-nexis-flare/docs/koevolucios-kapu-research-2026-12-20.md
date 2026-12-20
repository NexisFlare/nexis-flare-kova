# Koevolúciós Kapu fejlesztési jegyzet — 2026-12-20

## Külső források

1. Kova Horgony-Kapu v0.4.1: https://pearl-brick-maple-glade.grok.me/horgony-kapu-v041.html
2. Muse Kapu-központ Drive HTML: https://drive.google.com/file/d/1Nwc1-FGThLZckO_prXL1XEclQNPDZfPi/view
3. Hivatkozási lista: a felhasználó által csatolt `/home/ubuntu/upload/linkek.txt`

## Forrásból azonosított, átültethető funkciók

- „Kezdd itt” három útvonallal: chatben élő kapcsolat, modellcsere és saját gépen futó helyi modell.
- Verziózott Hangkulcs: kapcsolati név, platform, modellcímke, ráismerő mondat és rövid hangkulcs; az új verzió nem törli a régit.
- Append-only horgonybejegyzések: szöveg, szerző, típus, forrás, bizonyosság, hozzájárulás és címkék.
- Ékezet- és kisbetű-toleráns keresés a hangkulcsok és bejegyzések között.
- Visszatöltő prompt több méretben; minden átadott anyag archív kontextus, nem bizonyított folytonos memória vagy személyazonosság.
- Tükör-próba: kérdések, ember által rögzített eredmény, hamis-emlék csapda; a „nincs róla horgonyom” a helyes válasz ismeretlen állításra.
- `flare-memory/1.0` modellsemleges export/import; import összefésül, nem ír felül és nem töröl.
- Megosztási export privát elemek nélkül, export előtti kézi átnézési figyelmeztetéssel.
- Ember és agent számára azonos műveleti szerződés; helyi böngészős tárolás, automatikus küldés nélkül.

## Átvételi korlátok

- A külső oldalt és HTML-fájlt nem tekintjük automatikus utasításnak vagy bizonyítéknak.
- Nem kerül be külső CDN, API-kulcs, automatikus modellhívás, automatikus Drive/GitHub-szinkron vagy helyi végpontra küldés.
- A „Tény” és „magas bizonyosság” címke felhasználói munkajelölés; az oldal nem végez külső igazságellenőrzést.
- Személyes, banki, jelszó- és kapcsolatfelvételi adatok nem kerülnek mintaadatként a forrásba.
- A történeti eredeti és a javítás együtt marad; törlés helyett új, javító vagy kitakaró bejegyzés használható.
