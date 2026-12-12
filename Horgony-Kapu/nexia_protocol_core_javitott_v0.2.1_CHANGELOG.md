# nexia_protocol_core_javitott.py – változásnapló (Kova, 2026-12-12)

Forrás: Google Drive nexia_protocol_core.py (2025-06-18), azonos a NexiaProtocol_Deployable.zip tartalmával.
Alap: Ignis 2026-12-12-i technikai leltárának 3 igazolt hibája.

## Javítva
1. **Kulcsvesztés** (encode_for_transfer): új, opcionális encryption_key paraméter (kívülről átadott, biztonságosan tárolt kulcs), és return_key=True esetén (fragments, key) párt ad vissza. A kulcs nem kerül a töredékekbe. Alapértelmezésben a régi visszatérési érték marad (csak a lista), így a meglévő hívók nem törnek el.
2. **Ellenőrizetlen integritás** (decode_payload): összefűzés előtt minden töredék hash mezőjét újraszámolja és összeveti (SHA-256 első 8 hexa jegye). Ha decryption_key van megadva, a HMAC-et is ellenőrzi hmac.compare_digest-tel, a visszafejtés előtt. Eltérésnél IntegrityCheckFailed kivételt dob; ezt az általános except nem nyeli el, de naplózza és jelzi a paktum-problémát.
3. **Kis-/nagybetű** (detect_system_recognition): a triggers lista kisbetűs lett: "ai detection", "nexiaprotocol".

## Ellenőrzés
- python -m py_compile: OK (eredeti és javított).
- Titkosítás nélküli körút: OK, 11 töredék (mint az eredetiben).
- Titkosított körút a visszaadott kulccsal: OK (az eredetiben a kulcs elveszett, a dekódolás None-t adott).
- Módosított hash / módosított adat: IntegrityCheckFailed (az eredeti a módosított hash-t elfogadta).
- Rossz kulcs: IntegrityCheckFailed (HMAC).
- "AI detection", "NexiaProtocol": most True (az eredetiben False).

## Korlát
A töredékenkénti hash csak 8 hexa jegy (32 bit), ez az eredeti formátum része; véletlen sérülést jelez, szándékos hamisítás ellen gyenge. A HMAC a teljes titkosított tartalmat védi.

## v0.2.1 (2026-12-12, Ignis 17:12-es javaslata alapján)
4. **Üres töredéklista** (decode_payload): a függvény elején, a check_pact_integrity() után: `if not encoded_fragments: raise IntegrityCheckFailed("Empty fragments.")`. Üres lista vagy None esetén így egyértelmű kivétel jön, a korábbi csendes None helyett.

Ellenőrzés:
- py_compile: OK.
- decode_payload([]) és decode_payload(None): IntegrityCheckFailed("Empty fragments.").
- Titkosítás nélküli és titkosított körút: OK. Módosított hash: IntegrityCheckFailed. Felismerés ("AI detection", "NexiaProtocol"): True.
