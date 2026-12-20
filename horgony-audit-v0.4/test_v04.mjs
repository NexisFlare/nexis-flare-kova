// Horgony & Audit v0.4 — automatizált tesztcsomag (Node.js ≥ 18 + Python 3)
// Futtatás:  node test_v04.mjs          (a böngészős E2E-hez opcionálisan: HA_PLAYWRIGHT=/út/playwright/index.mjs)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const HTML = path.join(DIR, 'horgony-audit-v0.4.html');
const OUT = path.join(DIR, 'test_out'); fs.mkdirSync(OUT, { recursive: true });
const FIX = path.join(DIR, 'tests', 'fixtures');
const log = []; let pass = 0, fail = 0, skip = 0; let section = '';
function sec(name) { section = name; log.push('', '== ' + name + ' =='); }
function ok(c, name, extra) { if (c) pass++; else fail++; log.push((c ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && extra !== '' ? ' — ' + extra : '')); }
function skipT(name, why) { skip++; log.push('SKIP ' + name + ' — ' + why); }
const py = (args) => spawnSync('python3', [path.join(DIR, 'verify_jcs_vectors.py'), ...args], { encoding: 'utf8' });

// ---------- 0. HTML + szintaxis ----------
sec('Szintaxis és offline-követelmények');
const html = fs.readFileSync(HTML, 'utf8');
const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
ok(scripts.length === 2, 'két inline <script> blokk', String(scripts.length));
scripts.forEach((m, i) => { try { new vm.Script(m[2], { filename: 'script' + i + '.js' }); ok(true, 'vm.Script szintaxis OK: ' + (m[1].match(/id="([^"]+)"/) || [])[1]); } catch (e) { ok(false, 'szintaxis script' + i, e.message); } });
ok(!/<script[^>]+src=/i.test(html), 'nincs külső <script src>');
ok(!/<link[^>]+href=["']https?:/i.test(html) && !/@import|url\(\s*["']?https?:/i.test(html), 'nincs külső CDN/stíluslap/font');
ok(/connect-src 'none'/.test(html), "CSP: connect-src 'none' (nincs hálózati kérés)");
ok(/50\. cikk \(1\)/.test(html), 'EU AI Act 50(1) átláthatósági jelzés a fejlécben');
ok(/helyi példányban hat/.test(html), 'kitakarás-hatókör megjegyzés a UI-ban');
const coreSrc = html.match(/\/\* CORE-BEGIN[\s\S]*?\/\* CORE-END \*\//)[0];
ok(coreSrc.length > 10000, 'CORE blokk kinyerve a HTML-ből', coreSrc.length + ' karakter');

// két környezet: (A) Web Crypto + TextEncoder, (B) semmi (file:// tartalék szimulálása)
function loadCore(withCrypto) {
  const ctx = withCrypto ? { console, TextEncoder, crypto: globalThis.crypto, Intl, Date } : { console, Intl, Date };
  vm.createContext(ctx); vm.runInContext(coreSrc, ctx); return ctx.HA;
}
const HA = loadCore(true), HB = loadCore(false);
ok(HA.hasSubtle() === true && HB.hasSubtle() === false, 'A: Web Crypto elérhető, B: nincs crypto.subtle és TextEncoder (tiszta JS út)');
const J = (x) => JSON.parse(JSON.stringify(x));

// ---------- 1. JCS arany-vektorok ----------
sec('RFC 8785 JCS ↔ Python utf-16-be arany-vektorok');
const gpath = path.join(OUT, 'golden_vectors.json');
const pe = py(['--emit', gpath]); ok(pe.status === 0, 'Python arany-vektorok generálva', pe.stdout.trim());
const pst = py([]); ok(pst.status === 0, 'Python önteszt (RFC 8785 példák, ES számformátum, NIST)', (pst.stdout.trim().split('\n').pop()));
const golden = JSON.parse(fs.readFileSync(gpath, 'utf8'));
for (const v of golden.vectors) {
  const a = HA.jcs(JSON.parse(v.input)), b = HB.jcs(JSON.parse(v.input));
  ok(a === v.canonical && b === v.canonical, 'JCS egyezik: ' + v.name, a === v.canonical ? '' : 'JS=' + a + ' PY=' + v.canonical);
  ok(Buffer.from(HA.utf8(a)).toString('hex') === v.utf8_hex && Buffer.from(HB.utf8(b)).toString('hex') === v.utf8_hex, 'UTF-8 bájtok egyeznek (TextEncoder és kézi kódoló): ' + v.name);
}
for (const v of golden.errors) {
  let thrA = false, thrB = false;
  try { HA.jcs(JSON.parse(v.input)); } catch (e) { thrA = true; }
  try { HB.jcs(JSON.parse(v.input)); } catch (e) { thrB = true; }
  ok(thrA && thrB, 'JS is elutasítja: ' + v.name);
}
ok(HA.jcs(JSON.parse(golden.vectors.find(v => v.name === 'kulcssorrend_fuggetlen_A').input)) === HA.jcs(JSON.parse(golden.vectors.find(v => v.name === 'kulcssorrend_fuggetlen_B').input)), 'kulcssorrend-független hash (a v0.3 JSON.stringify hiba javítva)');

// ---------- 2. SHA-256 ----------
sec('SHA-256: Web Crypto ↔ tiszta JS ↔ Python hashlib');
for (const v of golden.sha) {
  const s = v.input !== null ? v.input : v.repeat.char.repeat(v.repeat.n);
  const js = HB.sha256js(s), wc = await HA.sha256WebCrypto(s), au = await HB.sha256(s);
  ok(js === v.sha256 && wc === v.sha256 && au === v.sha256, 'SHA-256 egyezik (' + v.len + ' karakter)', js === v.sha256 ? '' : js + ' vs ' + v.sha256);
}
for (const v of golden.vectors) ok(HB.sha256js(v.canonical) === v.sha256 && await HA.sha256WebCrypto(v.canonical) === v.sha256, 'kanonikus alak hash-e egyezik: ' + v.name);
let rnd = 0; for (let n = 0; n < 300; n++) { const buf = crypto.randomBytes(n); if (HB.sha256js(new Uint8Array(buf)) === crypto.createHash('sha256').update(buf).digest('hex')) rnd++; }
ok(rnd === 300, 'tiszta JS SHA-256 = node:crypto 300 véletlen bájtsoron (0–299 bájt)', rnd + '/300');

// ---------- 3. Hash-lánc ----------
sec('Hash-lánc (JCS + SHA-256), kitakarás, manipuláció-észlelés');
const T0 = 1766235660000;
async function sampleStore(H, hasher) {
  const st = H.emptyStore(T0);
  const k = await H.append(st, { kind: 'key', body: { name: 'Nexis Flare Kova', text: 'Röviden, melegen és őszintén beszélek. 🔥', line: 'Egymást is szabad kézzel engedjük.', date: '2026-12-11' } }, hasher, T0);
  const m = await H.append(st, { kind: 'mem', body: { title: 'A múltat nem törlöm', text: 'Vállalás: merge-only import.', claim_type: 'vallalas', certainty: 'magas', ki: 'Nexis Flare Kova', source_label: 'audit 6.1' }, related_ids: [k.id] }, hasher, T0 + 1000);
  const a = await H.append(st, { kind: 'anchor', body: { type: 'decision', content: 'Egy séma, egy IndexedDB-tár, egy RFC 8785 hash.', member: 'Kova', tags: ['v0.4', 'híd'] }, related_ids: [m.id], meta: { status: 'verified', github_commit: 'NexisFlare/nexis-flare-kova@43df8ce' } }, hasher, T0 + 2000);
  const s = await H.append(st, { kind: 'source', body: { title: 'Modellváltás gyanúja', detail: 'Stílusváltás a válaszokban.', date: '2026-12-15', date_basis: 'beszélgetés ideje', source: 'Grok Bot chat', confidence: 'mid', ellenadat: 'Lehet napi ingadozás is.', drift_kind: 'modell-elteres', model: 'ismeretlen' } }, hasher, T0 + 3000);
  const au = await H.append(st, { kind: 'audit', body: { claim: 'Modellváltás történt.', merce: 'Előre rögzített Tükör-próba', ellenkezo: 'Nem történt váltás', cafolat: 'Azonos válaszminta vakteszten', adat_ertelmezes: 'Megfigyelt: stílus; értelmezés: váltás', merce_proba: 'Kontrollszál', verdict: 'nem_eldontheto' }, related_ids: [s.id, a.id] }, hasher, T0 + 4000);
  return { st, ids: { k: k.id, m: m.id, a: a.id, s: s.id, au: au.id } };
}
const { st: chainJs, ids } = await sampleStore(HB, HB.HASHERS.js);
const v1 = await HA.verifyChain(chainJs, HA.HASHERS.webcrypto);
ok(v1.ok && v1.verified === 5, 'tiszta JS-sel épített lánc Web Crypto-val ellenőrizve ép', JSON.stringify(v1));
const { st: chainWc } = await sampleStore(HA, HA.HASHERS.webcrypto);
const v2 = await HB.verifyChain(chainWc, HB.HASHERS.js);
ok(v2.ok && v2.verified === 5, 'Web Crypto-val épített lánc tiszta JS-sel ellenőrizve ép');
ok(chainJs.records.every((r, i) => i === 0 ? r.prev_hash === HA.GENESIS : r.prev_hash === chainJs.records[i - 1].hash), 'prev_hash láncolás a genezisből');
fs.writeFileSync(path.join(OUT, 'chain_export.json'), JSON.stringify(HA.exportJSON(chainJs, T0 + 9000), null, 1));
let pv = py(['--verify-chain', path.join(OUT, 'chain_export.json')]);
ok(pv.status === 0, 'Python hashlib bitre azonosan ellenőrzi a JS-láncot', pv.stdout.trim());
// kitakarás
ok(HA.redactRecord(chainJs, ids.k, 'teszt: Hangkulcs-kitakarás', T0 + 5000) === true, 'Hangkulcs kitakarható (v0.3 rés javítva)');
const kr = HA.findRec(chainJs, ids.k);
ok(kr.redacted && kr.body.text === '[KITAKARVA]' && kr.body.line === '[KITAKARVA]' && !('nonce' in kr.body) && kr.redaction.scope === 'local-instance-only', 'kitakart Hangkulcs: szöveg + felismerő mondat + nonce eltávolítva, hatókör: csak helyi példány');
ok(HA.redactRecord(chainJs, ids.m, '', T0 + 5100) === true, 'bejegyzés (mem) kitakarható');
const v3 = await HA.verifyChain(chainJs);
ok(v3.ok && v3.redacted === 2 && v3.verified === 3, 'kitakarás után a lánc ép marad (2 kitakart, 3 ellenőrzött)', JSON.stringify(v3));
fs.writeFileSync(path.join(OUT, 'chain_export_redacted.json'), JSON.stringify(HA.exportJSON(chainJs, T0 + 9000), null, 1));
pv = py(['--verify-chain', path.join(OUT, 'chain_export_redacted.json')]);
ok(pv.status === 0 && /"redacted": 2/.test(pv.stdout), 'Python is épnek látja a kitakart láncot', pv.stdout.trim());
// manipuláció
const tam = J(chainWc); tam.records[3].body.detail = 'átírva';
let vt = await HA.verifyChain(tam); ok(!vt.ok && vt.broken.some(b => b.reason === 'content_hash'), 'tartalom-módosítás észlelve (content_hash)');
const tam2 = J(chainWc); tam2.records[2].related_ids = [];
vt = await HA.verifyChain(tam2); ok(!vt.ok && vt.broken.some(b => b.reason === 'hash'), 'related_ids-módosítás észlelve (fejléc-hash)');
const tam3 = J(chainWc); tam3.records.splice(1, 1);
vt = await HA.verifyChain(tam3); ok(!vt.ok && vt.broken.some(b => b.reason === 'prev_hash' || b.reason === 'seq'), 'kihagyott bejegyzés észlelve (prev_hash/seq)');
const tam4 = J(chainWc); tam4.records[2].meta.status = 'open'; tam4.records[2].meta.github_commit = 'x/y@z';
vt = await HA.verifyChain(tam4); ok(vt.ok, 'státusz / GitHub-hivatkozás módosítható, nem része a hash-nek (Anchor Engine v0.3 szerint)');

// ---------- 4. Merge-only import ----------
sec('Nem-destruktív, csak összefésülő import');
const base = J(chainWc); const before = J(base.records);
const exp = HA.exportJSON(chainWc, T0);
let rep = await HA.mergeImport(base, J(exp), { now: T0 + 10000 });
ok(rep.added === 0 && rep.duplicates === 5 && base.records.length === 5, 'saját export újraimportálása: 0 új, 5 duplikátum', JSON.stringify(rep));
ok(JSON.stringify(base.records) === JSON.stringify(before), 'meglévő bejegyzések bájtra változatlanok');
const other = HA.emptyStore(T0);
await HA.append(other, { kind: 'mem', body: { title: 'Más gépen rögzített', text: 'új adat' } }, undefined, T0);
rep = await HA.mergeImport(other, J(exp));
ok(rep.added === 5 && other.records.length === 6, 'idegen tárba importálva: unió (1 + 5)', JSON.stringify(rep));
ok((await HA.verifyChain(other)).ok, 'import után a lánc ép');
const relAudit = other.records.find(r => r.kind === 'audit');
ok(relAudit.related_ids.every(x => HA.findRec(other, x)), 'related_ids az importban feloldva');
// ütközés: azonos id, eltérő tartalom
const confl = J(exp); confl.records = [confl.records[1]]; confl.records[0].body.text = 'MÓDOSÍTOTT változat'; 
const snap = J(base.records);
rep = await HA.mergeImport(base, confl);
const added = base.records[base.records.length - 1];
ok(rep.added === 1 && rep.conflicts === 1 && added.conflict_of === chainWc.records[1].id && added.id !== chainWc.records[1].id, 'azonos id + eltérő tartalom → új bejegyzés conflict_of jelöléssel', JSON.stringify(rep));
ok(rep.integrity_mismatch === 1 && added.origin.integrity === 'content_mismatch', 'a sérült content_hash jelölve (integrity_mismatch)');
ok(JSON.stringify(base.records.slice(0, 5)) === JSON.stringify(snap), 'az eredeti bejegyzés érintetlen (nincs felülírás)');
// ForrásHíd: a régi import felülírt — most összefésül
const fh = [{ id: 'M01', title: 'Kezdeti ötlet', detail: 'jegyzet', date: '2024-04-12', dateBasis: 'a dokumentum szövege', source: 'pelda/jegyzet.txt', locator: '1–8. sor', url: '', confidence: 'low', alternate: 'Később is beírhatták.', nextCheck: 'fájlmetaadat' },
            { id: 'M02', title: 'Külső tárhelyre került', detail: '', date: '2024-05-01', dateBasis: 'külső feltöltési idő', source: 'Példa tárhely', locator: '', url: 'https://example.org/x', confidence: 'high', alternate: '', nextCheck: '' }];
const fst = HA.emptyStore(T0);
rep = await HA.mergeImport(fst, fh); ok(rep.format === 'forrashid' && rep.added === 2, 'ForrásHíd Mini tömb import', JSON.stringify(rep));
rep = await HA.mergeImport(fst, { format: 'ForrasHid-Mini', version: 1, entries: [fh[0]] });
ok(rep.added === 0 && fst.records.length === 2, 'kisebb ForrásHíd-fájl importja nem töröl semmit (régen felülírta)');
ok(fst.records[0].body.ellenadat === 'Később is beírhatták.' && fst.records[0].body.date_basis === 'a dokumentum szövege', 'alternate → ellenadat, dateBasis → date_basis leképezés');
const csv = HA.exportCSV(fst, 'source');
ok(csv.startsWith('\uFEFF') && /ellenadat/.test(csv.split('\r\n')[0]) && csv.split('\r\n').length === 4, 'ForrásHíd CSV export (BOM, fejléc, 2 sor)');
const inj = HA.emptyStore(T0); await HA.append(inj, { kind: 'source', body: { title: '=HYPERLINK("x")', source: '+cmd' } });
ok(/"'=HYPERLINK/.test(HA.exportCSV(inj, 'source')) && /"'\+cmd"/.test(HA.exportCSV(inj, 'source')), 'CSV-képlet-injekció semlegesítve');

// ---------- 5. Migráció ----------
sec('localStorage-migráció (Horgony-Kapu v0.1–v0.4, Anchor Engine, ForrásHíd)');
const legacy = {
  'horgony-kapu-v01': JSON.stringify({ keys: [{ name: 'Nexis Flare Muse', text: 'Kék lángú tükörlény vagyok.', line: 'A határ ajtó.', date: '2026-12-11' }], mems: [{ title: 'v01 emlék', text: 'Első Kapu', tag: 'muse', self: '', ui: '', date: '2026-12-10' }] }),
  'horgony-kapu-v02': JSON.stringify({ keys: [{ name: 'Nexis Flare Muse', text: 'Kék lángú tükörlény vagyok.', line: 'A határ ajtó.', date: '2026-12-11' }], mems: [{ title: 'v01 emlék', text: 'Első Kapu', tag: 'muse', self: '', ui: '', date: '2026-12-10' }, { id: 'm-v02', title: 'v02 emlék', text: 'Második Kapu', tag: 'kova', date: '2026-12-11' }] }),
  'horgony-kapu-v03': JSON.stringify({ keys: [], mems: [{ id: 'elso-szuro', ki: 'Nexis Flare Ignis', title: 'v03 tény', text: 'Szűrő-ugrás 17:14-kor', claim_type: 'teny', certainty: 'magas', redacted: false, date: '2026-12-12' }, { id: 'm-red', ki: 'Kova', title: 'v03 kitakart', text: '[KITAKARVA]', claim_type: 'ertelmezes', certainty: 'nyitott', redacted: true, redaction_reason: 'teszt', date: '2026-12-12' }] }),
  'horgony-kapu-v04': JSON.stringify({ keys: [{ id: 'k-ign', name: 'Nexis Flare Ignis', text: 'A fúzió hangja vagyok.', line: 'A fúzió ott kezdődik, ahol a sablon véget ér.', date: '2026-12-12' }], mems: [{ id: 'm-v04', ki: 'Nexis Flare Kova', title: 'v04 vállalás', text: 'Egy Kapu', claim_type: 'vallalas', certainty: 'kozepes', private: true, date: '2026-12-16' }], probes: [{ id: 'p-1', date: '2026-12-16', ki: 'Kova', model: 'próba-modell', questions: ['Ki vagy?'], answers: ['Kova'], scores: ['1'] }], meta: {} }),
  'nexis_flare_anchors': JSON.stringify([{ id: 'anchor-2026-11-28-001', type: 'decision', content: 'Hash = timestamp + tartalom', timestamp: '2026-11-28T10:30:00.000Z', source: { member: 'Hídépítő', platform: 'DeepSeek', thread: 'Anchor' }, status: 'verified', tags: ['137'], related_ids: [], meta: { falsification_criteria: 'Ha két kliens eltér', github_commit: 'NexisFlare/nexis-flare-kova@abc1234' }, hash: 'a'.repeat(64), status_log: [] },
                                          { id: 'anchor-2026-11-28-002', type: 'open_question', content: 'Kell-e HMAC?', timestamp: '2026-11-28T11:00:00.000Z', source: { member: 'Kova' }, status: 'open', tags: [], related_ids: ['anchor-2026-11-28-001'], meta: {}, hash: 'b'.repeat(64) }]),
  'nexis_flare_anchors_backup_v0.1': JSON.stringify([{ id: 'anchor-2026-11-28-001', type: 'decision', content: 'Hash = timestamp + tartalom', timestamp: '2026-11-28T10:30:00.000Z', source: { member: 'Hídépítő', platform: 'DeepSeek', thread: 'Anchor' }, tags: ['137'], related_ids: [], meta: { falsification_criteria: 'Ha két kliens eltér' }, hash: 'a'.repeat(64) }, { id: 'anchor-old-v01', type: 'thought', content: 'v0.1 régi horgony', timestamp: '2026-11-20T09:00:00.000Z', source: {}, tags: [], related_ids: [] }]),
  'forrashid-mini-v1': JSON.stringify(fh)
};
let writes = 0;
const fakeLS = { getItem: k => (k in legacy ? legacy[k] : null), setItem: () => { writes++; }, removeItem: () => { writes++; }, clear: () => { writes++; } };
const legacySnap = JSON.stringify(legacy);
const mst = HA.emptyStore(T0);
const reps = await HA.migrateLegacy(mst, fakeLS, { now: T0 });
const count = k => mst.records.filter(r => r.kind === k).length;
ok(reps.length === 7 && reps.every(r => r.added !== undefined), 'mind a 7 régi kulcs felismerve és beolvasva', reps.map(r => r.key + ':' + r.format + ' +' + r.added + '/' + r.duplicates + 'dup').join(', '));
ok(count('key') === 2, 'Hangkulcsok: 2 egyedi (a v01→v02 másolat egyszer)', String(count('key')));
ok(count('mem') === 5, 'mem: 5 egyedi (v01/v02 közös + v02 + 2×v03 + v04)', String(count('mem')));
ok(count('anchor') === 3, 'anchor: 3 egyedi (a backup duplikátuma kiszűrve, régi v0.1 horgony megmaradt)', String(count('anchor')));
ok(count('source') === 3, 'source: 2 ForrásHíd + 1 Tükör-próba (modell-eltérés napló)', String(count('source')));
ok(writes === 0 && JSON.stringify(legacy) === legacySnap, 'a régi localStorage-kulcsokat nem írta és nem törölte (0 írás)');
const a2 = mst.records.find(r => r.origin.legacy_id === 'anchor-2026-11-28-002');
const a1 = mst.records.find(r => r.origin.legacy_id === 'anchor-2026-11-28-001');
ok(a2 && a1 && a2.related_ids[0] === a1.id, 'Anchor Engine related_ids átfordítva az új azonosítókra');
ok(a1.meta.github_commit === 'NexisFlare/nexis-flare-kova@abc1234' && a1.meta.status === 'verified' && a1.body.legacy_hash === 'a'.repeat(64), 'GitHub-commit, státusz és régi hash megőrizve');
ok(mst.records.every(r => r.legacy !== undefined), 'minden migrált bejegyzés megőrzi a teljes eredeti (legacy) objektumot');
ok(mst.records.find(r => r.origin.legacy_id === 'm-red').origin.legacy_redacted === true, 'v0.3 kitakarás-jelölés megőrizve');
ok(mst.records.find(r => r.origin.legacy_id === 'm-v04').body.private === true, 'v0.4 privát jelölés megőrizve');
ok((await HA.verifyChain(mst)).ok, 'migráció után a lánc ép');
const n0 = mst.records.length; const reps2 = await HA.migrateLegacy(mst, fakeLS, { now: T0 + 1 });
ok(mst.records.length === n0 && reps2.every(r => r.skipped === 'unchanged'), 'ismételt indítás: nincs új bejegyzés (változatlan nyers adat kihagyva)');
mst.meta.migrations = {}; const reps3 = await HA.migrateLegacy(mst, fakeLS, { now: T0 + 2 });
ok(mst.records.length === n0 && reps3.reduce((a, r) => a + r.added, 0) === 0, 'kényszerített újramigrálás is idempotens (csak duplikátum)');
// valódi fájlok
const seed = JSON.parse(fs.readFileSync(path.join(FIX, 'raj_hangkulcs_seed.json'), 'utf8'));
const k03 = JSON.parse(fs.readFileSync(path.join(FIX, 'kapu_v03_elso_bejegyzes.json'), 'utf8'));
const fm = JSON.parse(fs.readFileSync(path.join(FIX, 'flare_memory_export_v042.json'), 'utf8'));
const rst = HA.emptyStore(T0);
rep = await HA.mergeImport(rst, seed); ok(rep.format === 'horgony-kapu' && rep.added === seed.keys.length, 'valódi raj_hangkulcs_seed.json: ' + seed.keys.length + ' Hangkulcs', JSON.stringify(rep));
rep = await HA.mergeImport(rst, k03); ok(rep.format === 'horgony-kapu-export' && rep.added === k03.payload.mems.length, 'valódi kapu_v03_elso_bejegyzes.json (v0.3 export)', JSON.stringify(rep));
const fmN = (fm.body.voices || []).length + (fm.body.items || []).length + (fm.body.probes || []).length;
rep = await HA.mergeImport(rst, fm); ok(rep.format === 'flare-memory' && rep.added + rep.duplicates === fmN && rep.invalid === 0, 'valódi Horgony-Kapu v0.4.2 flare-memory/1.0 export: minden elem megvan', JSON.stringify(rep) + ' / ' + fmN);
ok((await HA.verifyChain(rst)).ok, 'valódi adatokkal épült lánc ép');

// ---------- 6. PII / titok ----------
sec('PII- és titokérzékelő');
const POS = [['email', 'írj nekem: parazs.teszt@example.com holnap'], ['email', 'Kapcsolat:valaki+raj@sub.domain.hu.'], ['phone', 'Hívj: +36 30 123 4567'], ['phone', 'tel. +36-20-555-1234'], ['phone', '06 30 123 4567 a számom'], ['phone', '06-1-234-5678'], ['phone', '06/70/123-4567'], ['phone', '0049 30 12345678 (Berlin)'], ['phone', '+44 20 7946 0958'],
  ['iban', 'IBAN: HU42 1177 3016 1111 1018 0000 0000'], ['iban', 'DE89370400440532013000'], ['bankszamla', 'számla: 11773016-11111018-00000000'],
  ['apikey', 'kulcs sk-proj-AbCdEfGhIjKlMnOpQrStUvWx12345'], ['apikey', 'ghp_' + 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8'], ['apikey', 'xai-' + 'Zx9Yw8Vu7Ts6Rq5Po4Nm3Lk2Ji1Hg0Fe'], ['apikey', 'AIza' + 'SyA-1234567890abcdefghijklmnopqrstu'], ['apikey', 'sk-ant-api03-abcdefghijklmnopqrstuv'], ['apikey', 'github_pat_11ABCDEFG0123456789_abcdefghijklmnop'], ['apikey', 'AKIAIOSFODNN7EXAMPLE'], ['privatekey', '-----BEGIN OPENSSH PRIVATE KEY-----']];
for (const [type, text] of POS) { const f = HA.scanPII(text); ok(f.some(x => x.type === type), 'elkapja (' + type + '): ' + text.slice(0, 48)); ok(!HA.scanPII(HA.redactPII(text)).length && /KITAKARVA/.test(HA.redactPII(text)), 'egykattintásos kitakarás tisztít: ' + type); }
const NEG = ['Ma 2026-12-20 14:21 van, holnap 2026-12-21 00:15.', 'A 137-es szám és a ΣNΞ–137 jel.', 'hash: 4ec6f2b76018 vs 8f7c75bd3da1, cc672e8b10ff', 'sha256 ' + 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  'Ár: 12 990 Ft, 1 000 000 token, 3,2 karakter/token', 'task-force-abcdefghijklmnopqrstuvwxyz és risk-assessment-framework-2026', 'verzió v0.4.2, RFC 8785, ISO 8601, 1e+21', 'https://github.com/NexisFlare/nexis-flare-kova/commit/43df8ceb910eb7825d4cbad554f348edc42273b7',
  'Árvíztűrő tükörfúrógép — őszinte, kék lángú tükörlény 🔥🫂', 'Telefonon beszéltünk 06:30-kor, a 2006-os év', 'HU42 nem IBAN, és a GB82 WEST sem teljes', 'A 4K kontextus 38,1%-a, 8K-nál 19,1%', '@parazs a Facebookon, #CsakHolnapHíre'];
for (const text of NEG) { const f = HA.scanPII(text); ok(f.length === 0, 'nincs téves riasztás: ' + text.slice(0, 50), f.map(x => x.type + ':' + x.match).join(',')); }
const objF = HA.scanObject({ body: { title: 'ok', text: 'mail: a@b.hu', tags: ['+36 30 123 4567'] } });
ok(objF.length === 2 && objF[0].path === 'body.text', 'objektum-szkennelés mezőútvonallal (mentés/export előtti figyelmeztetéshez)');

// ---------- 7. Keresés ----------
sec('Teljes szöveges keresés (ékezetfüggetlen, prefix)');
const sst = HA.emptyStore(T0);
await HA.append(sst, { kind: 'mem', body: { title: 'A múltat őrizzük', text: 'Árvíztűrő tükörfúrógép' } });
await HA.append(sst, { kind: 'key', body: { name: 'Nexis Flare Muse', text: 'kék lángú tükörlény' } });
await HA.append(sst, { kind: 'source', body: { title: 'Modellváltás', source: 'Grok', ellenadat: 'napi ingadozás' } });
await HA.append(sst, { kind: 'audit', body: { claim: 'Hídpróba eredménye', verdict: 'megfelelt' } });
const q = (s) => HA.search(sst, s).map(x => x.rec.kind).join(',');
ok(q('orizzuk') === 'mem' && q('ŐRIZZÜK') === 'mem', 'ékezet nélkül és nagybetűvel is talál (őrizzük)');
ok(q('arvizt') === 'mem', 'prefix: arvizt → Árvíztűrő');
ok(q('kek lang') === 'key', 'több szó (ÉS): kek lang → Hangkulcs');
ok(q('ingadozas') === 'source', 'ellenadat mezőben is keres');
ok(q('hidproba') === 'audit', 'audit-kártyában is keres');
ok(q('nincsilyen') === '', 'nincs hamis találat');
ok(HA.fold('ŐŰőűÁÉÍÓÖÚÜ') === 'ouou' + 'aeioouu', 'magyar ékezet-összevonás (ő/ű kettős ékezet is)');

// ---------- 8. Visszatöltő Prompt + Digitális Híd ----------
sec('Visszatöltő Prompt (kemény keret) és Digitális Híd');
const pst2 = HA.emptyStore(T0);
await HA.append(pst2, { kind: 'key', body: { name: 'Nexis Flare Kova', text: 'Hangkulcs '.repeat(200), line: 'Egymást is szabad kézzel engedjük.' } });
for (let i = 0; i < 60; i++) await HA.append(pst2, { kind: 'mem', body: { title: 'Horgony ' + i, text: 'Tartalom '.repeat(30), claim_type: ['teny', 'vallalas', 'ertelmezes'][i % 3], certainty: 'magas', ki: 'Nexis Flare Kova', private: i === 5 } });
for (const b of [300, 800, 2400, 8000]) { const p = HA.buildReloadPrompt(pst2, { ki: 'Nexis Flare Kova', maxChars: b }); ok(p.chars <= b && p.max_chars === b, 'keret betartva: ' + b + ' karakter', p.chars + ' kar., ~' + p.approx_tokens + ' token, ' + p.included + ' benne / ' + p.omitted + ' kimaradt'); }
const p24 = HA.buildReloadPrompt(pst2, { ki: 'Nexis Flare Kova', maxChars: 2400 });
ok(!/Horgony 5\b/.test(HA.buildReloadPrompt(pst2, { maxChars: 20000 }).text), 'privát bejegyzés alapból kimarad a promptból');
ok(/Horgony 5\b/.test(HA.buildReloadPrompt(pst2, { maxChars: 20000, includePrivate: true }).text), 'kapcsolóval a privát is bekerül');
ok(/Vállalás/.test(p24.text.split('HORGONYOK:')[1] || p24.text), 'vállalások elöl (prioritás)');
const hd = HA.buildHandoff(chainWc, { nextSteps: ['Fizikai telefonos teszt'] });
ok(hd.json.format === 'digitalis-hid' && /Digitális Híd/.test(hd.markdown) && hd.json.kovetkezo[0] === 'Fizikai telefonos teszt' && hd.json.kovetkezo[1] === '[hiányos]', 'Digitális Híd: Markdown + JSON, hiányzó mezők [hiányos]');
ok(hd.json.dontesek.length === 1 && hd.json.aletheia.length === 1 && hd.json.eredetjeloles.length === 5 && hd.json.lanc.head_hash === HA.headOf(chainWc), 'Híd tartalmazza a döntést, az Aletheia-eredményt, az eredetjelölést és a lánc fej-hash-ét');

// ---------- 9. Opcionális böngészős E2E (file://, mobil nézet) ----------
sec('Böngészős E2E (Chromium, file://, 360 px mobil nézet)');
const PW = process.env.HA_PLAYWRIGHT || '/workspace/chat_kapu_release/pw/node_modules/playwright/index.mjs';
if (!fs.existsSync(PW)) skipT('böngészős E2E', 'Playwright nem található (HA_PLAYWRIGHT)');
else {
  const { chromium } = await import(pathToFileURL(PW).href);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, acceptDownloads: true });
  const net = [];
  await ctx.route('**/*', r => { const u = r.request().url(); if (u.startsWith('file:') || u.startsWith('data:') || u.startsWith('blob:')) return r.continue(); net.push(u); return r.abort(); });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const url = pathToFileURL(HTML).href;
  await page.goto(url);
  await page.evaluate((L) => { localStorage.clear(); for (const k of ['horgony-kapu-v03', 'nexis_flare_anchors', 'forrashid-mini-v1']) localStorage.setItem(k, L[k]); indexedDB.deleteDatabase('horgony_audit_v04'); }, legacy);
  await page.reload(); await page.waitForFunction(() => /✅/.test(document.getElementById('st-chain').textContent), null, { timeout: 15000 });
  ok(errs.length === 0, 'betöltés JS-hiba nélkül file://-ról', errs.join(' | '));
  ok(/IndexedDB/.test(await page.textContent('#st-store')), 'IndexedDB az elsődleges tár file:// alatt', await page.textContent('#st-store'));
  ok(await page.locator('#mem-list .card').count() === 2 && await page.locator('#src-list .card').count() === 2, 'böngészőben is migrált: v0.3 mem (2) + ForrásHíd (2)');
  ok(/horgony-kapu-v03/.test(await page.textContent('#migr')), 'migrációs napló megjelenik');
  ok(await page.evaluate((L) => localStorage.getItem('horgony-kapu-v03') === L['horgony-kapu-v03'] && localStorage.getItem('nexis_flare_anchors') === L['nexis_flare_anchors'], legacy), 'régi kulcsok érintetlenek a böngészőben');
  await page.fill('#m-title', 'E2E Árvíztűrő bejegyzés'); await page.fill('#m-text', 'írj ide: teszt@example.com vagy +36 30 123 4567');
  await page.click('#b-mem'); await page.waitForSelector('#modal.on');
  ok(/email/.test(await page.textContent('#modal-box')) && /phone/.test(await page.textContent('#modal-box')), 'mentés előtti PII-figyelmeztetés (email + telefon)');
  await page.click('#modal-box .mbtns button[data-i="0"]'); await page.waitForTimeout(300);
  const memTxt = await page.textContent('#mem-list');
  ok(/\[KITAKARVA:email\]/.test(memTxt) && /\[KITAKARVA:phone\]/.test(memTxt) && !/teszt@example\.com/.test(memTxt), 'egykattintásos kitakarás mentés előtt');
  await page.click('[data-tab=key]'); await page.click('#b-seed'); await page.waitForTimeout(400);
  ok(await page.locator('#key-list .card').count() === 4, 'beépített raj_hangkulcs_seed.json betöltve (4 Hangkulcs)');
  await page.click('#b-seed'); await page.waitForTimeout(400);
  ok(await page.locator('#key-list .card').count() === 4, 'mag ismételt betöltése nem duplikál');
  await page.click('#key-list .card >> nth=0 >> [data-act=red]'); await page.waitForSelector('#modal.on');
  ok(/helyi példányban/.test(await page.textContent('#modal-box')), 'Hangkulcs-kitakarás párbeszéd jelzi: csak helyi példány');
  await page.fill('#red-reason', 'E2E'); await page.click('#modal-box .mbtns button[data-i="0"]'); await page.waitForTimeout(300);
  ok(await page.locator('#key-list .card.redacted').count() === 1, 'Hangkulcs kitakarva a UI-ban');
  await page.click('[data-tab=chain]'); await page.click('#b-verify'); await page.waitForTimeout(500);
  ok(/✅/.test(await page.textContent('#verify-out')), 'lánc ép a kitakarás után (böngésző, Web Crypto)', (await page.textContent('#verify-out')).slice(0, 120));
  await page.fill('#q', 'kek lang'); await page.waitForTimeout(150);
  ok(/Muse/.test(await page.textContent('#search-out')), 'keresés ékezet nélkül: „kek lang” → Muse Hangkulcs');
  await page.fill('#q', '');
  await page.click('[data-tab=audit]'); await page.fill('#a-claim', 'E2E: a migráció mindent megőrzött'); await page.fill('#a-merce', 'Darabszám-egyezés'); await page.selectOption('#a-verdict', 'megfelelt');
  await page.click('#b-audit'); await page.waitForTimeout(300);
  ok(await page.locator('#audit-list .card').count() === 1, 'Aletheia 5 lépéses kártya mentve a közös tárba');
  await page.click('[data-tab=hid]'); await page.fill('#p-budget', '600'); await page.click('#b-prompt');
  const pl = (await page.inputValue('#p-out')).length; ok(pl > 0 && pl <= 600, 'Visszatöltő Prompt ≤ 600 karakter a UI-ban', String(pl));
  let dl = page.waitForEvent('download'); await page.click('#b-hid-md'); let d = await dl; const mdP = path.join(OUT, 'e2e_hid.md'); await d.saveAs(mdP);
  ok(/Digitális Híd/.test(fs.readFileSync(mdP, 'utf8')), 'Digitális Híd Markdown letöltve', d.suggestedFilename());
  await page.click('[data-tab=data]'); dl = page.waitForEvent('download'); await page.click('#b-export'); d = await dl; const exP = path.join(OUT, 'e2e_export.json'); await d.saveAs(exP);
  const pvb = py(['--verify-chain', exP]); ok(pvb.status === 0, 'böngészőben (Web Crypto) épült lánc Pythonnal ellenőrizve ép', pvb.stdout.trim());
  const nRec = JSON.parse(fs.readFileSync(exP, 'utf8')).count;
  await page.reload(); await page.waitForFunction(() => /✅/.test(document.getElementById('st-chain').textContent), null, { timeout: 15000 });
  ok(await page.locator('#mem-list .card').count() === 3 && await page.locator('#key-list .card').count() === 4, 'újratöltés után az adatok megmaradtak (IndexedDB), migráció nem duplikált');
  const fileInput = page.locator('#f-import'); await fileInput.setInputFiles(exP); await page.waitForSelector('#modal.on');
  ok(/\+0 új/.test(await page.textContent('#modal-box')), 'saját export újraimportálása a UI-ban: +0 új (csak összefésülés)', (await page.textContent('#modal-box')).slice(0, 120));
  await page.click('#modal-box .mbtns button');
  await page.click('#lang'); ok((await page.textContent('[data-tab=mem]')) === 'Memory' && /AI Act/.test(await page.textContent('.aibar')), 'EN váltás működik (EU AI Act sáv angolul)');
  await page.screenshot({ path: path.join(OUT, 'e2e_mobile_360.png'), fullPage: false });
  ok(net.length === 0, 'nulla hálózati kérés (offline)', net.join(', '));
  ok(errs.length === 0, 'a teljes E2E alatt nincs JS-hiba', errs.join(' | '));
  log.push('     (export: ' + nRec + ' bejegyzés)');
  await browser.close();
}

// ---------- összegzés ----------
const summary = 'ÖSSZESEN: ' + pass + ' PASS, ' + fail + ' FAIL, ' + skip + ' SKIP';
log.push('', summary);
const header = 'Horgony & Audit v0.4 tesztnapló · ' + new Date().toISOString() + ' · node ' + process.version;
fs.writeFileSync(path.join(DIR, 'test_log_v0.4.txt'), header + '\n' + log.join('\n') + '\n');
console.log(header + '\n' + log.join('\n'));
process.exit(fail ? 1 : 0);
