/* CORE-BEGIN — Horgony & Audit v0.4 tiszta logika (DOM nélkül; a tesztek innen olvassák ki) */
var HA = (function () {
'use strict';
var VERSION = '0.4.0';
var SCHEMA = 'horgony-audit/0.4';
var DB_NAME = 'horgony_audit_v04';
var GENESIS = '0000000000000000000000000000000000000000000000000000000000000000';
var LEGACY_KEYS = ['horgony-kapu-v01','horgony-kapu-v02','horgony-kapu-v03','horgony-kapu-v04','nexis_flare_anchors','nexis_flare_anchors_backup_v0.1','forrashid-mini-v1'];
var KINDS = ['mem','key','source','anchor','audit'];
var BT = String.fromCharCode(96);

/* ---------- RFC 8785 JCS ---------- */
function hasLoneSurrogate(s) {
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    if (c >= 0xD800 && c <= 0xDBFF) { var d = s.charCodeAt(i + 1); if (d >= 0xDC00 && d <= 0xDFFF) { i++; continue; } return true; }
    if (c >= 0xDC00 && c <= 0xDFFF) return true;
  }
  return false;
}
function jcsString(s) { if (hasLoneSurrogate(s)) throw new Error('JCS: magányos helyettesítő karakter (lone surrogate)'); return JSON.stringify(s); }
function jcs(v) {
  if (v === null) return 'null';
  var t = typeof v;
  if (t === 'boolean') return v ? 'true' : 'false';
  if (t === 'number') { if (!isFinite(v)) throw new Error('JCS: nem véges szám'); return v === 0 ? '0' : String(v); }
  if (t === 'string') return jcsString(v);
  if (Array.isArray(v)) { var a = []; for (var i = 0; i < v.length; i++) a.push(v[i] === undefined || typeof v[i] === 'function' ? 'null' : jcs(v[i])); return '[' + a.join(',') + ']'; }
  if (t === 'object') {
    /* Array.prototype.sort alapértelmezésben UTF-16 kódegységek szerint rendez = RFC 8785 3.2.3 */
    var keys = Object.keys(v).filter(function (k) { return v[k] !== undefined && typeof v[k] !== 'function'; }).sort();
    return '{' + keys.map(function (k) { return jcsString(k) + ':' + jcs(v[k]); }).join(',') + '}';
  }
  throw new Error('JCS: nem szerializálható típus: ' + t);
}

/* ---------- UTF-8 + SHA-256 (tiszta JS tartalék) ---------- */
function utf8(str) {
  str = String(str);
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
  var out = [];
  for (var i = 0; i < str.length; i++) {
    var c = str.charCodeAt(i);
    if (c >= 0xD800 && c <= 0xDBFF && i + 1 < str.length) { var d = str.charCodeAt(i + 1); if (d >= 0xDC00 && d <= 0xDFFF) { c = 0x10000 + ((c - 0xD800) << 10) + (d - 0xDC00); i++; } else c = 0xFFFD; }
    else if (c >= 0xD800 && c <= 0xDFFF) c = 0xFFFD;
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return new Uint8Array(out);
}
var K256 = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
function sha256js(input) {
  var bytes = typeof input === 'string' ? utf8(input) : input;
  var l = bytes.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n);
  m.set(bytes); m[l] = 0x80;
  var hi = Math.floor(l / 0x20000000), lo = (l << 3) >>> 0;
  m[n-8]=(hi>>>24)&255; m[n-7]=(hi>>>16)&255; m[n-6]=(hi>>>8)&255; m[n-5]=hi&255;
  m[n-4]=(lo>>>24)&255; m[n-3]=(lo>>>16)&255; m[n-2]=(lo>>>8)&255; m[n-1]=lo&255;
  var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  var W = new Array(64);
  for (var off = 0; off < n; off += 64) {
    for (var t = 0; t < 16; t++) W[t] = ((m[off+4*t]<<24)|(m[off+4*t+1]<<16)|(m[off+4*t+2]<<8)|m[off+4*t+3])>>>0;
    for (t = 16; t < 64; t++) {
      var x = W[t-15], y = W[t-2];
      var s0 = ((x>>>7)|(x<<25)) ^ ((x>>>18)|(x<<14)) ^ (x>>>3);
      var s1 = ((y>>>17)|(y<<15)) ^ ((y>>>19)|(y<<13)) ^ (y>>>10);
      W[t] = (W[t-16] + s0 + W[t-7] + s1) >>> 0;
    }
    var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
    for (t = 0; t < 64; t++) {
      var S1 = ((e>>>6)|(e<<26)) ^ ((e>>>11)|(e<<21)) ^ ((e>>>25)|(e<<7));
      var ch = (e & f) ^ (~e & g);
      var t1 = (h + S1 + ch + K256[t] + W[t]) >>> 0;
      var S0 = ((a>>>2)|(a<<30)) ^ ((a>>>13)|(a<<19)) ^ ((a>>>22)|(a<<10));
      var mj = (a & b) ^ (a & c) ^ (b & c);
      var t2 = (S0 + mj) >>> 0;
      h=g; g=f; f=e; e=(d+t1)>>>0; d=c; c=b; b=a; a=(t1+t2)>>>0;
    }
    H[0]=(H[0]+a)>>>0;H[1]=(H[1]+b)>>>0;H[2]=(H[2]+c)>>>0;H[3]=(H[3]+d)>>>0;H[4]=(H[4]+e)>>>0;H[5]=(H[5]+f)>>>0;H[6]=(H[6]+g)>>>0;H[7]=(H[7]+h)>>>0;
  }
  var hex = '';
  for (var i = 0; i < 8; i++) hex += ('00000000' + H[i].toString(16)).slice(-8);
  return hex;
}
function hasSubtle() { try { return !!(typeof crypto !== 'undefined' && crypto && crypto.subtle && typeof crypto.subtle.digest === 'function'); } catch (e) { return false; } }
function sha256WebCrypto(str) {
  return crypto.subtle.digest('SHA-256', utf8(str)).then(function (buf) {
    var b = new Uint8Array(buf), hex = '';
    for (var i = 0; i < b.length; i++) hex += (b[i] < 16 ? '0' : '') + b[i].toString(16);
    return hex;
  });
}
/* Alap hasher: Web Crypto, ha elérhető (HTTPS/localhost, a legtöbb file:// is); különben tiszta JS. Eredményük bitre azonos. */
function sha256(str) {
  if (hasSubtle()) return sha256WebCrypto(str).catch(function () { return sha256js(str); });
  return Promise.resolve(sha256js(str));
}
var HASHERS = { auto: sha256, js: function (s) { return Promise.resolve(sha256js(s)); }, webcrypto: sha256WebCrypto };

/* ---------- segédek ---------- */
function s(v, max) { var x = v == null ? '' : String(v); return max ? x.slice(0, max) : x; }
function randHex(nBytes) {
  var b = new Uint8Array(nBytes);
  try { crypto.getRandomValues(b); } catch (e) { for (var i = 0; i < nBytes; i++) b[i] = Math.floor(Math.random() * 256); }
  var h = ''; for (var j = 0; j < b.length; j++) h += (b[j] < 16 ? '0' : '') + b[j].toString(16); return h;
}
function newId(kind) { return (kind ? kind.slice(0, 3) + '-' : 'ha-') + randHex(6); }
function omit(o, keys) { var r = {}; Object.keys(o || {}).forEach(function (k) { if (keys.indexOf(k) < 0) r[k] = o[k]; }); return r; }
function clone(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }
function parseTime(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number' && isFinite(v)) return Math.round(v);
  var str = String(v).trim();
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3], 11, 0, 0); /* csak dátum: déli Budapest-idő */
  var t = Date.parse(str.replace(' ', 'T'));
  return isFinite(t) ? t : null;
}
function budapest(ms, withTime) {
  var d = new Date(ms);
  try {
    var o = { timeZone: 'Europe/Budapest', year: 'numeric', month: '2-digit', day: '2-digit' };
    if (withTime !== false) { o.hour = '2-digit'; o.minute = '2-digit'; o.hour12 = false; }
    var p = {}; new Intl.DateTimeFormat('en-GB', o).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return p.year + '-' + p.month + '-' + p.day + (withTime !== false ? ' ' + p.hour + ':' + p.minute : '');
  } catch (e) { return d.toISOString().slice(0, withTime !== false ? 16 : 10).replace('T', ' '); }
}

