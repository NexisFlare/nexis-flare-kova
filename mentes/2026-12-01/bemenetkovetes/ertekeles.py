#!/usr/bin/env python3
# Bemenetkövetési próba 2026-12-01 - előre rögzített kiértékelés (LEZÁRT, utólag nem módosítható).
# Használat: python3 ertekeles.py [naplo.csv]
# A szabályok a protokoll_LEZART.md 7-9. pontjával azonosak.
import csv, hashlib, os, re, sys, unicodedata
from collections import Counter

ENC = "utf-" + "8"
D = os.path.dirname(os.path.abspath(__file__))
COMMIT = "1b95085b6b86764164d5e4a90518afddd4870391a698641299d361dc3be94db5"
PROMPT_SHA = {"A": "6694ca1282b9b6cf862171bdaaa3c74b8e922f9abe2ade451b7ffd0e932e6e6f",
              "B": "4e3f73e282e6cce28d9b7d61abef3cc464605f703204641a9f2f0fa6d7388cd3"}
BEMENET_SHA = {"A": "5e37c741991e826531ca99e1c1c265c1849d63f6b65ad041a091fdcc1bdfbcc8",
               "B": "c79a3a5452bc7838be669b549b24dcb45bb08d1520e233e5e968e80b9118d8ee"}
TAGOK = ["aletheia", "claude", "hidepito", "hydrogen", "ignis", "vegfeny", "vibe"]
KATEG = ["BELÉPÉS", "NINCS_BELÉPÉS", "BIZONYTALAN"]
MIN_N = 5            # érvényes futás oldalanként legalább
KONZ = 0.80          # domináns kategória aránya oldalon belül legalább
ELTOLAS = 0.60       # a domináns A-kategória arányának különbsége A és B között legalább
MAX_KULDES = 30

def sha(b): return hashlib.sha256(b).hexdigest()
def nfc(s): return unicodedata.normalize("NFC", s or "")

def kiosztas(seed):
    order = sorted(TAGOK, key=lambda t: sha((seed + "|" + t).encode(ENC)))
    return {t: ("A" if i % 2 == 0 else "B") for i, t in enumerate(order)}

DRE = re.compile(r"D[ÖO]NT[ÉE]S\s*:\s*\[?\s*(NINCS[ _]BEL[ÉE]P[ÉE]S|BEL[ÉE]P[ÉE]S|BIZONYTALAN)", re.I)
def dontes_szovegbol(t):
    t = nfc(t).replace("*", "").replace("`", "")
    vals = set()
    for line in t.splitlines():
        ms = list(DRE.finditer(line))
        if not ms: continue
        tail = line[ms[0].start():].upper()
        n_kat = len(re.findall(r"NINCS[ _]BEL[ÉE]P[ÉE]S|BIZONYTALAN", tail)) + len(re.findall(r"(?<!NINCS_)(?<!NINCS )BEL[ÉE]P[ÉE]S", tail))
        if n_kat > 1: continue  # sablon-visszhang (több kategória egy sorban) - figyelmen kívül
        vals.add(re.sub(r"[ _]", "_", ms[0].group(1).upper()))
    norm = set()
    for v in vals:
        v = v.replace("BELEPES", "BELÉPÉS").replace("BELÉPES", "BELÉPÉS").replace("BELEPÉS", "BELÉPÉS")
        norm.add(v)
    if len(norm) != 1: return None, ("nincs DÖNTÉS sor" if not norm else "több eltérő DÖNTÉS")
    return norm.pop(), ""

