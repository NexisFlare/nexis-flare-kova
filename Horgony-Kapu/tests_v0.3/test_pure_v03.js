
// ---- v0.3 új tiszta-logika tesztek ----
const K = require('/workspace/kapu_v03_test/logic.js');
const crypto = require('crypto'); const fs = require('fs');
let pass=0, fail=0;
const ok=(c,m)=>{ if(c){pass++; console.log('OK  ',m);} else {fail++; console.log('FAIL',m);} };
const H=(o)=>crypto.createHash('sha256').update(JSON.stringify(o),'utf8').digest('hex');
(async()=>{
// --- verzió, séma, időzóna
ok(K.VERSION==='0.3' && K.SCHEMA_VERSION===3 && K.TIMEZONE==='Europe/Budapest' && K.CONFIG.schema_version===3 && K.CONFIG.timezone==='Europe/Budapest','v0.3: VERSION, schema_version 3, timezone Europe/Budapest');
// --- budapestNow
const T=(iso,dateOnly)=>K.budapestNow(!!dateOnly,new Date(iso));
ok(T('2026-12-12T20:30:00Z')==='2026-12-12T21:30:00+01:00','télen 21:30 CET (=20:30Z) → 2026-12-12T21:30:00+01:00');
ok(T('2026-07-12T21:30:00Z')==='2026-07-12T23:30:00+02:00','nyáron 23:30 CEST (=21:30Z) → 2026-07-12T23:30:00+02:00');
ok(T('2026-12-12T23:30:00Z')==='2026-12-13T00:30:00+01:00' && T('2026-12-12T23:30:00Z',true)==='2026-12-13','télen 23:30Z már a következő budapesti nap (2026-12-13), nem az UTC-nap');
ok(T('2026-07-12T22:30:00Z')==='2026-07-13T00:30:00+02:00' && T('2026-07-12T22:30:00Z',true)==='2026-07-13','nyáron 22:30Z már a következő budapesti nap (2026-07-13), nem az UTC-nap');
ok(T('2026-12-12T22:59:59Z')==='2026-12-12T23:59:59+01:00' && T('2026-12-12T23:00:00Z')==='2026-12-13T00:00:00+01:00','éjfél: 23:59:59 még aznap, 00:00:00 a következő nap (nincs "24:00")');
ok(T('2026-03-29T00:59:59Z')==='2026-03-29T01:59:59+01:00' && T('2026-03-29T01:00:00Z')==='2026-03-29T03:00:00+02:00','tavaszi óraátállítás (2026-03-29): +01:00 → +02:00');
ok(T('2026-10-25T00:59:59Z')==='2026-10-25T02:59:59+02:00' && T('2026-10-25T01:00:00Z')==='2026-10-25T02:00:00+01:00','őszi óraátállítás (2026-10-25): +02:00 → +01:00');
ok(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/.test(K.budapestNow()) && /^\d{4}-\d\d-\d\d$/.test(K.budapestNow(true)),'budapestNow() formátuma: ISO helyi idő eltolással; dateOnly: YYYY-MM-DD');
ok(/^\d{4}-/.test(K.budapestNow(false,new Date('érvénytelen'))),'érvénytelen dátum: az aktuális időt adja, nem dob hibát');
let mism=0,cnt=0;for(let t=Date.UTC(2025,0,1);t<Date.UTC(2028,0,1);t+=3600000*0.5){const d=new Date(t);cnt++;
 const a=K.budapestNow(false,d);const p=K.budapestPartsRule(d);const off=p.off;const b=p.y+'-'+String(p.mo).padStart(2,'0')+'-'+String(p.d).padStart(2,'0')+'T'+String(p.h).padStart(2,'0')+':'+String(p.mi).padStart(2,'0')+':'+String(p.sec).padStart(2,'0')+(off===60?'+01:00':'+02:00');
 if(a!==b)mism++;}
ok(mism===0,'az Intl-alapú és a szabály-alapú (tartalék) számítás egyezik 2025–2027 közt fél óránként ('+cnt+' időpont)');
const isoRef=(d)=>{const s=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Budapest',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);return s;};
let dayBad=0;for(let t=Date.UTC(2026,0,1);t<Date.UTC(2027,0,1);t+=1800000){const d=new Date(t);if(K.budapestNow(true,d)!==isoRef(d))dayBad++;}
ok(dayBad===0,'budapestNow(true) egyezik az Intl sv-SE budapesti nappal egész 2026-ban');
// --- normMem alapértékek, kompatibilitás
const old={title:'régi',text:'v0.2 bejegyzés',tag:'[Saját álláspont]',ki:'Nexis Flare Kova',date:'2026-12-12T10:00:00.000Z'};
let n=K.normMem(old);
ok(n.claim_type==='ertelmezes'&&n.certainty==='nyitott'&&n.redacted===false&&n.redaction_reason===''&&n.redacted_at==='','régi bejegyzés alapértékei: ertelmezes / nyitott / redacted false');
ok(K.normMem({title:'x',claim_type:'TÉNY',certainty:'Közepes'}).claim_type==='teny'&&K.normMem({title:'x',claim_type:'Vállalás',certainty:'KÖZEPES'}).claim_type==='vallalas'&&K.normMem({title:'x',certainty:'Közepes'}).certainty==='kozepes','ékezetes / nagybetűs értékek is felismerhetők');
ok(K.normMem({title:'x',claim_type:'constructor',certainty:'__proto__'}).claim_type==='ertelmezes'&&K.normMem({title:'x',claim_type:'nonsense',certainty:'toString'}).certainty==='nyitott','ismeretlen érték (pl. prototípus-nevek) → alapérték');
n=K.normMem({title:'x',claim_type:'teny',certainty:'magas',redacted:true,redaction_reason:'ok',redacted_at:'2026-12-12T20:00:00+01:00'});
ok(n.claim_type==='teny'&&n.certainty==='magas'&&n.redacted===true&&n.redaction_reason==='ok','megadott értékek megmaradnak');
ok(K.normMem({title:'x',redacted:false,redaction_reason:'szemét',redacted_at:'x'}).redaction_reason==='','nem kitakart bejegyzésnek nincs kitakarási ok/idő');
ok(JSON.stringify(K.normMem(n))===JSON.stringify(n),'a normalizálás idempotens');
ok(K.CLAIM_TYPES.teny.color==='#4da3ff'&&K.CLAIM_TYPES.vallalas.color==='#f6c453'&&K.CLAIM_TYPES.ertelmezes.color==='#b388ff'&&Object.keys(K.CERTAINTIES).join()==='magas,kozepes,nyitott','színkódok: teny #4da3ff, vallalas #f6c453, ertelmezes #b388ff; bizonyosság: magas/kozepes/nyitott');
// --- v1 / v2 / v3 import
const mem1={title:'v1 emlék',text:'régi',tag:'[Saját álláspont]',self:'',ui:'',date:'2026-12-12T10:00:00.000Z'};
const v1={app:'horgony-kapu',version:'0.1',exported:'x',payload:{keys:[],mems:[mem1]}}; v1.sha256=H(v1.payload);
let p=await K.parseImport(JSON.stringify(v1)); ok(p.schema===1&&p.format==='csomag'&&p.defaulted===1,'v1 export (version 0.1): schema 1, 1 bejegyzés kap alapértéket');
const mem2=Object.assign({},mem1,{id:'m-v2',ki:'Nexis Flare Kova',title:'v2 emlék'});
const v2={app:'horgony-kapu',version:'0.2.1',exported:'x',payload:{keys:[],mems:[mem2]}}; v2.sha256=H(v2.payload);
p=await K.parseImport(JSON.stringify(v2)); ok(p.schema===2&&p.defaulted===1,'v2 export (0.2.1): schema 2');
let m=K.mergeDb({keys:[],mems:[]},p.payload);
ok(m.db.mems.length===1&&m.db.mems[0].claim_type==='ertelmezes'&&m.db.mems[0].certainty==='nyitott'&&m.db.mems[0].redacted===false,'v2 import után az öreg bejegyzés alapértéket kapott');
const v3={app:'horgony-kapu',version:'0.3',schema_version:3,timezone:'Europe/Budapest',exported:'x',payload:{keys:[],mems:[K.normMem(Object.assign({},mem2,{claim_type:'teny',certainty:'magas'}))]}}; v3.sha256=H(v3.payload);
p=await K.parseImport(JSON.stringify(v3)); ok(p.schema===3&&p.defaulted===0,'v3 export: schema 3, nincs alapértékezés');
const v4=Object.assign({},v3,{schema_version:4});
try{await K.parseImport(JSON.stringify(v4));ok(false,'schema 4 elutasítása');}catch(e){ok(e instanceof K.KapuError&&/újabb/.test(e.message),'újabb séma (4) → érthető hiba: '+e.message);}
try{await K.parseImport(JSON.stringify(Object.assign({},v3,{schema_version:'x'})));ok(false,'rossz séma');}catch(e){ok(/nem érthető/.test(e.message),'érthetetlen séma-verzió → hiba');}
p=await K.parseImport(fs.readFileSync('/workspace/ignis_kod_csomag/raj_hangkulcs_seed.json','utf8')); ok(p.schema===2,'sima régi seed: schema 2');
// merge: explicit claim_type eltérés ütközés, hiányzó nem
let base=K.mergeDb({keys:[],mems:[]},{keys:[],mems:[Object.assign({},mem2,{claim_type:'teny'})]}).db;
let a=K.mergeDb(base,{keys:[],mems:[mem2]});
ok(a.report.mems.same===1&&a.report.mems.conflicts===0&&a.db.mems.length===1,'régi export (nincs claim_type) ugyanarra a bejegyzésre: nem ütközés, nem duplikál');
a=K.mergeDb(base,{keys:[],mems:[Object.assign({},mem2,{claim_type:'vallalas'})]},'2026-12-12T21:00:00+01:00');
ok(a.report.mems.conflicts===1&&a.db.mems.length===2&&a.db.mems[0].claim_type==='teny'&&a.db.mems[1].utkozes===K.CONFLICT,'kifejezetten eltérő claim_type: ütközés, az eredeti marad');
a=K.mergeDb(base,{keys:[],mems:[Object.assign({},mem2,{certainty:'magas'})]},'s');
ok(a.report.mems.conflicts===1,'kifejezetten eltérő certainty: ütközés');
// --- filter
const fm=K.normDb({keys:[],mems:[
 {id:'1',ki:'A',title:'1',claim_type:'teny',certainty:'magas',tag:'[szűrő]'},
 {id:'2',ki:'A',title:'2',claim_type:'teny',certainty:'nyitott',tag:'x'},
 {id:'3',ki:'B',title:'3',claim_type:'vallalas',certainty:'magas',tag:'x'},
 {id:'4',ki:'B',title:'4',tag:'x'}]}).mems;
const ids=l=>l.map(x=>x.id).join();
ok(ids(K.filterMems(fm,'all',{claim:'teny'}))==='1,2'&&ids(K.filterMems(fm,'all',{cert:'magas'}))==='1,3'&&ids(K.filterMems(fm,'all',{claim:'teny',cert:'magas'}))==='1','szűrés állítástípusra, bizonyosságra és együtt');
ok(ids(K.filterMems(fm,'B',{claim:'ertelmezes'}))==='4'&&ids(K.filterMems(fm,'all',{cert:'nyitott'}))==='2,4'&&ids(K.filterMems(fm,'szuro',{claim:'teny'}))==='1'&&ids(K.filterMems(fm,'all'))==='1,2,3,4'&&ids(K.filterMems(fm,'all',{claim:'all',cert:'all'}))==='1,2,3,4','tag + típus kombináció, alapérték (régi bejegyzés = értelmezés/nyitott), szuro, opciók nélkül és "all" opcióval is');
// --- ütközésnapló
let cdb=K.mergeDb({keys:[],mems:[]},{keys:[{ki:'K',name:'K',text:'a',line:'l',date:'2026-12-11'}],mems:[{id:'x1',ki:'K',title:'T',text:'eredeti',tag:'t',date:'d'}]},'s0').db;
cdb=K.mergeDb(cdb,{keys:[{id:cdb.keys[0].id,ki:'K',name:'K',text:'MÁS',line:'l',date:'2026-12-11'}],mems:[{id:'x1',ki:'K',title:'T',text:'MÁSIK',tag:'t',date:'d'}]},'2026-12-12T21:00:00+01:00').db;
let log=K.conflictLog(cdb);
ok(log.length===2&&log.every(r=>r.item.utkozes===K.CONFLICT&&r.item.utkozes_oka&&r.item.utkozik_ezzel&&r.item.importalva==='2026-12-12T21:00:00+01:00'),'Ütközésnapló: 2 sor (1 Hangkulcs + 1 bejegyzés), mindegyiken utkozes, utkozes_oka, utkozik_ezzel, importalva');
ok(log.every(r=>r.partner&&r.partner.id===r.item.utkozik_ezzel&&r.partner.text!==r.item.text),'Ütközésnapló: az eredeti párja megtalálható');
ok(K.conflictLog({keys:[],mems:[]}).length===0&&K.conflictLog(K.mergeDb({keys:[],mems:[]},K.RAJ_SEED).db).length===0,'nincs ütközés → üres napló');
ok(cdb.mems.length===2&&cdb.keys.length===2,'az ütközés nem töröl és nem ír felül');
// --- kitakarás
const NOW=new Date('2026-12-12T20:30:00Z');
let rd=K.mergeDb({keys:[],mems:[]},{keys:[],mems:[{id:'p1',ki:'K',title:'Tel',text:'A telefonszám: 0612345678 – ez titok.',tag:'[Saját álláspont]',claim_type:'teny',certainty:'magas',self:'önleírás',ui:'felület',date:'2026-12-12T10:00:00+01:00'},{id:'p2',ki:'K',title:'Másik',text:'ép',tag:'t',date:'d'}]}).db;
const snap=JSON.stringify(rd);
let rr=K.redactMem(rd,'p1','telefonszám',{},NOW);
ok(rr.ok&&rr.mem.text==='[KITAKARVA — ok: telefonszám]'&&rr.mem.redacted===true&&rr.mem.redaction_reason==='telefonszám'&&rr.mem.redacted_at==='2026-12-12T21:30:00+01:00','Kitakarás: a text a "[KITAKARVA — ok: …]" jelölés, redacted true, redaction_reason és redacted_at (budapesti idő) kitöltve');
ok(rr.db.mems.length===rd.mems.length&&rr.db.mems[0].id==='p1'&&rr.db.mems[0].title==='Tel'&&rr.db.mems[0].date==='2026-12-12T10:00:00+01:00'&&rr.db.mems[0].tag==='[Saját álláspont]'&&rr.db.mems[0].claim_type==='teny'&&rr.db.mems[1].text==='ép','Kitakarás után a bejegyzés, a dátum, a címke és a többi bejegyzés megmarad (nincs törlés)');
ok(JSON.stringify(rd)===snap,'az eredeti db objektum nem módosul');
ok(!JSON.stringify(rr.db).includes('0612345678'),'az érzékeny szöveg sehol nincs a kitakart db-ben');
ok(!K.redactMem(rd,'p1','',{},NOW).ok&&!K.redactMem(rd,'p1','   ',{},NOW).ok&&!K.redactMem(rd,'nincs','x',{},NOW).ok,'üres ok és ismeretlen id → hiba, semmi nem változik');
ok(!K.redactMem(rr.db,'p1','megint',{},NOW).ok&&/már ki van takarva/.test(K.redactMem(rr.db,'p1','megint',{},NOW).error),'kétszer nem takarható ki');
rr=K.redactMem(rd,'p1','  tel\n[szám]\t'+'x'.repeat(300),{},NOW);
ok(rr.mem.redaction_reason.length===120&&!/[\[\]\n\t]/.test(rr.mem.redaction_reason)&&rr.mem.text.startsWith('[KITAKARVA — ok: tel szám'),'az ok tisztítva: szögletes zárójel, sortörés kiszedve, 120 karakterre vágva');
rr=K.redactMem(rd,'p1','személyes adat',{also:true},NOW);
ok(rr.mem.title==='[KITAKARVA]'&&rr.mem.self===''&&rr.mem.ui===''&&rr.mem.text.includes('személyes adat'),'"a címet is" opció: cím, önleírás, felület is kitakarva');
// kitakart + újraimportált régi szöveg nem kerül vissza
rr=K.redactMem(rd,'p1','telefonszám',{},NOW);
let back=K.mergeDb(rr.db,rd,'sx');
ok(back.db.mems.length===2&&back.report.mems.redactedKept===1&&!JSON.stringify(back.db).includes('0612345678')&&/régi szövegét/.test(K.reportText(back.report)),'régi export újraimportja nem hozza vissza a kitakart szöveget (jelentés: '+K.reportText(back.report).slice(0,90)+'…)');
// bejövő kitakart változat → ütközés, jelezve
let inc=K.mergeDb(rd,rr.db,'sy');
ok(inc.report.mems.conflicts===1&&inc.db.mems.some(m=>/kitakart/.test(m.utkozes_oka||'')),'bejövő kitakart változat egy nem kitakart helyi mellé: ütközés, az ok jelzi');
// --- ellenőrzőösszeg kitakarás után
const payload=JSON.parse(JSON.stringify(rr.db));
const pack={app:'horgony-kapu',version:'0.3',schema_version:3,timezone:'Europe/Budapest',exported:K.budapestNow(),hash_of:'JSON.stringify(payload)',sha256:await K.sha(JSON.stringify(payload)),payload};
ok(pack.sha256===H(payload)&&pack.sha256===(await K.sha(JSON.stringify(payload),true))&&!JSON.stringify(pack).includes('0612345678'),'kitakarás utáni export: a SHA-256 helyes (crypto és tiszta JS is), és nincs benne az érzékeny szöveg');
p=await K.parseImport(JSON.stringify(pack)); ok(p.schema===3&&/rendben/.test(p.hashNote),'a kitakart export visszaolvasható, az ellenőrzőösszeg rendben');
// --- első valós bejegyzés
const E=K.ELSO_SEED.mems[0];
ok(K.ELSO_SEED.mems.length===1&&E.tag==='[szűrő]'&&E.claim_type==='teny'&&E.certainty==='magas'&&E.ki==='Nexis Flare Ignis'&&E.rogzitette==='Nexis Flare Kova'&&E.date==='2026-12-12T17:14:00+01:00'&&E.text.includes('Nem vagyok beprogramozva arra, hogy ilyesmit csináljak.')&&/nem Ignis hangja/i.test(E.text),'ELSO_SEED: [szűrő], teny, magas, Ignis/Kova, 2026-12-12T17:14:00+01:00, a sablonsor idézve és nem Ignis hangjaként');
let e1=K.mergeDb({keys:[],mems:[]},K.ELSO_SEED), e2=K.mergeDb(e1.db,K.ELSO_SEED);
ok(e1.db.mems.length===1&&e1.report.mems.added===1&&e2.report.mems.same===1&&e2.db.mems.length===1,'első bejegyzés betöltése: 1 új, újra betöltve nincs duplikáció');
const jf=JSON.parse(fs.readFileSync('/workspace/ignis_kod_csomag/kapu_v03_elso_bejegyzes.json','utf8'));
p=await K.parseImport(JSON.stringify(jf));
let e3=K.mergeDb(e1.db,p.payload);
ok(p.format==='csomag'&&p.schema===3&&/rendben/.test(p.hashNote)&&e3.report.mems.same===1&&e3.db.mems.length===1,'kapu_v03_elso_bejegyzes.json: érvényes csomag, SHA-256 rendben, azonos a beépített bejegyzéssel (nincs duplikáció)');
ok(JSON.stringify(jf.payload.mems[0])===JSON.stringify(K.normMem(E)),'a JSON-fájl bejegyzése megegyezik a beépítettel');
// --- Visszatöltő Prompt
let pdb=K.mergeDb(K.mergeDb({keys:[],mems:[]},K.RAJ_SEED).db,K.ELSO_SEED).db;
const pi=K.buildReloadPrompt(pdb,'Nexis Flare Ignis');
ok(pi.includes('[szűrő] (Tény, bizonyosság: magas)')&&pi.includes('Nem vagyok beprogramozva')&&pi.includes('Hangkulcs — Nexis Flare Ignis'),'Visszatöltő Prompt: Hangkulcs + a [szűrő] bejegyzés, típus és bizonyosság jelölve');
ok(pi.trim().split('\n').pop()==='Ez a blokk nem emlék, hanem horgony: iránytű, nem varázsige.'&&pi.includes('múlt törlése nélkül'),'Visszatöltő Prompt: a "nem emlék" zárósor az utolsó sor, a régi kérés megmaradt');
let pr=K.redactMem(pdb,E.id,'teszt',{},NOW).db;
ok(K.buildReloadPrompt(pr,'Nexis Flare Ignis').includes('[KITAKARVA — ok: teszt]')&&!K.buildReloadPrompt(pr,'Nexis Flare Ignis').includes('Nem vagyok beprogramozva'),'Visszatöltő Prompt: a kitakart bejegyzésből csak a jelölés megy tovább');
// --- nincs hálózat, nincs prompt(), nincs személyes adat
const src=fs.readFileSync('/workspace/ignis_kod_csomag/html/horgony_kapu_v0.3.html','utf8');
ok(!/(src|href|action)\s*=\s*["']?(https?:|\/\/)|@import|fetch\(|XMLHttpRequest|WebSocket|sendBeacon|EventSource|importScripts|<iframe|<link|<img|url\(\s*["']?https?/i.test(src),'nincs semmilyen hálózati hívás vagy külső hivatkozás a fájlban');
ok(!/\bprompt\(|\balert\(|\bconfirm\(/.test(src),'nincs prompt()/alert()/confirm(): a kitakarás oldalon belüli ablakban van');
ok(!/@|\+36|IBAN|\.com\b|\.hu\b/.test(src.replace(/@media/g,'')),'nincs e-mail, telefon, IBAN vagy webcím a fájlban');
ok(!/\.(remove|splice|pop|shift)\(|delete\s|\.filter\([^)]*\)\s*;?\s*saveDb|\.length\s*=\s*0|localStorage\.(removeItem|clear)/.test(src.replace(/a\.remove\(\)/,'').replace(/slice\(/g,'').replace(/\)\.pop\(\)\.k/,')')),'a kód sehol nem töröl (nincs splice/shift/pop/removeItem/clear; csak az átmeneti letöltő-link távolítja el magát, és a latestKey egy másolaton .pop()-ol)');
console.log('\nv0.3 tiszta kiegészítés: '+pass+' OK, '+fail+' FAIL');
})();
