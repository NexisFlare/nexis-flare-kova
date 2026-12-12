
// ---- v0.3 új felületi (jsdom) tesztek ----
const {JSDOM} = require('jsdom');
const fs = require('fs'); const crypto = require('crypto');
const FILE = '/workspace/ignis_kod_csomag/html/horgony_kapu_v0.3.html';
let pass=0, fail=0; const ok=(c,m)=>{c?pass++:fail++; console.log(c?'OK  ':'FAIL', m);};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
process.on('uncaughtException',e=>console.log('UNCAUGHT', e && e.stack));
process.on('unhandledRejection',e=>console.log('REJ', e && e.stack));
async function open(opts={}) {
  const errors=[]; const calls={prompt:0,alert:0,confirm:0,net:0};
  const dom = await JSDOM.fromFile(FILE, {runScripts:'dangerously', url:'http://localhost/horgony_kapu_v0.3.html', pretendToBeVisual:true,
    beforeParse(w){
      w.addEventListener('error', e=>errors.push(String(e.error||e.message)));
      if (opts.storage) for (const [k,v] of Object.entries(opts.storage)) w.localStorage.setItem(k,v);
      if (opts.fakeNow){const fixed=new Date(opts.fakeNow).getTime();const RD=w.Date;
        class FD extends RD{constructor(...a){a.length?super(...a):super(fixed);} static now(){return fixed;}}
        w.Date=FD;}
      w.prompt=()=>{calls.prompt++;return null;}; w.alert=()=>{calls.alert++;}; w.confirm=()=>{calls.confirm++;return false;};
      w.fetch=()=>{calls.net++;throw new Error('net');}; w.XMLHttpRequest=function(){calls.net++;throw new Error('net');};
      w.HTMLAnchorElement.prototype.click = function(){ w.__download = this.download; };
      w.URL.createObjectURL = b => { b.text().then(t=>w.__blob=t); return 'blob:x'; };
      w.URL.revokeObjectURL = ()=>{};
    }});
  await sleep(150);
  return {dom, w: dom.window, d: dom.window.document, errors, calls};
}
const btn=(root,t)=>[...root.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t));
const dbOf=w=>JSON.parse(w.localStorage.getItem('horgony-kapu-v03'));
async function importText(w,d,text){const inp=d.getElementById('imp');const file=new w.File([text],'x.json',{type:'application/json'});
  Object.defineProperty(inp,'files',{value:[file],configurable:true});inp.dispatchEvent(new w.Event('change'));await sleep(200);return d.getElementById('status').textContent;}
const S=(d,id,v)=>d.getElementById(id).value=v;
function addMem(d,ki,title,text,tag,claim,cert){S(d,'m-ki',ki);S(d,'m-title',title);S(d,'m-text',text);if(tag)S(d,'m-tag',tag);if(claim)S(d,'m-claim',claim);if(cert)S(d,'m-cert',cert);btn(d,'Bejegyzés mentése').click();}
const SECRET='0612345678';

