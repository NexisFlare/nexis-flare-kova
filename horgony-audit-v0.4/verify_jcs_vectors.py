#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Horgony & Audit v0.4 — RFC 8785 (JCS) + SHA-256 arany-vektorok és láncellenőrzés Pythonban.

Használat:
  python3 verify_jcs_vectors.py                      # öntesztek (RFC 8785 példák, utf-16-be rendezés)
  python3 verify_jcs_vectors.py --emit golden.json   # arany-vektorok kiírása a JS-teszthez
  python3 verify_jcs_vectors.py --verify-chain export.json   # egy horgony-audit JSON export láncának ellenőrzése

Kritikus pontok (audit 3.2):
  * kulcsrendezés UTF-16 kódegység szerint: sorted(keys, key=lambda k: k.encode('utf-16-be'))
    (a Python alap sorted() kódpont szerint rendez -> emojiknál eltér a JS-től!)
  * számok az ECMAScript Number.prototype.toString szabálya szerint (1.0 -> "1", 1e21 -> "1e+21", 1e-7 -> "1e-7")
"""
import hashlib
import json
import sys
from decimal import Decimal

GENESIS = '0' * 64
SCHEMA = 'horgony-audit/0.4'


def es_number(x):
    """ECMAScript Number::toString (RFC 8785 3.2.2.3)."""
    if isinstance(x, bool):
        raise TypeError('bool')
    x = float(x)
    if x != x or x in (float('inf'), float('-inf')):
        raise ValueError('JCS: nem véges szám')
    if x == 0:
        return '0'
    sign = '-' if x < 0 else ''
    x = abs(x)
    t = Decimal(repr(x)).as_tuple()   # repr = legrövidebb visszaalakítható alak (mint a JS)
    digits = ''.join(map(str, t.digits))
    exp = t.exponent
    stripped = digits.rstrip('0')
    exp += len(digits) - len(stripped)
    digits = stripped.lstrip('0') or '0'
    k = len(digits)
    n = k + exp
    if k <= n <= 21:
        out = digits + '0' * (n - k)
    elif 0 < n <= 21:
        out = digits[:n] + '.' + digits[n:]
    elif -6 < n <= 0:
        out = '0.' + '0' * (-n) + digits
    else:
        e = n - 1
        es = ('+' if e >= 0 else '-') + str(abs(e))
        out = digits[0] + ('.' + digits[1:] if k > 1 else '') + 'e' + es
    return sign + out


def jcs_string(s):
    for ch in s:
        if 0xD800 <= ord(ch) <= 0xDFFF:
            raise ValueError('JCS: magányos helyettesítő karakter (lone surrogate)')
    return json.dumps(s, ensure_ascii=False)


def jcs(v):
    if v is None:
        return 'null'
    if v is True:
        return 'true'
    if v is False:
        return 'false'
    if isinstance(v, (int, float)):
        return es_number(v)
    if isinstance(v, str):
        return jcs_string(v)
    if isinstance(v, list):
        return '[' + ','.join(jcs(x) for x in v) + ']'
    if isinstance(v, dict):
        keys = sorted(v.keys(), key=lambda k: k.encode('utf-16-be'))
        return '{' + ','.join(jcs_string(k) + ':' + jcs(v[k]) for k in keys) + '}'
    raise TypeError('JCS: nem szerializálható: %r' % type(v))


def sha256_hex(s):
    return hashlib.sha256(s.encode('utf-8')).hexdigest()


# --- arany-vektorok: JSON-szövegként, hogy a JS és a Python ugyanazt olvassa be ---
VECTORS = [
    ('rfc8785_pelda', '{"numbers":[333333333.33333329,1E30,4.50,2e-3,0.000000000000000000000000001],"string":"\\u20ac$\\u000F\\u000aA\'\\u0042\\u0022\\u005c\\\\\\"\\/","literals":[null,true,false]}'),
    ('rfc8785_rendezes', '{"\\u20ac":"Euro Sign","\\r":"Carriage Return","\\ufb33":"Hebrew Letter Dalet With Dagesh","1":"One","\\ud83d\\ude00":"Emoji: Grinning Face","\\u0080":"Control","\\u00f6":"Latin Small Letter O With Diaeresis"}'),
    ('emoji_csapda', '{"\\uff61":"félszélességű pont (U+FF61)","🔥":"tűz (U+1F525)","🫂":"ölelés (U+1FAC2)","a":1,"ő":2,"Ő":3}'),
    ('magyar_ekezetek', '{"ű":"ü","á":"a","é":"e","í":"i","ó":"o","ö":"ö","ő":"ő","ú":"u","ü":"ü","Árvíztűrő tükörfúrógép":"ÁRVÍZTŰRŐ TÜKÖRFÚRÓGÉP"}'),
    ('szamok', '[0,-0,1,1.0,-1.5,0.1,0.000001,1e-7,1e21,1e20,123456789012345680000,9007199254740991,9007199254740992,5e-324,1.7976931348623157e308,9.999999999999997e22,1e23,-0.0000033,2.5e-5,100,1e2,12.0e1]'),
    ('vezerlo_karakterek', '{"s":"\\u0000\\u0001\\u0007\\b\\t\\n\\u000b\\f\\r\\u001f \\u007f\\u2028\\u2029\\"\\\\/"}'),
    ('beagyazott', '{"z":{"b":[{"y":2,"x":1},[],{}],"a":null},"a":{"c":true,"b":false},"":"üres kulcs","aa":[["mély",["mélyebb",{"ő":"🔥"}]]]}'),
    ('horgony_bejegyzes', '{"v":"horgony-audit/0.4","seq":0,"id":"mem-0123456789ab","kind":"mem","created_ms":1766235660000,"related_ids":["anc-aaaaaaaaaaaa"],"content_hash":"' + '0' * 64 + '","prev_hash":"' + '0' * 64 + '"}'),
    ('kulcssorrend_fuggetlen_A', '{"b":2,"a":1,"c":{"y":"ő","x":"🔥"}}'),
    ('kulcssorrend_fuggetlen_B', '{"c":{"x":"🔥","y":"ő"},"a":1,"b":2}'),
]
ERROR_VECTORS = [
    ('magany_surrogate_ertek', '{"a":"\\ud800"}'),
    ('magany_surrogate_kulcs', '{"\\udc00":1}'),
]
SHA_VECTORS = ['', 'abc', 'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq', 'a' * 1000000,
               'Árvíztűrő tükörfúrógép 🔥🫂', 'x' * 55, 'x' * 56, 'x' * 63, 'x' * 64, 'x' * 65, 'ő' * 100]
SHA_KNOWN = {
    '': 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    'abc': 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq': '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
    'a' * 1000000: 'cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0',
}


def self_test():
    fails = 0

    def check(cond, name, extra=''):
        nonlocal fails
        print(('PASS ' if cond else 'FAIL ') + name + (' — ' + extra if extra else ''))
        if not cond:
            fails += 1

    v = dict(VECTORS)
    c1 = jcs(json.loads(v['rfc8785_pelda']))
    check(c1 == '{"literals":[null,true,false],"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27],"string":"€$\\u000f\\nA\'B\\"\\\\\\\\\\"/"}', 'RFC 8785 3.2.4 példa bájtpontosan', c1)
    order = list(json.loads(jcs(json.loads(v['rfc8785_rendezes']))).keys())
    check(order == ['\r', '1', '\u0080', '\u00f6', '\u20ac', '\U0001F600', '\ufb33'], 'RFC 8785 3.2.3 rendezési példa (utf-16-be)')
    emo = json.loads(v['emoji_csapda'])
    cp_order = sorted(emo.keys())
    u16_order = sorted(emo.keys(), key=lambda k: k.encode('utf-16-be'))
    check(cp_order != u16_order, 'emoji-csapda kimutatva: kódpont-rendezés ≠ UTF-16 rendezés', 'kódpont: %s | utf-16: %s' % (cp_order, u16_order))
    check(jcs(json.loads(v['kulcssorrend_fuggetlen_A'])) == jcs(json.loads(v['kulcssorrend_fuggetlen_B'])), 'azonos adat, eltérő kulcssorrend → azonos kanonikus alak')
    nums = {1.0: '1', 1e21: '1e+21', 1e20: '100000000000000000000', 1e-7: '1e-7', 0.000001: '0.000001', 5e-324: '5e-324',
            1.7976931348623157e308: '1.7976931348623157e+308', 9.999999999999997e22: '9.999999999999997e+22', -1.5: '-1.5', 333333333.33333329: '333333333.3333333'}
    for x, exp in nums.items():
        check(es_number(x) == exp, 'ES számformátum %r → %s' % (x, exp), es_number(x))
    for name, txt in ERROR_VECTORS:
        try:
            jcs(json.loads(txt))
            check(False, 'hibavektor elutasítva: ' + name)
        except ValueError:
            check(True, 'hibavektor elutasítva: ' + name)
    for s, h in SHA_KNOWN.items():
        check(sha256_hex(s) == h, 'SHA-256 NIST-vektor (%d bájt)' % len(s))
    return fails


def emit(path):
    out = {'generator': 'verify_jcs_vectors.py', 'python': sys.version.split()[0], 'vectors': [], 'errors': [], 'sha': []}
    for name, txt in VECTORS:
        c = jcs(json.loads(txt))
        out['vectors'].append({'name': name, 'input': txt, 'canonical': c, 'utf8_hex': c.encode('utf-8').hex(), 'sha256': sha256_hex(c)})
    for name, txt in ERROR_VECTORS:
        out['errors'].append({'name': name, 'input': txt})
    for s in SHA_VECTORS:
        out['sha'].append({'len': len(s), 'input': s if len(s) <= 200 else None, 'repeat': None if len(s) <= 200 else {'char': s[0], 'n': len(s)}, 'sha256': sha256_hex(s)})
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print('EMIT', path, len(out['vectors']), 'vektor,', len(out['errors']), 'hibavektor,', len(out['sha']), 'SHA-vektor')


def header(r):
    return {'v': SCHEMA, 'seq': r['seq'], 'id': r['id'], 'kind': r['kind'], 'created_ms': r['created_ms'],
            'related_ids': r['related_ids'], 'content_hash': r['content_hash'], 'prev_hash': r['prev_hash']}


def verify_chain(path):
    with open(path, encoding='utf-8') as f:
        data = json.load(f)
    recs = data['records']
    prev = GENESIS
    broken, verified, redacted = [], 0, 0
    for i, r in enumerate(recs):
        if r['seq'] != i:
            broken.append((r['id'], 'seq'))
        if r['prev_hash'] != prev:
            broken.append((r['id'], 'prev_hash'))
        if not r.get('redacted'):
            if sha256_hex(jcs(r['body'])) != r['content_hash']:
                broken.append((r['id'], 'content_hash'))
        h = sha256_hex(jcs(header(r)))
        if h != r['hash']:
            broken.append((r['id'], 'hash'))
        elif r.get('redacted'):
            redacted += 1
        else:
            verified += 1
        prev = r['hash']
    head_ok = data.get('head_hash', prev) == prev
    ok = not broken and head_ok
    print(json.dumps({'ok': ok, 'total': len(recs), 'verified': verified, 'redacted': redacted, 'head_ok': head_ok, 'broken': broken}, ensure_ascii=False))
    return 0 if ok else 1


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['--emit']:
        emit(args[1])
        sys.exit(0)
    if args[:1] == ['--verify-chain']:
        sys.exit(verify_chain(args[1]))
    f = self_test()
    print('Python önteszt:', 'MIND ZÖLD' if f == 0 else '%d HIBA' % f)
    sys.exit(1 if f else 0)