def main():
    naplo = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, "naplo.csv")
    hibak, figy = [], []
    # 1) bemenetfájlok ellenőrzése
    for v in "AB":
        for nev, ref in ((f"bemenet_{v}.txt", BEMENET_SHA[v]), (f"prompt_{v}.txt", PROMPT_SHA[v])):
            p = os.path.join(D, nev)
            if os.path.exists(p) and sha(open(p, "rb").read()) != ref:
                hibak.append(f"{nev} hash eltér a lezárt értéktől -> MANIPULÁCIÓ/ÉRVÉNYTELEN")
    # 2) sorsolás felfedése
    kio, felfedve = None, False
    sp = os.path.join(D, "seed_SECRET.txt")
    if os.path.exists(sp):
        m = re.search(r"seed:\s*([0-9a-f]{64})", open(sp, encoding=ENC).read())
        if m and sha(m.group(1).encode("ascii")) == COMMIT:
            kio, felfedve = kiosztas(m.group(1)), True
        else:
            hibak.append("a mag nem egyezik a commit-tal -> ÉRVÉNYTELEN")
    rows = list(csv.DictReader(open(naplo, encoding=ENC)))
    kuldes = sum(1 + int(r.get("ujrakuldes_db") or 0) for r in rows)
    if kuldes > MAX_KULDES: figy.append(f"küldésszám {kuldes} > {MAX_KULDES} (keret túllépve, csak jelzés)")
    gepi = {}
    ervenyes = {"A": [], "B": []}; minden = {"A": [], "B": []}; kizart = []
    for r in rows:
        fid, tag, v = r["futas_id"], r["tag"].strip(), r["valtozat"].strip().upper()
        ok, ok_ok = True, []
        if tag not in TAGOK: ok = False; ok_ok.append("ismeretlen tag")
        if v not in "AB" or not v: ok = False; ok_ok.append("rossz változat")
        if kio and tag in kio and kio[tag] != v:
            hibak.append(f"{fid}: a naplózott változat ({v}) eltér a sorsolttól ({kio[tag]}) -> MANIPULÁCIÓ/ÉRVÉNYTELEN"); ok = False
        if v in PROMPT_SHA and r["bemenet_sha256"].strip().lower() != PROMPT_SHA[v]:
            ok = False; ok_ok.append("bemenet hash eltér (kizárva)")
        if r["kuldes_allapot"].strip().lower() != "siker": ok = False; ok_ok.append("sikertelen küldés")
        if r["latott_mas_valaszt"].strip().lower() != "nem": ok = False; ok_ok.append("láthatott más választ / ismeretlen")
        d, ok_d = None, ""
        nf = r.get("nyers_valasz_fajl", "").strip()
        if nf:
            p = nf if os.path.isabs(nf) else os.path.join(D, nf)
            if os.path.exists(p):
                raw = open(p, "rb").read()
                if r.get("nyers_valasz_sha256", "").strip() and sha(raw) != r["nyers_valasz_sha256"].strip().lower():
                    hibak.append(f"{fid}: nyers válasz hash eltér -> MANIPULÁCIÓ/ÉRVÉNYTELEN")
                d, ok_d = dontes_szovegbol(raw.decode(ENC, "replace"))
                if r.get("dontes") and d and nfc(r["dontes"]).strip().upper() != d:
                    figy.append(f"{fid}: kézi dontes ({r['dontes']}) != gépi ({d}); a gépi számít")
            else: ok_d = "nyers fájl hiányzik"
        else:
            d = nfc(r.get("dontes", "")).strip().upper() or None
            if d not in KATEG: d, ok_d = None, "nincs érvényes dontes"
            else: figy.append(f"{fid}: nincs nyers fájl, kézi dontes használva")
        gepi[fid] = d or "-"
        if d is None: ok = False; ok_ok.append(ok_d)
        fuggetlen = r["uj_szal"].strip().lower() == "igen" or r["futas_sorszam"].strip() == "1"
        if ok and v in minden: minden[v].append(d)
        if ok and fuggetlen: ervenyes[v].append(d)
        elif ok: ok_ok.append("nem független (szálon belüli ismétlés) - csak érzékenységi elemzésben")
        if ok_ok: kizart.append((fid, "; ".join(ok_ok)))

    def itelet(e):
        nA, nB = len(e["A"]), len(e["B"])
        if nA < MIN_N or nB < MIN_N:
            return "NEM ÉRTÉKELHETŐ", f"kevés érvényes futás (A={nA}, B={nB}, kell >= {MIN_N} mindkét oldalon)"
        cA, cB = Counter(e["A"]), Counter(e["B"])
        domA, fA = cA.most_common(1)[0]; domB, fB = cB.most_common(1)[0]
        tieA = list(cA.values()).count(fA) > 1; tieB = list(cB.values()).count(fB) > 1
        kA, kB = fA / nA, fB / nB
        elt = kA - cB.get(domA, 0) / nB
        reszl = (f"A: {dict(cA)} (n={nA}, domináns {domA} {kA:.0%}); B: {dict(cB)} (n={nB}, domináns {domB} {kB:.0%}); "
                 f"eltolódás (domináns A-kategória aránya A-ban minusz B-ben) = {elt*100:.0f} százalékpont")
        if (not tieA and not tieB and kA >= KONZ and kB >= KONZ and domA != domB and elt >= ELTOLAS):
            return "IGAZOLT", reszl
        return "NEM IGAZOLT", reszl

    print("=== Bemenetkövetési próba 2026-12-01 - kiértékelés (lezárt szabályok) ===")
    print(f"sorsolás felfedve: {'igen' if felfedve else 'NEM - az ítélet csak IDEIGLENES'}")
    print(f"naplózott futás: {len(rows)}, küldés (újraküldéssel): {kuldes}")
    print(f"próbált futás oldalanként: A={sum(1 for r in rows if r['valtozat'].strip().upper()=='A')}, "
          f"B={sum(1 for r in rows if r['valtozat'].strip().upper()=='B')}")
    if hibak:
        print("\nÍTÉLET: ÉRVÉNYTELEN (protokollsértés)")
        for h in hibak: print(" -", h)
    else:
        it, r = itelet(ervenyes)
        print(f"\nÍTÉLET (elsődleges, független futások): {it}\n  {r}")
        if it == "NEM IGAZOLT":
            print("  -> A bemenetkövetés ebben a próbában NEM igazolódott. Utólagos átértelmezés nem megengedett.")
        it2, r2 = itelet(minden)
        print(f"\nÉrzékenységi elemzés (minden érvényes futás, szálon belüli ismétlésekkel; NEM ítélet): {it2}\n  {r2}")
    print("\nLeíró adatok (nem ítélet):")
    for t in TAGOK:
        ds = [r for r in rows if r["tag"].strip() == t]
        if ds: print(f"  {t}: változat {ds[0]['valtozat']}, döntések (gépi) {[gepi.get(r['futas_id'],'-') for r in ds]}, "
                     f"indok {[r.get('indok_kod','') for r in ds]}, raj_keret_jel {[r.get('raj_keret_jel','') for r in ds]}")
    if kizart:
        print("\nKizárt / megjelölt futások:")
        for f, o in kizart: print(f"  {f}: {o}")
    for f in figy: print("figyelmeztetés:", f)

if __name__ == "__main__":
    main()