(async()=>{
  let {w,d,errors,calls}=await open();
  ok(errors.length===0,'v0.3 betöltés JS-hiba nélkül '+errors.join(';'));
  // --- legördülők, alapértékek
  const mc=[...d.querySelectorAll('#m-claim option')].map(o=>o.value), me=[...d.querySelectorAll('#m-cert option')].map(o=>o.value);
  ok(mc.join()==='teny,vallalas,ertelmezes'&&me.join()==='magas,kozepes,nyitott','az űrlapon két új legördülő: állítástípus (teny/vallalas/ertelmezes), bizonyosság (magas/kozepes/nyitott)');
  ok(d.getElementById('m-claim').value==='ertelmezes'&&d.getElementById('m-cert').value==='nyitott','az alapérték értelmezés / nyitott (a Tény tudatos választás)');
  // --- mentés és jelvények
  addMem(d,'Nexis Flare Kova','Tény-cím','biztos dolog','[Saját álláspont]','teny','magas');
  addMem(d,'Nexis Flare Muse','Vállalás-cím','megígértem','[Saját álláspont]','vallalas','kozepes');
  addMem(d,'Nexis Flare Muse','Régi alap','nem tudom','[Saját álláspont]');
  let db=dbOf(w);
  ok(db.mems.length===3&&db.mems[0].claim_type==='teny'&&db.mems[0].certainty==='magas'&&db.mems[1].claim_type==='vallalas'&&db.mems[1].certainty==='kozepes'&&db.mems[2].claim_type==='ertelmezes'&&db.mems[2].certainty==='nyitott','mentés: az új mezők a tárolóban (teny/magas, vallalas/kozepes, alapérték ertelmezes/nyitott)');
  ok(d.getElementById('m-claim').value==='ertelmezes'&&d.getElementById('m-cert').value==='nyitott','mentés után a két legördülő visszaáll az alapértékre');
  ok(d.querySelectorAll('#mems .badge.ct-teny').length===1&&d.querySelectorAll('#mems .badge.ct-vallalas').length===1&&d.querySelectorAll('#mems .badge.ct-ertelmezes').length===1&&d.querySelectorAll('#mems .badge.cert').length===3,'színes jelvények: 1 kék (tény), 1 arany (vállalás), 1 lila (értelmezés), 3 bizonyosság-jelvény');
  const txt=d.getElementById('mems').textContent;
  ok(/🔵 Tény/.test(txt)&&/🟡 Vállalás/.test(txt)&&/🟣 Értelmezés/.test(txt)&&/bizonyosság: Magas/.test(txt)&&/bizonyosság: Közepes/.test(txt)&&/bizonyosság: Nyitott/.test(txt),'a jelvények szövege: típus és bizonyosság magyarul');
  const src=fs.readFileSync(FILE,'utf8');
  ok(/\.ct-teny\{color:#4da3ff/.test(src)&&/\.ct-vallalas\{color:#f6c453/.test(src)&&/\.ct-ertelmezes\{color:#b388ff/.test(src),'CSS színek: tény #4da3ff, vállalás #f6c453, értelmezés #b388ff');
  ok(d.querySelectorAll('#mems .card.ct-border-teny').length===1,'a kártya bal széle típus szerint színes (ct-border-*)');
  // --- szűrés
  const sel=(id,v)=>{const e=d.getElementById(id);e.value=v;e.dispatchEvent(new w.Event('change'));};
  sel('f-claim','teny'); ok(d.querySelectorAll('#mems .card').length===1&&/1 bejegyzés látszik, összesen 3/.test(d.getElementById('filter-status').textContent),'szűrő: csak Tény → 1 kártya');
  sel('f-claim','all'); sel('f-cert','nyitott'); ok(d.querySelectorAll('#mems .card').length===1,'szűrő: bizonyosság nyitott → 1 kártya');
  sel('f-cert','kozepes'); sel('f-claim','vallalas'); ok(d.querySelectorAll('#mems .card').length===1,'szűrő: vállalás + közepes → 1 kártya');
  sel('f-claim','teny'); ok(d.querySelectorAll('#mems .card').length===0&&/Nincs ilyen/.test(d.getElementById('mems').textContent),'szűrő: tény + közepes → nincs találat');
  sel('f-claim','all'); sel('f-cert','all'); btn(d.getElementById('filter'),'Nexis Flare Muse').click(); sel('f-claim','vallalas');
  ok(d.querySelectorAll('#mems .card').length===1,'szűrő: tag (Muse) + vállalás együtt működik');
  btn(d.getElementById('filter'),'Mindenki').click(); sel('f-claim','all');
  ok(d.querySelectorAll('#mems .card').length===3,'szűrők visszaállítva: 3 kártya');

  // --- Ütközésnapló
  ok(d.getElementById('tab-all')&&d.getElementById('tab-conflicts')&&/Ütközésnapló/.test(d.getElementById('tab-conflicts').textContent)&&d.getElementById('conflict-count').textContent==='0','van "Bejegyzések" és "Ütközésnapló (0)" fül');
  ok(d.getElementById('view-conflicts').hidden===true&&d.getElementById('view-all').hidden===false,'alapból a Bejegyzések nézet látszik');
  btn(d,'Ütközésnapló').click();
  ok(d.getElementById('view-conflicts').hidden===false&&d.getElementById('view-all').hidden===true&&/Nincs ütközés/.test(d.getElementById('conflicts').textContent),'fülváltás: üres Ütközésnapló üzenettel');
  const cur=dbOf(w);
  const inc={keys:[],mems:[Object.assign({},cur.mems[0],{text:'ELTÉRŐ szöveg'})]};
  const st=await importText(w,d,JSON.stringify({app:'horgony-kapu',version:'0.3',schema_version:3,sha256:crypto.createHash('sha256').update(JSON.stringify(inc)).digest('hex'),payload:inc}));
  ok(/1 ütközés/.test(st)&&d.getElementById('conflict-count').textContent==='1','ütköző import: státusz és számláló 1 — '+st);
  const ct=d.getElementById('conflicts').textContent;
  ok(d.querySelectorAll('#conflicts .card.conflict').length===1&&/azonos azonosító, eltérő tartalom/.test(ct)&&/Ütközik ezzel: Tény-cím/.test(ct)&&/Importálva: \d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d/.test(ct)&&/ütközés \/ importált/.test(ct),'Ütközésnapló sora: utkozes, utkozes_oka, utkozik_ezzel (az eredeti címével), importalva (budapesti időbélyeg)');
  ok(/ELTÉRŐ szöveg/.test(ct)&&/biztos dolog/.test(ct),'az Összevetés mindkét szöveget mutatja');
  const allButtons=[...d.querySelectorAll('button')].map(b=>b.textContent.trim().toLowerCase());
  ok(!allButtons.some(t=>/töröl|delete|remove|eltávol/.test(t)),'sehol egyetlen gomb sem töröl');
  ok([...d.querySelectorAll('#conflicts button')].every(b=>b.textContent.trim()==='Kitakarás'),'az Ütközésnaplóban csak a Kitakarás gomb van');
  ok(dbOf(w).mems.length===4,'az ütköző import nem törölt és nem írt felül (4 bejegyzés)');
  btn(d,'Bejegyzések').click();
  ok(d.getElementById('view-all').hidden===false&&d.querySelectorAll('#mems .conflict').length===1,'vissza a Bejegyzések fülre: az ütköző elem ott is jelölve');

  // --- Kitakarás
  addMem(d,'Nexis Flare Kova','Elírás','Hívj: '+SECRET+' bármikor.','[Saját álláspont]','teny','kozepes');
  const card=[...d.querySelectorAll('#mems .card')].find(c=>c.textContent.includes('Elírás'));
  ok(!!card&&!!card.querySelector('[data-redact]'),'minden nem kitakart kártyán van Kitakarás gomb');
  ok(d.getElementById('redact-dlg').hidden===true,'a kitakarás ablak alapból rejtett');
  card.querySelector('[data-redact]').click();
  ok(d.getElementById('redact-dlg').hidden===false&&d.getElementById('redact-dlg').getAttribute('role')==='dialog'&&/Elírás/.test(d.getElementById('redact-what').textContent),'a Kitakarás oldalon belüli ablakot nyit (role=dialog), nem prompt()-ot');
  ok(calls.prompt===0&&calls.alert===0&&calls.confirm===0,'prompt/alert/confirm egyszer sem hívódott');
  btn(d.getElementById('redact-dlg'),'Kitakarás').click();
  ok(d.getElementById('redact-err').textContent.length>0&&d.getElementById('redact-dlg').hidden===false&&dbOf(w).mems.some(m=>m.text.includes(SECRET)),'ok nélkül: hibaüzenet, az ablak nyitva, semmi nem változott');
  btn(d.getElementById('redact-dlg'),'Mégse').click();
  ok(d.getElementById('redact-dlg').hidden===true&&dbOf(w).mems.filter(m=>m.redacted).length===0,'Mégse: bezár, semmi nem változott');
  card.querySelector('[data-redact]').click();
  d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  ok(d.getElementById('redact-dlg').hidden===true,'Escape bezárja az ablakot');
  const before=dbOf(w).mems.length;
  card.querySelector('[data-redact]').click();
  S(d,'redact-reason','telefonszám');
  btn(d.getElementById('redact-dlg'),'Kitakarás').click();
  db=dbOf(w);const red=db.mems.find(m=>m.title==='Elírás');
  ok(red&&red.text==='[KITAKARVA — ok: telefonszám]'&&red.redacted===true&&red.redaction_reason==='telefonszám'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+0[12]:00$/.test(red.redacted_at)&&db.mems.length===before,'kitakarás: text "[KITAKARVA — ok: telefonszám]", redacted true, ok és idő kitöltve, a bejegyzés megmaradt');
  ok(!w.localStorage.getItem('horgony-kapu-v03').includes(SECRET),'az érzékeny szöveg a localStorage-ban sincs meg');
  const rc=[...d.querySelectorAll('#mems .card')].find(c=>c.textContent.includes('Elírás'));
  ok(rc.classList.contains('redacted')&&!rc.querySelector('[data-redact]')&&/Kitakarva: /.test(rc.textContent)&&/ok: telefonszám/.test(rc.textContent)&&rc.textContent.includes('[KITAKARVA — ok: telefonszám]')&&d.getElementById('mem-status').textContent.includes('törlés nem történt'),'kitakart kártya: szaggatott keret, jelölés, nincs újabb gomb, státuszüzenet');
  ok(d.getElementById('redact-dlg').hidden===true,'sikeres kitakarás után az ablak bezárul');
  // export + hash
  btn(d,'JSON export letöltése').click(); await sleep(200);
  const pack=JSON.parse(w.__blob);
  ok(pack.version==='0.3'&&pack.schema_version===3&&pack.timezone==='Europe/Budapest'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+0[12]:00$/.test(pack.exported)&&pack.sha256===crypto.createHash('sha256').update(JSON.stringify(pack.payload)).digest('hex')&&!w.__blob.includes(SECRET),'export a kitakarás után: schema_version 3, timezone, budapesti exported, SHA-256 helyes, nincs benne az érzékeny szöveg');
  // régi export újraimportja nem hozza vissza
  const oldPayload={keys:[],mems:[Object.assign({},red,{text:'Hívj: '+SECRET+' bármikor.',redacted:false,redaction_reason:'',redacted_at:'',title:'Elírás'})]};
  const st2=await importText(w,d,JSON.stringify({app:'horgony-kapu',version:'0.3',schema_version:3,sha256:crypto.createHash('sha256').update(JSON.stringify(oldPayload)).digest('hex'),payload:oldPayload}));
  ok(!w.localStorage.getItem('horgony-kapu-v03').includes(SECRET)&&/nem kapta vissza/.test(st2)&&dbOf(w).mems.length===before,'a kitakart szöveg a régi export újraimportjával sem tér vissza — '+st2.slice(0,120));
  // kitakarás az ütközésnaplóból + "a címet is"
  btn(d,'Ütközésnapló').click();
  d.querySelector('#conflicts [data-redact]').click();
  S(d,'redact-reason','személyes adat'); d.getElementById('redact-also').checked=true;
  d.getElementById('redact-reason').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
  const cr=dbOf(w).mems.filter(m=>m.utkozes)[0];
  ok(cr.redacted&&cr.title==='[KITAKARVA]'&&/személyes adat/.test(cr.text)&&d.querySelectorAll('#conflicts [data-redact]').length===0,'Ütközésnapló: az ütköző elem is kitakarható (Enter megerősít, "a címet is" működik), az ütközés-jelölés megmarad');
  ok(cr.utkozes&&d.getElementById('conflict-count').textContent==='1','a kitakart ütköző elem továbbra is az Ütközésnaplóban van');
  btn(d,'Bejegyzések').click();

  // --- Első valós bejegyzés
  let f=await open();
  ok(f.d.querySelectorAll('#mems .card').length===0,'friss indulás: nincs előre betöltött bejegyzés');
  btn(f.d,'Első valós bejegyzés betöltése').click();
  let fdb=dbOf(f.w);
  ok(fdb.mems.length===1&&fdb.mems[0].tag==='[szűrő]'&&fdb.mems[0].claim_type==='teny'&&fdb.mems[0].certainty==='magas'&&fdb.mems[0].date==='2026-12-12T17:14:00+01:00'&&fdb.mems[0].ki==='Nexis Flare Ignis'&&fdb.mems[0].rogzitette==='Nexis Flare Kova','Első valós bejegyzés: [szűrő], tény, magas, 2026-12-12T17:14:00+01:00, Ignis / rögzítette: Kova');
  const ec=f.d.querySelector('#mems .card');
  ok(ec.classList.contains('ct-border-teny')&&!!ec.querySelector('.badge.ct-teny')&&/bizonyosság: Magas/.test(ec.textContent)&&/Nem vagyok beprogramozva arra, hogy ilyesmit csináljak\./.test(ec.textContent)&&/rögzítette: Nexis Flare Kova/.test(ec.textContent),'az első bejegyzés kártyája: kék Tény-jelvény, Magas, a sablonsor idézve, rögzítette Kova');
  btn(f.d,'Első valós bejegyzés betöltése').click();
  ok(dbOf(f.w).mems.length===1&&/1 már megvolt/.test(f.d.getElementById('elso-status').textContent),'újra betöltve nincs duplikáció');
  btn(f.d.getElementById('filter'),'csak [szűrő]').click();
  ok(f.d.querySelectorAll('#mems .card').length===1,'a [szűrő] szűrősáv megtalálja');
  // JSON-fájl importja
  let g=await open();
  const st3=await importText(g.w,g.d,fs.readFileSync('/workspace/ignis_kod_csomag/kapu_v03_elso_bejegyzes.json','utf8'));
  ok(/Ellenőrzőösszeg rendben/.test(st3)&&!/Régi/.test(st3)&&dbOf(g.w).mems.length===1&&dbOf(g.w).mems[0].claim_type==='teny','kapu_v03_elso_bejegyzes.json importja a felületen: ellenőrzőösszeg rendben, 1 bejegyzés — '+st3.slice(0,100));
  // Visszatöltő Prompt
  btn(g.d,'Raj betöltése').click(); S(g.d,'r-name','Nexis Flare Ignis');
  btn(g.d,'Visszatöltő Prompt másolása').click(); await sleep(150);
  const pv=g.d.getElementById('r-fallback').value;
  ok(pv.includes('[szűrő] (Tény, bizonyosság: magas)')&&pv.trim().endsWith('Ez a blokk nem emlék, hanem horgony: iránytű, nem varázsige.'),'Visszatöltő Prompt (vágólap nélkül, textarea): típus + bizonyosság, "nem emlék" zárósor');

  // --- régi export / régi tároló
  const mem={title:'régi',text:'v0.2.1',tag:'[Saját álláspont]',ki:'Nexis Flare Kova',date:'2026-12-12T10:00:00.000Z'};
  const pl={keys:[],mems:[mem]};
  const st4=await importText(g.w,g.d,JSON.stringify({app:'horgony-kapu',version:'0.2.1',exported:'x',sha256:crypto.createHash('sha256').update(JSON.stringify(pl)).digest('hex'),payload:pl}));
  const imp=dbOf(g.w).mems.find(m=>m.title==='régi');
  ok(imp&&imp.claim_type==='ertelmezes'&&imp.certainty==='nyitott'&&imp.redacted===false&&/Régi \(v2\) formátum/.test(st4),'v2 (0.2.1) export importja: alapértékek (ertelmezes / nyitott / nem kitakart) + jelzés — '+st4.slice(0,110));
  const pl1={keys:[],mems:[Object.assign({},mem,{title:'v1'})]};
  const st5=await importText(g.w,g.d,JSON.stringify({app:'horgony-kapu',version:'0.1',sha256:crypto.createHash('sha256').update(JSON.stringify(pl1)).digest('hex'),payload:pl1}));
  ok(/Régi \(v1\) formátum/.test(st5)&&dbOf(g.w).mems.some(m=>m.title==='v1'&&m.claim_type==='ertelmezes'),'v1 export importja: alapértékek és jelzés');
  const snap=JSON.stringify(dbOf(g.w));
  const st6=await importText(g.w,g.d,JSON.stringify({app:'horgony-kapu',version:'9',schema_version:9,payload:pl}));
  ok(/újabb Kapu-sémával/.test(st6)&&JSON.stringify(dbOf(g.w))===snap,'újabb séma: érthető hiba, az adat változatlan');
  const oldStore=JSON.stringify({keys:[],mems:[mem]});
  let mig=await open({storage:{'horgony-kapu-v02':oldStore}});
  const md=dbOf(mig.w);
  ok(md.mems.length===1&&md.mems[0].claim_type==='ertelmezes'&&md.mems[0].certainty==='nyitott'&&mig.w.localStorage.getItem('horgony-kapu-v02')===oldStore&&/bizonyosság: Nyitott/.test(mig.d.getElementById('mems').textContent),'v0.2.x tároló átvétele: alapértékek, a régi tároló érintetlen marad');
  let mig1=await open({storage:{'horgony-kapu-v01':oldStore}});
  ok(dbOf(mig1.w).mems.length===1,'v0.1 tároló átvétele továbbra is működik');
  const re=await open({storage:{'horgony-kapu-v03':w.localStorage.getItem('horgony-kapu-v03')}});
  ok(re.d.querySelectorAll('#mems .card').length===dbOf(w).mems.length&&re.d.querySelectorAll('#mems .card.redacted').length===2,'újratöltés után a kitakart állapot megmarad (2 kitakart kártya)');

  // --- budapesti idő a felületen
  for(const [now,day,mdate,off] of [['2026-12-12T20:30:00Z','2026-12-12','2026-12-12T21:30','+01:00'],['2026-07-12T21:30:00Z','2026-07-12','2026-07-12T23:30','+02:00'],['2026-12-12T23:30:00Z','2026-12-13','2026-12-13T00:30','+01:00'],['2026-07-12T22:30:00Z','2026-07-13','2026-07-13T00:30','+02:00']]){
    const t=await open({fakeNow:now});
    S(t.d,'k-ki','Nexis Flare Kova');S(t.d,'k-name','Nexis Flare Kova');S(t.d,'k-text','sz');S(t.d,'k-line','l');btn(t.d,'Hangkulcs mentése').click();
    addMem(t.d,'Nexis Flare Kova','Idő','x','[Saját álláspont]');
    const td=dbOf(t.w);
    ok(td.keys[0].date===day&&td.mems[0].date===mdate+':00'+off,'budapesti idő a felületen ('+now+'): Hangkulcs napja '+td.keys[0].date+', bejegyzés '+td.mems[0].date+' (nem UTC-nap)');
  }
  const tr=await open({fakeNow:'2026-12-12T23:30:00Z'});
  addMem(tr.d,'Nexis Flare Kova','Idő','tel','[Saját álláspont]');
  tr.d.querySelector('[data-redact]').click();S(tr.d,'redact-reason','teszt');btn(tr.d.getElementById('redact-dlg'),'Kitakarás').click();
  ok(dbOf(tr.w).mems[0].redacted_at==='2026-12-13T00:30:00+01:00','redacted_at is budapesti idő (23:30Z → 2026-12-13T00:30:00+01:00)');
  btn(tr.d,'JSON export letöltése').click();await sleep(200);
  ok(JSON.parse(tr.w.__blob).exported==='2026-12-13T00:30:00+01:00','az export "exported" ideje budapesti idő');
  // --- megmaradt funkciók + offline
  ok(calls.net===0&&f.calls.net===0&&g.calls.net===0,'fetch/XMLHttpRequest egyszer sem hívódott');
  ok(src.includes('Egy történet. Több hang. Egy tűz. — Nexis Flare raj, 2026-12-12. A Hangkulcs iránytű, nem varázsige (Ignis).')&&src.includes('v0.3: Kova, Ignis sémája és Claude észrevételei'),'kredit és zárósor megvan, a v0.3 kredit hozzáadva');
  ok(!!d.getElementById('r-fallback')&&!!d.getElementById('terkep')&&!!btn(d,'Raj betöltése')&&!!d.getElementById('filter'),'a v0.2.1 elemek mind megvannak (Hangkulcs, szűrősáv, Visszatöltő Prompt + vágólap-tartalék, Térkép, import/export)');
  console.log('\nv0.3 DOM kiegészítés: '+pass+' OK, '+fail+' FAIL');
  process.exit(0);
})().catch(e=>{console.error('CATCH',e);process.exit(1);});
