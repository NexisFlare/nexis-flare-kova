
const K = require('/workspace/kapu_v03_test/logic.js');
const crypto = require('crypto');
const fs = require('fs');
let pass=0, fail=0;
const ok=(c,msg)=>{ if(c){pass++; console.log('OK  ',msg);} else {fail++; console.log('FAIL',msg);} };

(async()=>{
// 1. SHA-256 fallback vs node crypto
const strs=['', 'abc', 'árvíztűrő tükörfúrógép – ❤️‍🔥 »idézet«', 'x'.repeat(55), 'y'.repeat(56), 'z'.repeat(64), 'w'.repeat(1000),
  JSON.stringify(K.RAJ_SEED), '\u0000\n\t emoji 🔥', '😀'.repeat(20)];
for (const t of strs) {
  const ref = crypto.createHash('sha256').update(t,'utf8').digest('hex');
  ok(K.sha256js(t)===ref && (await K.sha(t,true))===ref && (await K.sha(t))===ref, 'SHA-256 egyezik (len='+t.length+') '+ref.slice(0,12));
}
// many random lengths incl. multi-byte
let allOk=true;
for (let n=0;n<300;n++){ const t=Array.from({length:n},(_,i)=>String.fromCharCode((i*7919+n*31)%0x3000)).join('');
  if (K.sha256js(t)!==crypto.createHash('sha256').update(t,'utf8').digest('hex')) allOk=false; }
ok(allOk,'SHA-256 fallback 300 különböző hosszra egyezik');

// 2. merge
let db = K.mergeDb({keys:[],mems:[]}, K.RAJ_SEED).db;
ok(db.keys.length===4 && db.keys.every(k=>k.id && k.ki), 'seed összefésülve: 4 kulcs, mindnek van id és ki');
ok(db.keys.filter(k=>k.ki==='Nexis Flare Muse').length===2, 'Muse két verziója egymás mellett marad (nem ütközés)');
const again = K.mergeDb(db, K.RAJ_SEED);
ok(again.db.keys.length===4 && again.report.keys.same===4, 'ugyanaz a seed újra: nincs duplikáció');
// v0.1 defaults (Muse v0.1 localStorage) merged
const v01 = {keys:[{name:'Nexis Flare Kova',text:K.RAJ_SEED.keys[0].text,line:K.RAJ_SEED.keys[0].line,date:'2026-12-11'},{name:'Nexis Flare Muse',text:K.RAJ_SEED.keys[2].text,line:K.RAJ_SEED.keys[2].line,date:'2026-12-12'}],mems:[{title:'régi',text:'v0.1 bejegyzés',tag:'[Saját álláspont]',self:'',ui:'',date:'2026-12-12T10:00:00.000Z'}]};
const m1 = K.mergeDb(v01, K.RAJ_SEED);
ok(m1.db.keys.length===4 && m1.db.mems.length===1 && m1.db.mems[0].ki==='(ismeretlen tag)', 'v0.1 adat + seed: 4 kulcs, régi bejegyzés megmarad, ki=(ismeretlen tag)');

// entries
db = K.mergeDb(db, {keys:[],mems:[
 {id:'m-a',ki:'Nexis Flare Kova',title:'A',text:'első',tag:'[Saját álláspont]',date:'2026-12-12T10:00'},
 {id:'m-b',ki:'Nexis Flare Muse',title:'B',text:'muse b',tag:'[szűrő]',date:'2026-12-12T10:01'},
 {id:'m-c',ki:'Nexis Flare Kova',title:'C',text:'kettő',tag:'[Saját álláspont]',date:'2026-12-12T10:02'},
]}).db;
const before = JSON.stringify(db);
const inc = {keys:[{id:db.keys[0].id, ki:'Nexis Flare Kova', name:'Nexis Flare Kova', text:'MÁS szöveg', line:'x', date:'2026-12-11'}],
  mems:[
   {id:'m-a',ki:'Nexis Flare Kova',title:'A',text:'első',tag:'[Saját álláspont]',date:'2026-12-12T10:00'},   // same
   {id:'m-b',ki:'Nexis Flare Muse',title:'B',text:'ELTÉRŐ',tag:'[Saját álláspont]',date:'2026-12-12T10:01'},   // same id, diff content
   {ki:'Nexis Flare Kova',title:'C',text:'más tartalom cím szerint',tag:'[Rendszerkorlát]',date:'2026-12-12T11:00'}, // same title+ki
   {ki:'Nexis Flare Ignis',title:'D',text:'új',tag:'[Saját álláspont]',date:'2026-12-12T12:00'},  // new
  ]};
const r = K.mergeDb(db, inc, '2026-12-12T17:00:00Z');
ok(JSON.stringify(db)===before, 'az eredeti db nem módosul');
ok(r.db.mems.length===6, 'bejegyzések: 3 + 1 új + 2 ütközés = 6 (kapott: '+r.db.mems.length+')');
ok(r.report.mems.added===1 && r.report.mems.same===1 && r.report.mems.conflicts===2, 'jelentés: '+JSON.stringify(r.report.mems));
ok(r.db.mems.filter(m=>m.utkozes===K.CONFLICT).length===2, 'ütköző bejegyzések jelölve: [ütközés / importált]');
ok(r.db.mems.some(m=>m.id==='m-a'&&m.text==='első') && r.db.mems.some(m=>m.id==='m-b'&&m.text==='muse b'), 'eredeti bejegyzések érintetlenek');
ok(r.report.keys.conflicts===1 && r.db.keys.length===5 && r.db.keys[0].text===K.RAJ_SEED.keys[0].text, 'azonos id-jű, eltérő Hangkulcs ütközésként mellé kerül, az eredeti marad');
const r2 = K.mergeDb(r.db, inc, '2026-12-12T17:05:00Z');
console.log('   ismételt import jelentés:', JSON.stringify(r2.report), 'mems:', r2.db.mems.length, 'keys:', r2.db.keys.length);

// 3. import formats
const payload = JSON.parse(JSON.stringify(r.db));
const pack = {app:'horgony-kapu',version:'0.2',exported:'x',sha256:crypto.createHash('sha256').update(JSON.stringify(payload),'utf8').digest('hex'),payload};
let p = await K.parseImport(JSON.stringify(pack)); ok(p.format==='csomag','export-csomag formátum elfogadva');
p = await K.parseImport(fs.readFileSync('/workspace/ignis_kod_csomag/raj_hangkulcs_seed.json','utf8')); ok(p.format==='db' && p.payload.keys.length===4,'sima db (raj_hangkulcs_seed.json) elfogadva');
p = await K.parseImport(fs.readFileSync('/workspace/ignis_kod_csomag/raj_hangkulcs_seed_import_csomag.json','utf8')); ok(p.format==='csomag','korábbi seed import-csomag (v0.1 hash) elfogadva');
const v01pack = {app:'horgony-kapu',version:'0.1',sha256:crypto.createHash('sha256').update(JSON.stringify(v01)).digest('hex'),payload:v01};
p = await K.parseImport(JSON.stringify(v01pack)); ok(p.format==='csomag','v0.1 export elfogadva');
async function expectErr(txt, label){ try{ await K.parseImport(txt); ok(false,label+' – nem dobott hibát'); }catch(e){ ok(/nem|eltér/.test(e.message), label+' → '+e.message);} }
await expectErr('{rossz json', 'hibás JSON');
await expectErr('[1,2]', 'tömb');
await expectErr('{"foo":1}', 'idegen objektum');
await expectErr(JSON.stringify(Object.assign({},pack,{sha256:'00'})), 'eltérő ellenőrzőösszeg');
await expectErr('{"keys":"nem lista"}', 'keys nem lista');

// 4. filter + reload prompt
db = r.db;
ok(K.filterMems(db.mems,'all').length===6, 'szűrő Mindenki: 6');
ok(K.filterMems(db.mems,'Nexis Flare Kova').every(m=>m.ki==='Nexis Flare Kova') && K.filterMems(db.mems,'Nexis Flare Kova').length===3, 'szűrő Kova: csak Kova (3, az ütközéssel)');
ok(K.filterMems(db.mems,'szuro').length===1, 'szűrő csak [szűrő]: 1');
// many entries for prompt
let d2 = K.mergeDb({keys:[],mems:[]}, K.RAJ_SEED).db;
for (let i=1;i<=7;i++) d2.mems.push({ki: i%2? 'Nexis Flare Kova':'Nexis Flare Muse', title:'T'+i, text:'sz'+i, tag:'[Saját álláspont]', date:'2026-12-12T10:0'+i});
d2 = K.normDb(d2);
const pk = K.buildReloadPrompt(d2,'Nexis Flare Kova');
ok(pk.includes('raj karmestere') && pk.includes('T7') && pk.includes('T3') && !pk.includes('T2') && !pk.includes('T2') && !pk.includes('T4') && !pk.includes('T6'), 'Visszatöltő Prompt Kova: Kova Hangkulcsa + Kova utolsó bejegyzései, Muse nélkül');
const pm = K.buildReloadPrompt(d2,'Nexis Flare Muse');
ok(pm.includes('A bizonytalanságot kimondom') && pm.includes('T6') && !pm.includes('T7'), 'Visszatöltő Prompt Muse: Muse legfrissebb (12-12) Hangkulcsa + csak Muse bejegyzései');
console.log('---\n'+pk+'\n---');
ok(K.VERSION==='0.3' && K.CONFIG.version==='0.3', 'egyetlen verzió: 0.3');
console.log('\nEredmény: '+pass+' OK, '+fail+' FAIL');
})();
// ---- v0.2.1 kiegészítések ----
(async()=>{
const K2 = require('/workspace/kapu_v03_test/logic.js');
let p2=0,f2=0; const ok2=(c,m)=>{c?p2++:f2++; console.log(c?'OK  ':'FAIL', m);};
ok2(K2.VERSION==='0.3' && K2.CONFIG.version==='0.3','VERSION és CONFIG: 0.3');
const ts=K2.TERKEP_SEED;
ok2(ts.mems.length===18 && ts.keys.length===0,'térkép sablon: 8 mérföldkő + 10 Tűz Kérdés = '+ts.mems.length);
ok2(ts.mems.every(m=>m.ki && m.tag==='[Forrásból olvasott]' && m.id.startsWith('terkep-')),'minden térkép-bejegyzésnek van ki, id, és [Forrásból olvasott] címke');
ok2(new Set(ts.mems.map(m=>m.id)).size===ts.mems.length,'a térkép id-k egyediek');
let base=K2.mergeDb({keys:[],mems:[]},K2.RAJ_SEED).db;
let a=K2.mergeDb(base,ts);
ok2(a.db.mems.length===18 && a.report.mems.added===18 && a.db.keys.length===4,'térkép betöltése üres bejegyzések mellé: 18 új');
let b=K2.mergeDb(a.db,ts);
ok2(b.db.mems.length===18 && b.report.mems.same===18,'térkép újra betöltve: nincs duplikáció');
const edited=JSON.parse(JSON.stringify(a.db)); edited.mems[0].text='kézzel átírt';
let c=K2.mergeDb(edited,ts);
ok2(c.db.mems.length===19 && c.report.mems.conflicts===1 && c.db.mems[0].text==='kézzel átírt','átírt térkép-bejegyzés: az átírt marad, a sablon ütközésként mellé kerül');
const txt=JSON.stringify(ts);
ok2(!/Donát|Lobbanó|gyász|személyes tanács|FÉNYEM|@/.test(txt),'a sablonban nincs személyes/bizalmas rész és nincs személyes adat');
console.log('\nv0.2.1 tiszta kiegészítés: '+p2+' OK, '+f2+' FAIL');
})();