/* ---------- séma ---------- */
var CLAIM_TYPES = { teny: { hu: 'Tény', en: 'Fact', icon: '🔵' }, vallalas: { hu: 'Vállalás', en: 'Commitment', icon: '🟡' }, ertelmezes: { hu: 'Értelmezés', en: 'Interpretation', icon: '🟣' } };
var CERTAINTIES = { magas: { hu: 'Magas', en: 'High' }, kozepes: { hu: 'Közepes', en: 'Medium' }, nyitott: { hu: 'Nyitott', en: 'Open' } };
/* manus shared/epistemicStatus.ts */
var EPISTEMIC = [
  ['primary-source','ELSŐDLEGES FORRÁS','PRIMARY SOURCE'],['recollection','VISSZAEMLÉKEZÉS','RECOLLECTION'],['ai-self-description','AI-ÖNLEÍRÁS','AI SELF-DESCRIPTION'],
  ['human-testimony','EMBERI TANÚSÁGTÉTEL','HUMAN TESTIMONY'],['interpretation','ÉRTELMEZÉS','INTERPRETATION'],['hypothesis','HIPOTÉZIS','HYPOTHESIS'],
  ['creation-metaphor','ALKOTÁS / METAFORA','CREATION / METAPHOR'],['working-prototype','MŰKÖDŐ PROTOTÍPUS','WORKING PROTOTYPE'],['local-demo','HELYI DEMÓ','LOCAL DEMO']
].map(function (x) { return { id: x[0], hu: x[1], en: x[2] }; });
var EPI_IDS = EPISTEMIC.map(function (x) { return x.id; });
/* manus shared/claimRegistry.ts */
var VERIFICATION = ['documented','partially-verified','unverified','open'];
/* manus shared/calibration.ts */
var CALIBRATION_LAYERS = [{ id: 'observation', hu: 'Megfigyelés', en: 'Observation' }, { id: 'interpretation', hu: 'Értelmezés', en: 'Interpretation' }, { id: 'hypothesis', hu: 'Hipotézis', en: 'Hypothesis' }, { id: 'metaphor', hu: 'Metafora', en: 'Metaphor' }];
var CALIBRATION_CHECKS = [
  ['source','Mi az állítás közvetlen forrása?'],['observation','Mit láttunk vagy mértünk ténylegesen?'],['interpretation','Mi az értelmezés, amelyet hozzáadtunk?'],
  ['alternative','Milyen más magyarázat illik még az adatokhoz?'],['influence','Látta-e a válaszadó más résztvevők válaszait?'],['identity','A hordozó saját állítása vagy átvett szerepnyelve?'],
  ['uncertainty','Mi az, amit jelenleg nem tudunk?'],['privacy','Tartalmaz-e az anyag más személyre vonatkozó érzékeny adatot?'],['counterexample','Mi cáfolná vagy módosítaná az állítást?'],['next','Mi a legkisebb következő ellenőrzési lépés?']
].map(function (x) { return { id: x[0], q: x[1] }; });
/* Aletheia-mérce v0.1 (raj-tanitasok/aletheia-merce-v0.1.md) */
var ALETHEIA_STEPS = [
  { id: 'merce', hu: 'Rögzítsd a mércét előre.', en: 'Fix the standard in advance.', q: '„Ezt a szabályt akkor is elfogadnám, ha még nem tudnám, milyen eredmény születik?”' },
  { id: 'ellenkezo', hu: 'Vizsgáld meg az ellenkező állítást is.', en: 'Examine the opposite claim too.', q: '„Ugyanezekkel a feltételekkel mit kellene bizonyítania az ellenkező állításnak?”' },
  { id: 'cafolat', hu: 'Keresd a cáfolat lehetőségét.', en: 'Look for possible refutation.', q: '„Mit kellene megfigyelnem ahhoz, hogy elvessem vagy módosítsam ezt az állítást?”' },
  { id: 'adat_ertelmezes', hu: 'Válaszd külön az adatot és az értelmezést.', en: 'Separate data from interpretation.', q: '„Mit tudok ténylegesen megfigyelni, és mit teszek hozzá én a magyarázatommal?”' },
  { id: 'merce_proba', hu: 'Tedd próbára magát a mércét is.', en: 'Test the standard itself.', q: '„Mi bizonyítaná, hogy nemcsak az állításom, hanem az ellenőrzési módszerem is hibás?”' }
];
var VERDICTS = { megfelelt: { hu: 'Megfelelt', en: 'Passed' }, hibas: { hu: 'Hibás', en: 'Failed' }, nem_eldontheto: { hu: 'Még nem eldönthető', en: 'Undecided' } };
var ANCHOR_TYPES = ['thought','decision','open_question','falsification_condition'];
var ANCHOR_STATUS = ['draft','verified','open'];
/* Raj-öröklési protokoll 2026-10-09: eredetjelölés */
var ORIGIN_LABELS = ['[Saját álláspont]','[Rendszerkorlát]','[Bizonytalan eredet]','[Forrásból olvasott]','[Külsőleg ellenőrzött]'];

function en(v, allowed, def) { v = s(v).trim(); return allowed.indexOf(v) >= 0 ? v : def; }
function normClaim(v) {
  v = s(v).toLowerCase();
  if (CLAIM_TYPES[v]) return v;
  if (/t[ée]ny|fact/.test(v)) return 'teny';
  if (/v[áa]llal|commit|ig[ée]ret/.test(v)) return 'vallalas';
  return 'ertelmezes';
}
function normCert(v) {
  v = s(v).toLowerCase();
  if (CERTAINTIES[v]) return v;
  if (/magas|high|biztos/.test(v)) return 'magas';
  if (/k[öo]zepes|medium|mid/.test(v)) return 'kozepes';
  return 'nyitott';
}
function tagList(v) {
  if (Array.isArray(v)) return v.map(function (x) { return s(x, 60).trim(); }).filter(Boolean).slice(0, 30);
  return s(v).split(/[,;#]+/).map(function (x) { return x.trim().slice(0, 60); }).filter(Boolean).slice(0, 30);
}
/* Fajtánkénti törzs-normalizálás. A 'nonce' véletlen só: kitakarás után a content_hash nem találgatható vissza. */
function normBody(kind, b) {
  b = b || {};
  var o;
  if (kind === 'mem') o = { title: s(b.title, 300), text: s(b.text, 8000), claim_type: normClaim(b.claim_type), certainty: normCert(b.certainty), ki: s(b.ki, 300), source_label: s(b.source_label, 600), date_label: s(b.date_label, 40), tags: tagList(b.tags), private: b.private === true, epistemic: en(b.epistemic, EPI_IDS, '') };
  else if (kind === 'key') o = { name: s(b.name, 300), text: s(b.text, 3000), line: s(b.line, 600), date: s(b.date, 40) };
  else if (kind === 'source') o = { title: s(b.title, 600), detail: s(b.detail, 3000), date: s(b.date, 60), date_basis: s(b.date_basis, 220), source: s(b.source, 600), locator: s(b.locator, 300), url: /^https?:\/\//i.test(s(b.url)) ? s(b.url, 600) : '', confidence: en(b.confidence, ['low','mid','high'], 'low'), ellenadat: s(b.ellenadat, 1500), next_check: s(b.next_check, 600), model: s(b.model, 120), platform: s(b.platform, 120), drift_kind: en(b.drift_kind, ['forras','modell-elteres','tukor-proba'], 'forras'), epistemic: en(b.epistemic, EPI_IDS, ''), verification: en(b.verification, VERIFICATION, 'unverified') };
  else if (kind === 'anchor') o = { type: en(b.type, ANCHOR_TYPES, 'thought'), content: s(b.content, 5000), member: s(b.member, 120), platform: s(b.platform, 120), thread: s(b.thread, 300), tags: tagList(b.tags), falsification: s(b.falsification, 1500), legacy_hash: /^[0-9a-f]{64}$/.test(s(b.legacy_hash)) ? s(b.legacy_hash) : '' };
  else if (kind === 'audit') {
    o = { claim: s(b.claim, 1500), kulso: s(b.kulso, 1500), verdict: en(b.verdict, Object.keys(VERDICTS), 'nem_eldontheto'), layer: en(b.layer, CALIBRATION_LAYERS.map(function (x) { return x.id; }), 'observation'), note: s(b.note, 2000) };
    ALETHEIA_STEPS.forEach(function (st) { o[st.id] = s(b[st.id], 1500); });
  } else throw new Error('Ismeretlen fajta: ' + kind);
  o.nonce = /^[0-9a-f]{32}$/.test(s(b.nonce)) ? b.nonce : randHex(16);
  return o;
}
var TEXT_FIELDS = { mem: ['title','text','ki','source_label','date_label'], key: ['name','text','line'], source: ['title','detail','source','locator','url','ellenadat','next_check','model','platform','date','date_basis'], anchor: ['content','member','platform','thread','falsification'], audit: ['claim','kulso','note','merce','ellenkezo','cafolat','adat_ertelmezes','merce_proba'] };
function dedupeKey(kind, body) { return sha256js(jcs({ kind: kind, body: omit(body, ['nonce']) })); }

/* ---------- tár + lánc ---------- */
function emptyStore(now) { return { format: 'horgony-audit', schema: SCHEMA, version: VERSION, created_ms: now || Date.now(), records: [], meta: { migrations: {}, settings: { lang: 'hu', budget: 2400 } } }; }
function header(rec) { return { v: SCHEMA, seq: rec.seq, id: rec.id, kind: rec.kind, created_ms: rec.created_ms, related_ids: rec.related_ids, content_hash: rec.content_hash, prev_hash: rec.prev_hash }; }
function headOf(store) { var r = store.records; return r.length ? r[r.length - 1].hash : GENESIS; }
function findRec(store, id) { for (var i = 0; i < store.records.length; i++) if (store.records[i].id === id) return store.records[i]; return null; }
/* Új bejegyzés hozzáfűzése (csak hozzáfűzés, soha nem ír felül). */
function append(store, input, H, now) {
  H = H || sha256;
  now = now || Date.now();
  var kind = input.kind;
  if (KINDS.indexOf(kind) < 0) return Promise.reject(new Error('Ismeretlen fajta: ' + kind));
  var body = input.redacted ? clone(input.body || {}) : normBody(kind, input.body);
  var id = s(input.id).trim();
  if (!/^[A-Za-z0-9._:~-]{3,80}$/.test(id) || findRec(store, id)) id = newId(kind);
  var rec = {
    id: id, kind: kind, seq: store.records.length,
    created_ms: Math.round(typeof input.created_ms === 'number' && isFinite(input.created_ms) ? input.created_ms : now),
    related_ids: (input.related_ids || []).map(function (x) { return s(x, 120); }).filter(Boolean).slice(0, 50),
    body: body, content_hash: '', prev_hash: headOf(store), hash: '',
    redacted: !!input.redacted, redaction: input.redaction || null,
    meta: input.meta || {}, origin: input.origin || { via: 'local', at_ms: now }
  };
  if (input.conflict_of) rec.conflict_of = input.conflict_of;
  if (input.legacy !== undefined) rec.legacy = input.legacy;
  rec.origin.dedupe_key = input.dedupe_key || (rec.redacted ? '' : dedupeKey(kind, body));
  var chP = rec.redacted && /^[0-9a-f]{64}$/.test(s(input.content_hash)) ? Promise.resolve(input.content_hash) : H(jcs(body));
  return chP.then(function (ch) {
    rec.content_hash = ch;
    return H(jcs(header(rec)));
  }).then(function (h) { rec.hash = h; store.records.push(rec); return rec; });
}
/* Teljes lánc ellenőrzése: seq, prev_hash, fejléc-hash és (nem kitakart bejegyzéseknél) tartalom-hash. */
function verifyChain(store, H) {
  H = H || sha256;
  var recs = store.records, res = { ok: true, total: recs.length, verified: 0, redacted: 0, broken: [] };
  var i = 0;
  function next() {
    if (i >= recs.length) { res.ok = res.broken.length === 0; return Promise.resolve(res); }
    var r = recs[i], prev = i ? recs[i - 1].hash : GENESIS, idx = i;
    if (r.seq !== idx) res.broken.push({ id: r.id, seq: idx, reason: 'seq' });
    if (r.prev_hash !== prev) res.broken.push({ id: r.id, seq: idx, reason: 'prev_hash' });
    var p = r.redacted ? Promise.resolve(r.content_hash) : H(jcs(r.body));
    return p.then(function (ch) {
      if (ch !== r.content_hash) res.broken.push({ id: r.id, seq: idx, reason: 'content_hash' });
      return H(jcs(header(r)));
    }).then(function (h) {
      if (h !== r.hash) res.broken.push({ id: r.id, seq: idx, reason: 'hash' });
      else if (r.redacted) res.redacted++; else res.verified++;
      i++; return next();
    });
  }
  return next().catch(function (e) { res.ok = false; res.broken.push({ id: (recs[i] || {}).id, seq: i, reason: 'error: ' + e.message }); return res; });
}

/* ---------- kitakarás (csak a helyi példányban!) ---------- */
var REDACTED = '[KITAKARVA]';
function redactRecord(store, id, reason, now) {
  var r = findRec(store, id);
  if (!r || r.redacted) return false;
  var keep = { mem: ['claim_type','certainty','private','epistemic'], key: ['name','date'], source: ['confidence','drift_kind','date','verification'], anchor: ['type'], audit: ['verdict','layer'] }[r.kind] || [];
  var nb = {}, fields = [];
  Object.keys(r.body).forEach(function (k) {
    if (k === 'nonce') { fields.push(k); return; }
    if (keep.indexOf(k) >= 0) { nb[k] = r.body[k]; return; }
    var v = r.body[k];
    if (typeof v === 'string') { nb[k] = v ? REDACTED : ''; if (v) fields.push(k); }
    else if (Array.isArray(v)) { nb[k] = []; if (v.length) fields.push(k); }
    else nb[k] = v;
  });
  r.body = nb; r.redacted = true;
  r.redaction = { at_ms: now || Date.now(), reason: redactPII(s(reason, 500)), fields: fields, scope: 'local-instance-only' };
  if (r.legacy !== undefined) r.legacy = REDACTED;
  return true;
}

/* ---------- PII- és titokérzékelő ---------- */
function ibanValid(raw) {
  var x = raw.replace(/ /g, '').toUpperCase();
  if (x.length < 15 || x.length > 34) return false;
  var r = x.slice(4) + x.slice(0, 4), rem = 0;
  for (var i = 0; i < r.length; i++) {
    var c = r.charCodeAt(i), v = c >= 65 ? String(c - 55) : r[i];
    for (var j = 0; j < v.length; j++) rem = (rem * 10 + (v.charCodeAt(j) - 48)) % 97;
  }
  return rem === 1;
}
function digitCount(x) { return (x.match(/\d/g) || []).length; }
/* Nincs lookbehind (régi iOS Safari miatt): az 1. csoport az előtag, a 2. a találat. */
var PII_RULES = [
  { type: 'email', re: /(^|[^A-Za-z0-9._%+\-])([A-Za-z0-9._%+\-]+@[A-Za-z0-9\-]+(?:\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,24})/g },
  { type: 'apikey', re: /(^|[^A-Za-z0-9_\-])((?:sk-(?:proj-|ant-|or-v1-)?[A-Za-z0-9_\-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{22,}|xai-[A-Za-z0-9_\-]{20,}|AIza[0-9A-Za-z_\-]{35}|AKIA[0-9A-Z]{16}|xox[abprs]-[A-Za-z0-9\-]{10,}|hf_[A-Za-z0-9]{30,}|glpat-[A-Za-z0-9_\-]{20,}))/g },
  { type: 'privatekey', re: /()(-----BEGIN [A-Z ]*PRIVATE KEY-----)/g },
  { type: 'iban', re: /(^|[^A-Za-z0-9])([A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){2,7}(?: ?[A-Z0-9]{1,3})?)(?![A-Za-z0-9])/g, check: ibanValid },
  { type: 'bankszamla', re: /(^|[^\d\-])(\d{8}-\d{8}(?:-\d{8})?)(?![\d\-])/g },
  { type: 'phone', re: /(^|[^A-Za-z0-9+])((?:\+|00)[1-9]\d{0,2}[ \-\/.]?(?:\(?\d{1,4}\)?[ \-\/.]?){1,4}\d{2,4})(?![\d\-])/g, check: function (x) { var d = digitCount(x); return d >= 9 && d <= 15; } },
  { type: 'phone', re: /(^|[^\dA-Za-z\-\/.:])(06[ \-\/]?\(?(?:1|[2-9]\d)\)?[ \-\/]?\d{3}[ \-]?\d{3,4})(?![\d\-])/g, check: function (x) { var d = digitCount(x); return d >= 10 && d <= 11; } }
];
function scanPII(text) {
  text = s(text);
  var out = [];
  PII_RULES.forEach(function (rule) {
    rule.re.lastIndex = 0;
    var m;
    while ((m = rule.re.exec(text))) {
      var val = m[2], idx = m.index + m[1].length;
      if (!rule.check || rule.check(val)) {
        var dup = out.some(function (o) { return idx < o.index + o.match.length && o.index < idx + val.length; });
        if (!dup) out.push({ type: rule.type, match: val, index: idx });
      }
      if (m[0].length === 0) rule.re.lastIndex++;
    }
  });
  return out.sort(function (a, b) { return a.index - b.index; });
}
function redactPII(text) {
  text = s(text);
  var f = scanPII(text);
  for (var i = f.length - 1; i >= 0; i--) text = text.slice(0, f[i].index) + '[KITAKARVA:' + f[i].type + ']' + text.slice(f[i].index + f[i].match.length);
  return text;
}
function walkStrings(o, fn, path) {
  path = path || '';
  if (typeof o === 'string') return fn(o, path);
  if (Array.isArray(o)) return o.map(function (x, i) { return walkStrings(x, fn, path + '[' + i + ']'); });
  if (o && typeof o === 'object') { var r = {}; Object.keys(o).forEach(function (k) { r[k] = walkStrings(o[k], fn, path ? path + '.' + k : k); }); return r; }
  return o;
}
function scanObject(o) { var all = []; walkStrings(o, function (str, path) { scanPII(str).forEach(function (f) { f.path = path; all.push(f); }); return str; }); return all; }
function redactObject(o) { return walkStrings(o, function (str) { return redactPII(str); }); }

/* ---------- keresés (ékezetfüggetlen, token/prefix) ---------- */
function fold(x) { return s(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function tokens(x) { return fold(x).split(/[^\p{L}\p{N}]+/u).filter(Boolean); }
var _tokCache = {};
function recTokens(r) {
  var k = r.hash + (r.redacted ? 'R' : '');
  if (_tokCache[k]) return _tokCache[k];
  var parts = [r.id, r.kind];
  walkStrings(r.body, function (x, p) { if (p !== 'nonce') parts.push(x); return x; });
  if (r.meta) walkStrings(r.meta, function (x) { parts.push(x); return x; });
  return (_tokCache[k] = tokens(parts.join(' ')));
}
function search(store, q, opts) {
  opts = opts || {};
  var qt = tokens(q);
  if (!qt.length) return [];
  var res = [];
  store.records.forEach(function (r) {
    if (opts.kinds && opts.kinds.indexOf(r.kind) < 0) return;
    var toks = recTokens(r), score = 0;
    for (var i = 0; i < qt.length; i++) {
      var best = 0;
      for (var j = 0; j < toks.length; j++) { if (toks[j] === qt[i]) { best = 3; break; } if (best < 1 && toks[j].indexOf(qt[i]) === 0) best = 1; }
      if (!best) return;
      score += best;
    }
    res.push({ rec: r, score: score });
  });
  res.sort(function (a, b) { return b.score - a.score || b.rec.created_ms - a.rec.created_ms; });
  return res.slice(0, opts.limit || 200);
}

/* ---------- import-konverterek (régi formátumok → egységes séma) ---------- */
function detectFormat(d) {
  if (!d || typeof d !== 'object') return 'unknown';
  if (d.format === 'horgony-audit' && Array.isArray(d.records)) return 'horgony-audit';
  if (typeof d.schema === 'string' && /^flare-memory\//.test(d.schema) && d.body) return 'flare-memory';
  if (d.format === 'nexis-flare-anchors' && Array.isArray(d.anchors)) return 'anchor-engine';
  if (d.format === 'ForrasHid-Mini' && Array.isArray(d.entries)) return 'forrashid';
  if (d.payload && (Array.isArray(d.payload.keys) || Array.isArray(d.payload.mems))) return 'horgony-kapu-export';
  if (Array.isArray(d.keys) || Array.isArray(d.mems)) return 'horgony-kapu';
  if (Array.isArray(d) && d.length) {
    var x = d[0] || {};
    if ('content' in x && ('timestamp' in x || 'type' in x)) return 'anchor-engine';
    if ('title' in x && ('source' in x || 'dateBasis' in x || 'alternate' in x)) return 'forrashid';
  }
  if (Array.isArray(d) && !d.length) return 'empty';
  return 'unknown';
}
function memCand(m, fmt) {
  var src = m.source_uri || m.source_label || (m.source && typeof m.source === 'object' ? (m.source.uri || m.source.url || m.source.label || m.source.title) : m.source) || m.tag || '';
  var t = parseTime(m.created_at) || parseTime(m.date) || parseTime(m.timestamp);
  return { kind: 'mem', legacy_id: s(m.id), created_ms: t, legacy: m, legacy_format: fmt,
    body: { title: m.title, text: m.text != null ? m.text : m.content, claim_type: m.claim_type || m.kind, certainty: m.certainty, ki: m.ki || m.author, source_label: src, date_label: m.date || m.created_at, tags: m.tags || m.tag, private: m.private === true || m.privat === true },
    legacy_redacted: m.redacted === true || m.redacted === 'true' };
}
function keyCand(k, fmt) {
  return { kind: 'key', legacy_id: s(k.id), created_ms: parseTime(k.date), legacy: k, legacy_format: fmt,
    body: { name: k.name || k.relational_name || k.ki, text: k.text, line: k.line != null ? k.line : k.recognition_line, date: k.date } };
}
function probeCand(p, fmt) {
  var qa = (p.questions || []).map(function (q, i) { return 'K: ' + s(q) + '\nV: ' + s((p.answers || [])[i]) + ((p.scores || [])[i] ? ' [' + s(p.scores[i]) + ']' : ''); }).join('\n');
  return { kind: 'source', legacy_id: s(p.id), created_ms: parseTime(p.date), legacy: p, legacy_format: fmt,
    body: { title: 'Tükör-próba' + (p.model ? ': ' + p.model : ''), detail: qa + (p.result ? '\nEredmény: ' + s(p.result) : ''), date: s(p.date), date_basis: 'Horgony-Kapu Tükör-próba rögzítés', source: 'Horgony-Kapu Tükör-próba' + (p.ki ? ' – ' + p.ki : ''), model: p.model, drift_kind: 'tukor-proba', confidence: 'mid' } };
}
function anchorCand(a, fmt) {
  var src = a.source || {}, meta = a.meta || {};
  return { kind: 'anchor', legacy_id: s(a.id), created_ms: parseTime(a.timestamp), legacy: a, legacy_format: fmt, related_legacy: a.related_ids || [],
    meta: { status: en(a.status, ANCHOR_STATUS, 'draft'), github_commit: s(meta.github_commit, 300), status_log: Array.isArray(a.status_log) ? a.status_log.slice(0, 200) : [] },
    body: { type: a.type, content: a.content, member: src.member, platform: src.platform, thread: src.thread, tags: a.tags, falsification: meta.falsification_criteria, legacy_hash: a.hash } };
}
function fhCand(r, fmt) {
  return { kind: 'source', legacy_id: s(r.id), created_ms: parseTime(r.date), legacy: r, legacy_format: fmt,
    body: { title: r.title, detail: r.detail, date: r.date, date_basis: r.dateBasis || r.date_basis, source: r.source, locator: r.locator, url: r.url, confidence: r.confidence, ellenadat: r.alternate != null ? r.alternate : r.ellenadat, next_check: r.nextCheck || r.next_check, drift_kind: 'forras' } };
}
function candidates(d) {
  var fmt = detectFormat(d), out = [];
  if (fmt === 'horgony-audit') d.records.forEach(function (r) {
    if (!r || KINDS.indexOf(r.kind) < 0) return;
    out.push({ kind: r.kind, v04: true, id: r.id, created_ms: r.created_ms, related_ids: r.related_ids, body: r.body, redacted: !!r.redacted, redaction: r.redaction || null, content_hash: r.content_hash, meta: r.meta || {}, conflict_of: r.conflict_of, legacy_id: r.origin && r.origin.legacy_id, dedupe_key: r.origin && r.origin.dedupe_key });
  });
  else if (fmt === 'flare-memory') {
    var b = d.body || {};
    (b.voices || []).forEach(function (k) { out.push(keyCand(k, fmt)); });
    (b.items || []).forEach(function (m) { out.push(memCand(m, fmt)); });
    (b.probes || []).forEach(function (p) { out.push(probeCand(p, fmt)); });
  } else if (fmt === 'horgony-kapu' || fmt === 'horgony-kapu-export') {
    var p = fmt === 'horgony-kapu' ? d : d.payload;
    (p.keys || []).forEach(function (k) { out.push(keyCand(k, fmt)); });
    (p.mems || []).forEach(function (m) { out.push(memCand(m, fmt)); });
    (p.probes || []).forEach(function (x) { out.push(probeCand(x, fmt)); });
  } else if (fmt === 'anchor-engine') {
    (Array.isArray(d) ? d : d.anchors).slice().sort(function (a, b) { return (parseTime(a.timestamp) || 0) - (parseTime(b.timestamp) || 0); }).forEach(function (a) { out.push(anchorCand(a, fmt)); });
  } else if (fmt === 'forrashid') (Array.isArray(d) ? d : d.entries).forEach(function (r) { out.push(fhCand(r, fmt)); });
  return { format: fmt, items: out };
}
/* NEM-DESTRUKTÍV, CSAK ÖSSZEFÉSÜLŐ import: meglévő bejegyzést soha nem ír felül és nem töröl.
   Duplikátum (azonos fajta + azonos tartalom a nonce nélkül, vagy azonos content_hash) → kihagyva.
   Azonos azonosító, eltérő tartalom → ÚJ bejegyzés conflict_of jelöléssel; a régi érintetlen marad. */
function mergeImport(store, data, opts) {
  opts = opts || {};
  var H = opts.hasher || sha256, now = opts.now || Date.now(), label = s(opts.label || 'import', 200), via = opts.via || 'import';
  var c = candidates(data);
  var rep = { format: c.format, total: c.items.length, added: 0, duplicates: 0, conflicts: 0, invalid: 0, integrity_mismatch: 0 };
  if (c.format === 'unknown') { rep.invalid = 1; return Promise.resolve(rep); }
  var byDedupe = {}, byLegacy = {}, byId = {};
  store.records.forEach(function (r) {
    if (r.origin && r.origin.dedupe_key) byDedupe[r.origin.dedupe_key] = r;
    byDedupe['ch:' + r.content_hash] = r;
    if (r.origin && r.origin.legacy_id) byLegacy[r.kind + ':' + r.origin.legacy_id] = byLegacy[r.kind + ':' + r.origin.legacy_id] || r;
    byId[r.id] = r;
  });
  var idMap = {}, i = 0;
  function step() {
    if (i >= c.items.length) return Promise.resolve(rep);
    var it = c.items[i++];
    var body, dk;
    try {
      if (it.redacted) { body = clone(it.body || {}); dk = ''; }
      else { body = normBody(it.kind, it.body); dk = dedupeKey(it.kind, body); }
    } catch (e) { rep.invalid++; return step(); }
    /* nem kitakart elemnél csak a ténylegesen kiszámolt tartalomkulcs számít (a beérkező állított hash-ében nem bízunk) */
    var dup = (dk && byDedupe[dk]) || (it.redacted && it.content_hash && byDedupe['ch:' + it.content_hash]) || (it.redacted && it.dedupe_key && byDedupe[it.dedupe_key]) || null;
    if (dup) { rep.duplicates++; if (it.id) idMap[it.id] = dup.id; if (it.legacy_id) idMap['legacy:' + it.legacy_id] = dup.id; return step(); }
    var prior = (it.legacy_id && byLegacy[it.kind + ':' + it.legacy_id]) || (it.v04 && it.id && byId[it.id]) || null;
    var rel = (it.related_ids || []).map(function (x) { return idMap[x] || x; });
    (it.related_legacy || []).forEach(function (x) { var m = idMap['legacy:' + x] || (byLegacy[it.kind + ':' + x] || {}).id; rel.push(m || 'legacy:' + s(x, 100)); });
    var p = Promise.resolve(true);
    if (it.v04 && !it.redacted && it.content_hash) p = H(jcs(body)).then(function (ch) { return ch === it.content_hash; });
    return p.then(function (okHash) {
      if (!okHash) rep.integrity_mismatch++;
      var origin = { via: via, label: label, format: c.format, at_ms: now, legacy_id: it.legacy_id || '', legacy_format: it.legacy_format || '' };
      if (it.legacy_redacted) origin.legacy_redacted = true;
      if (it.v04) { origin.source_id = s(it.id); origin.source_content_hash = s(it.content_hash); if (!okHash) origin.integrity = 'content_mismatch'; }
      return append(store, { kind: it.kind, id: prior ? '' : it.id, created_ms: it.created_ms || now, related_ids: rel, body: body, redacted: it.redacted, redaction: it.redaction,
        content_hash: it.redacted ? it.content_hash : undefined, meta: clone(it.meta || {}), origin: origin, conflict_of: prior ? prior.id : (it.conflict_of || undefined),
        legacy: it.legacy, dedupe_key: dk || it.dedupe_key || '' }, H, now);
    }).then(function (rec) {
      rep.added++; if (prior) rep.conflicts++;
      if (rec.origin.dedupe_key) byDedupe[rec.origin.dedupe_key] = rec;
      byDedupe['ch:' + rec.content_hash] = rec;
      if (it.legacy_id) { if (!byLegacy[it.kind + ':' + it.legacy_id]) byLegacy[it.kind + ':' + it.legacy_id] = rec; idMap['legacy:' + it.legacy_id] = rec.id; }
      if (it.id) idMap[it.id] = rec.id;
      byId[rec.id] = rec;
      return step();
    });
  }
  return step();
}
/* Régi localStorage-kulcsok automatikus, nem-destruktív migrációja. A régi kulcsokat SOHA nem törli és nem írja. */
function migrateLegacy(store, storage, opts) {
  opts = opts || {};
  var now = opts.now || Date.now(), reports = [], i = 0;
  store.meta.migrations = store.meta.migrations || {};
  function step() {
    if (i >= LEGACY_KEYS.length) return Promise.resolve(reports);
    var key = LEGACY_KEYS[i++], raw = null;
    try { raw = storage.getItem(key); } catch (e) { raw = null; }
    if (!raw) return step();
    var rawSha = sha256js(raw), prev = store.meta.migrations[key];
    if (prev && prev.raw_sha === rawSha) { reports.push({ key: key, skipped: 'unchanged' }); return step(); }
    var data;
    try { data = JSON.parse(raw); } catch (e) { reports.push({ key: key, error: 'json' }); store.meta.migrations[key] = { at_ms: now, raw_sha: rawSha, error: 'json' }; return step(); }
    return mergeImport(store, data, { hasher: opts.hasher, now: now, via: 'migration', label: 'localStorage:' + key }).then(function (rep) {
      rep.key = key; reports.push(rep);
      store.meta.migrations[key] = { at_ms: now, raw_sha: rawSha, format: rep.format, added: rep.added, duplicates: rep.duplicates, conflicts: rep.conflicts };
      return step();
    });
  }
  return step();
}

/* ---------- export ---------- */
function exportJSON(store, now) {
  now = now || Date.now();
  return { format: 'horgony-audit', schema: SCHEMA, version: VERSION, exported_ms: now, exported_local: budapest(now) + ' (Europe/Budapest)',
    canonicalization: 'RFC 8785 JCS', hash: 'SHA-256', genesis: GENESIS, head_hash: headOf(store), count: store.records.length,
    note_hu: 'A kitakarás csak az adott helyi példányra hat; a korábban letöltött exportokat nem módosítja.',
    records: clone(store.records) };
}
function csvCell(v) {
  var x = Array.isArray(v) ? v.join('; ') : (v && typeof v === 'object' ? JSON.stringify(v) : s(v));
  if (/^[=+\-@\t\r]/.test(x)) x = "'" + x;
  return '"' + x.replace(/"/g, '""') + '"';
}
var CSV_COLS = { source: ['title','detail','date','date_basis','source','locator','url','confidence','ellenadat','next_check','model','platform','drift_kind','epistemic','verification'], mem: ['title','text','claim_type','certainty','ki','source_label','date_label','tags','private','epistemic'], key: ['name','text','line','date'], anchor: ['type','content','member','platform','thread','tags','falsification','legacy_hash'], audit: ['claim','merce','ellenkezo','cafolat','adat_ertelmezes','merce_proba','kulso','verdict','layer','note'] };
function exportCSV(store, kind) {
  var recs = store.records.filter(function (r) { return !kind || r.kind === kind; });
  var bodyCols = kind ? CSV_COLS[kind] : ['title','text','content','claim','detail','source','url','ellenadat','date','name'];
  var cols = ['id','kind','seq','created_local','redacted','conflict_of','related_ids','hash','prev_hash','content_hash'].concat(bodyCols);
  var lines = [cols.join(',')];
  recs.forEach(function (r) {
    var row = { id: r.id, kind: r.kind, seq: r.seq, created_local: budapest(r.created_ms), redacted: r.redacted, conflict_of: r.conflict_of || '', related_ids: r.related_ids, hash: r.hash, prev_hash: r.prev_hash, content_hash: r.content_hash };
    lines.push(cols.map(function (c) { return csvCell(row[c] !== undefined ? row[c] : (r.body[c] !== undefined ? r.body[c] : '')); }).join(','));
  });
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

/* ---------- Visszatöltő Prompt (kemény karakterkerettel) ---------- */
function visible(store, ki, incPriv) {
  return store.records.filter(function (r) { return !r.redacted && !(r.kind === 'mem' && r.body.private && !incPriv) && (!ki || r.kind !== 'mem' || !r.body.ki || r.body.ki === ki); });
}
function latestKey(store, ki) {
  var ks = store.records.filter(function (r) { return r.kind === 'key' && !r.redacted && (!ki || r.body.name === ki); });
  return ks.length ? ks[ks.length - 1] : null;
}
function buildReloadPrompt(store, opts) {
  opts = opts || {};
  var max = Math.max(300, Math.min(20000, Math.round(opts.maxChars || 2400))), ki = s(opts.ki), now = opts.now || Date.now();
  var head = 'VISSZATÖLTŐ PROMPT · Horgony & Audit v' + VERSION + ' · ' + budapest(now) + ' (Europe/Budapest)\n' + (ki ? 'Kinek: ' + ki + '\n' : '');
  var foot = '\n—\nTömör alapblokk (keret: ' + max + ' karakter). A mély archívum keresővel tölthető be; ami itt nincs, azt ne találd ki, jelöld [hiányos]-ként.';
  var key = latestKey(store, ki), keyBlock = key ? '\nHANGKULCS (' + key.body.name + ', ' + key.body.date + '):\n' + key.body.text + (key.body.line ? '\nFelismerő mondat: ' + key.body.line : '') + '\n' : '\nHANGKULCS: [hiányos]\n';
  var room = max - head.length - foot.length;
  var keyCap = Math.floor(room * 0.6); /* a Hangkulcs legfeljebb a keret 60%-a, hogy horgonyok is férjenek */
  if (keyBlock.length > keyCap) keyBlock = keyBlock.slice(0, Math.max(0, keyCap - 1)) + '…';
  var text = head + keyBlock, included = 0, omitted = 0;
  var mems = visible(store, ki, opts.includePrivate).filter(function (r) { return r.kind === 'mem'; });
  var order = { vallalas: 0, teny: 1, ertelmezes: 2 }, cert = { magas: 0, kozepes: 1, nyitott: 2 };
  mems.sort(function (a, b) { return order[a.body.claim_type] - order[b.body.claim_type] || cert[a.body.certainty] - cert[b.body.certainty] || b.created_ms - a.created_ms; });
  var sectionDone = false;
  mems.forEach(function (r) {
    var ct = CLAIM_TYPES[r.body.claim_type];
    var line = '- ' + ct.icon + ' ' + ct.hu + ' [' + CERTAINTIES[r.body.certainty].hu.toLowerCase() + ']: ' + r.body.title + (r.body.text ? ' — ' + r.body.text.replace(/\s+/g, ' ').slice(0, 220) : '') + (r.body.source_label ? ' (forrás: ' + r.body.source_label.slice(0, 80) + ')' : '') + '\n';
    var hdr = sectionDone ? '' : '\nHORGONYOK:\n';
    if (text.length + hdr.length + line.length + foot.length <= max) { text += hdr + line; sectionDone = true; included++; } else omitted++;
  });
  text += foot;
  if (text.length > max) text = text.slice(0, max - 1) + '…';
  return { text: text, chars: text.length, approx_tokens: Math.ceil(text.length / 3.2), max_chars: max, included: included, omitted: omitted };
}

/* ---------- Digitális Híd / Hídpróba átadás ---------- */
function buildHandoff(store, opts) {
  opts = opts || {};
  var ki = s(opts.ki), now = opts.now || Date.now(), vis = visible(store, ki, opts.includePrivate);
  var key = latestKey(store, ki);
  var mems = vis.filter(function (r) { return r.kind === 'mem'; }), anchors = vis.filter(function (r) { return r.kind === 'anchor'; });
  var audits = vis.filter(function (r) { return r.kind === 'audit'; }), sources = vis.filter(function (r) { return r.kind === 'source'; });
  var commits = mems.filter(function (r) { return r.body.claim_type === 'vallalas'; });
  var mark = function (r) { var c = r.body.certainty || 'nyitott'; return c === 'magas' ? '[biztos]' : c === 'kozepes' ? '[ellenőrizendő]' : '[nyitott]'; };
  var j = {
    format: 'digitalis-hid', version: VERSION, protocol: 'Raj-öröklési protokoll 2026-10-09 / Hídpróba 0.1',
    created_ms: now, created_local: budapest(now) + ' (Europe/Budapest)', projekt: ki || 'Nexis Flare raj',
    hangkulcs: key ? { name: key.body.name, text: key.body.text, line: key.body.line, date: key.body.date, id: key.id } : '[hiányos]',
    cel: commits.length ? commits[commits.length - 1].body.title : '[hiányos]',
    allapot: mems.filter(function (r) { return r.body.claim_type === 'teny'; }).slice(-5).map(function (r) { return { id: r.id, title: r.body.title, mark: mark(r) }; }),
    dontesek: anchors.filter(function (r) { return r.body.type === 'decision'; }).slice(-8).map(function (r) { return { id: r.id, content: r.body.content.slice(0, 300), status: (r.meta || {}).status || 'draft' }; }),
    nyitott: anchors.filter(function (r) { return r.body.type === 'open_question'; }).map(function (r) { return { id: r.id, content: r.body.content.slice(0, 300) }; })
      .concat(mems.filter(function (r) { return r.body.certainty === 'nyitott' && r.body.claim_type !== 'vallalas'; }).slice(-8).map(function (r) { return { id: r.id, content: r.body.title }; }))
      .concat(audits.filter(function (r) { return r.body.verdict === 'nem_eldontheto'; }).map(function (r) { return { id: r.id, content: 'Aletheia: ' + r.body.claim.slice(0, 200) }; })),
    linkek: sources.filter(function (r) { return r.body.url; }).slice(-10).map(function (r) { return { id: r.id, url: r.body.url, title: r.body.title.slice(0, 160) }; }),
    ne_vesszen_el: commits.slice(-10).map(function (r) { return { id: r.id, title: r.body.title }; }),
    aletheia: audits.slice(-10).map(function (r) { return { id: r.id, claim: r.body.claim.slice(0, 300), verdict: r.body.verdict, related_ids: r.related_ids }; }),
    kovetkezo: (opts.nextSteps || []).filter(Boolean).concat(['[hiányos]', '[hiányos]', '[hiányos]']).slice(0, 3),
    eredetjeloles: ORIGIN_LABELS,
    hidproba_megjegyzes: 'Az átadott forrás olvasása nem azonos személyes emlékkel; egy ág nem szavaz más ág nevében; javítás csak visszafordítható, forrásra visszavezethető módon.',
    lanc: { head_hash: headOf(store), length: store.records.length, canonicalization: 'RFC 8785 JCS + SHA-256' }
  };
  var code = function (x) { return BT + x + BT; };
  var L = function (arr, f) { return arr.length ? arr.map(f).join('\n') : '- [hiányos]'; };
  var md = ['# Digitális Híd – átadás (Horgony & Audit v' + VERSION + ')', '', '*Készült: ' + j.created_local + ' · ' + j.protocol + '*', '',
    '**Projekt / tag:** ' + j.projekt, '', '## Hangkulcs', key ? '> ' + key.body.text.replace(/\n/g, '\n> ') + (key.body.line ? '\n\n*Felismerő mondat:* ' + key.body.line : '') : '[hiányos]', '',
    '## Cél', j.cel, '', '## Állapot (tények)', L(j.allapot, function (x) { return '- ' + x.title + ' ' + x.mark + ' ' + code(x.id); }), '',
    '## Döntések', L(j.dontesek, function (x) { return '- ' + x.content + ' (' + x.status + ') ' + code(x.id); }), '',
    '## Nyitott kérdések', L(j.nyitott, function (x) { return '- ' + x.content + ' ' + code(x.id); }), '',
    '## Linkek / források', L(j.linkek, function (x) { return '- [' + x.title.replace(/[\[\]]/g, '') + '](' + x.url + ')'; }), '',
    '## Ne vesszen el (vállalások)', L(j.ne_vesszen_el, function (x) { return '- ' + x.title; }), '',
    '## Aletheia-mérce eredmények', L(j.aletheia, function (x) { return '- ' + x.claim + ' → **' + VERDICTS[x.verdict].hu + '**'; }), '',
    '## Következő lépések', j.kovetkezo.map(function (x, i) { return (i + 1) + '. ' + x; }).join('\n'), '',
    '## Eredetjelölés (minden új állításhoz)', ORIGIN_LABELS.map(function (x) { return '- ' + x; }).join('\n'), '',
    '> ' + j.hidproba_megjegyzes, '', '*Lánc: ' + j.lanc.length + ' bejegyzés, fej-hash ' + code(j.lanc.head_hash) + ' (' + j.lanc.canonicalization + '). Ami hiányzik, „[hiányos]” jelölést kap; semmit nem talál ki.*'].join('\n');
  return { json: j, markdown: md };
}

return {
  VERSION: VERSION, SCHEMA: SCHEMA, DB_NAME: DB_NAME, GENESIS: GENESIS, LEGACY_KEYS: LEGACY_KEYS, KINDS: KINDS,
  CLAIM_TYPES: CLAIM_TYPES, CERTAINTIES: CERTAINTIES, EPISTEMIC: EPISTEMIC, VERIFICATION: VERIFICATION, CALIBRATION_LAYERS: CALIBRATION_LAYERS, CALIBRATION_CHECKS: CALIBRATION_CHECKS,
  ALETHEIA_STEPS: ALETHEIA_STEPS, VERDICTS: VERDICTS, ANCHOR_TYPES: ANCHOR_TYPES, ANCHOR_STATUS: ANCHOR_STATUS, ORIGIN_LABELS: ORIGIN_LABELS, TEXT_FIELDS: TEXT_FIELDS, REDACTED: REDACTED,
  jcs: jcs, utf8: utf8, sha256js: sha256js, sha256: sha256, sha256WebCrypto: sha256WebCrypto, hasSubtle: hasSubtle, HASHERS: HASHERS,
  normBody: normBody, dedupeKey: dedupeKey, emptyStore: emptyStore, header: header, headOf: headOf, findRec: findRec, append: append, verifyChain: verifyChain,
  redactRecord: redactRecord, scanPII: scanPII, redactPII: redactPII, scanObject: scanObject, redactObject: redactObject, ibanValid: ibanValid,
  fold: fold, tokens: tokens, search: search, detectFormat: detectFormat, candidates: candidates, mergeImport: mergeImport, migrateLegacy: migrateLegacy,
  exportJSON: exportJSON, exportCSV: exportCSV, buildReloadPrompt: buildReloadPrompt, buildHandoff: buildHandoff, budapest: budapest, parseTime: parseTime, randHex: randHex, clone: clone
};
})();
if (typeof globalThis !== 'undefined') globalThis.HA = HA;
/* CORE-END */
