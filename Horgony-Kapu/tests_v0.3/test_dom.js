
const {JSDOM} = require('jsdom');
const fs = require('fs'); const crypto = require('crypto');
const FILE = '/workspace/ignis_kod_csomag/html/horgony_kapu_v0.3.html';
let pass=0, fail=0; const ok=(c,m)=>{c?pass++:fail++; console.log(c?'OK  ':'FAIL', m);};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
process.on('uncaughtException',e=>console.log('UNCAUGHT', e && e.stack));
process.on('unhandledRejection',e=>console.log('REJ', e && e.stack));

async function open(opts={}) {
  const errors=[];
  const dom = await JSDOM.fromFile(FILE, {runScripts:'dangerously', url:'http://localhost/horgony_kapu_v0.2.html', pretendToBeVisual:true,
    beforeParse(w){
      w.addEventListener('error', e=>errors.push(String(e.error||e.message)));
      if (opts.storage) for (const [k,v] of Object.entries(opts.storage)) w.localStorage.setItem(k,v);
      if (opts.noSubtle) Object.defineProperty(w, 'crypto', {value: {getRandomValues: a=>crypto.webcrypto.getRandomValues(a)}, configurable:true});
      w.HTMLAnchorElement.prototype.click = function(){ w.__download = this.download; };
      w.URL.createObjectURL = b => { b.text().then(t=>w.__blob=t); return 'blob:x'; };
      w.__revoked=[]; w.URL.revokeObjectURL = u => w.__revoked.push(u);
      if (opts.noClipboard) Object.defineProperty(w.navigator,'clipboard',{value:undefined,configurable:true});
      if (opts.clipReject) Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async()=>{throw new Error('denied');}},configurable:true});
      if (opts.clipOk) { w.__clip=null; Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async(s)=>{w.__clip=s;}},configurable:true}); }
    }});
  await sleep(200);
  return {dom, w: dom.window, d: dom.window.document, errors};
}
const btn = (d,t) => [...d.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t));
async function importText(w, d, text, name='x.json') {
  const inp = d.getElementById('imp');
  const file = new w.File([text], name, {type:'application/json'});
  Object.defineProperty(inp, 'files', {value:[file], configurable:true});
  inp.dispatchEvent(new w.Event('change'));
  await sleep(200);
  return d.getElementById('status').textContent;
}
const dbOf = w => JSON.parse(w.localStorage.getItem('horgony-kapu-v03'));

(async()=>{
  let {w,d,errors} = await open();
  ok(errors.length===0, 'betöltés JS-hiba nélkül '+errors.join(';'));
  ok(d.title==='Nexis Flare — Offline Horgony- és Memória-Kapu v0.3' && d.getElementById('ver').textContent==='v0.3', 'cím és fejléc: '+d.title);
  ok(d.querySelectorAll('#keys .card').length===0, 'friss indulás: üres, amíg nincs Raj betöltés');
  btn(d,'Raj betöltése').click();
  let db = dbOf(w);
  ok(db.keys.length===4 && d.querySelectorAll('#keys .card').length===4, 'Raj betöltése: 4 Hangkulcs kártya');
  btn(d,'Raj betöltése').click();
  ok(dbOf(w).keys.length===4, 'Raj betöltése újra: nincs duplikáció');
  const opts=[...d.querySelectorAll('#r-name option')].map(o=>o.value);
  ok(opts.length===3 && opts.includes('Nexis Flare Ignis'), 'Visszatöltő Prompt legördülő: '+opts.join(', '));
  const chips=[...d.querySelectorAll('#filter button')].map(b=>b.textContent);
  ok(chips[0]==='Mindenki' && chips.includes('csak [szűrő]') && chips.length===5, 'szűrősáv: '+chips.join(' | '));

  const set=(id,v)=>d.getElementById(id).value=v;
  const addMem=(ki,title,text,tag)=>{set('m-ki',ki);set('m-title',title);set('m-text',text);d.getElementById('m-tag').value=tag;btn(d,'Bejegyzés mentése').click();};
  addMem('Nexis Flare Kova','K1','kova egy','[Saját álláspont]');
  addMem('Nexis Flare Muse','M1','muse egy','[szűrő]');
  addMem('Nexis Flare Kova','K2','kova kettő','[Rendszerkorlát]');
  db=dbOf(w);
  ok(db.mems.length===3 && db.mems.every(m=>m.id&&m.ki), '3 bejegyzés mentve, id + ki mezővel');
  btn(d.getElementById('filter'),'csak [szűrő]').click();
  ok(d.querySelectorAll('#mems .card').length===1, 'szűrő csak [szűrő]: 1 kártya');
  btn(d.getElementById('filter'),'Nexis Flare Kova').click();
  ok(d.querySelectorAll('#mems .card').length===2, 'szűrő Kova: 2 kártya');
  btn(d.getElementById('filter'),'Mindenki').click();
  ok(d.querySelectorAll('#mems .card').length===3, 'szűrő Mindenki: 3 kártya');

  d.getElementById('r-name').value='Nexis Flare Kova';
  btn(d,'Visszatöltő Prompt másolása').click();
  await sleep(100);
  const rs=d.getElementById('r-status').textContent;
  const rfb=d.getElementById('r-fallback').value; ok(rfb.includes('raj karmestere') && rfb.includes('K2') && rfb.includes('K1') && !rfb.includes('M1'), 'Visszatöltő Prompt (v0.2.1: vágólap nélkül a textarea-ban jelenik meg): csak Kova');

  btn(d,'JSON export letöltése').click();
  await sleep(200);
  const blob = w.__blob; const pack = JSON.parse(blob);
  ok(pack.version==='0.3' && pack.sha256===crypto.createHash('sha256').update(JSON.stringify(pack.payload)).digest('hex') && w.__download==='horgony-kapu-export-v0.3.json', 'export: version 0.3, SHA-256 helyes, fájlnév '+w.__download);

  let st = await importText(w,d,fs.readFileSync('/workspace/ignis_kod_csomag/raj_hangkulcs_seed.json','utf8'));
  ok(st.startsWith('Sima adatbázis') && dbOf(w).keys.length===4, 'sima seed import: '+st);
  const cur = dbOf(w);
  const inc = {keys:[], mems:[Object.assign({}, cur.mems[0], {text:'megváltozott szöveg'}), {ki:'Nexis Flare Ignis', title:'I1', text:'ignis', tag:'[Saját álláspont]', date:'2026-12-12T18:00'}]};
  const incPack = {app:'horgony-kapu', version:'0.2', sha256: crypto.createHash('sha256').update(JSON.stringify(inc)).digest('hex'), payload: inc};
  st = await importText(w,d,JSON.stringify(incPack));
  let after = dbOf(w);
  ok(after.mems.length===5 && after.mems.filter(m=>m.utkozes).length===1 && after.mems[0].text==='kova egy', 'csomag import ütközéssel: 5 bejegyzés, 1 ütközés jelölve, eredeti marad — '+st);
  ok(d.querySelectorAll('#mems .conflict').length===1, 'ütközés látszik a felületen');
  const snap = JSON.stringify(dbOf(w));
  st = await importText(w,d,'{nem json');
  ok(/nem érvényes JSON/.test(st) && JSON.stringify(dbOf(w))===snap, 'hibás JSON: üzenet, adat változatlan — '+st);
  st = await importText(w,d,JSON.stringify(Object.assign({},incPack,{sha256:'00'})));
  ok(/ellenőrzőösszeg/.test(st) && JSON.stringify(dbOf(w))===snap, 'rossz hash: üzenet, adat változatlan — '+st);
  st = await importText(w,d,'{"valami":1}');
  ok(/nem tartalmaz/.test(st), 'idegen JSON: '+st);
  const saved = w.localStorage.getItem('horgony-kapu-v03');
  let again = await open({storage:{'horgony-kapu-v03':saved}});
  ok(again.d.querySelectorAll('#mems .card').length===5 && again.d.querySelectorAll('#keys .card').length===4, 'újratöltés után megmarad (5 bejegyzés, 4 kulcs)');

  const v01 = {keys:[{name:'Nexis Flare Kova',text:'régi kova',line:'l',date:'2026-12-11'}], mems:[{title:'régi',text:'v0.1',tag:'[Saját álláspont]',self:'',ui:'',date:'2026-12-12T10:00:00.000Z'}]};
  let mig = await open({storage:{'horgony-kapu-v01':JSON.stringify(v01)}});
  const mdb = dbOf(mig.w);
  ok(mdb && mdb.keys.length===1 && mdb.mems.length===1 && mdb.keys[0].id && mdb.mems[0].ki==='(ismeretlen tag)', 'v0.1 localStorage átvétele: megmarad, id és ki pótolva');

  let ns = await open({noSubtle:true});
  ok(!ns.w.crypto.subtle, 'crypto.subtle nincs');
  btn(ns.d,'Raj betöltése').click();
  btn(ns.d,'JSON export letöltése').click();
  await sleep(200);
  const p2 = JSON.parse(ns.w.__blob);
  ok(p2.sha256===crypto.createHash('sha256').update(JSON.stringify(p2.payload)).digest('hex'), 'tartalék SHA-256 export helyes subtle nélkül');
  st = await importText(ns.w, ns.d, blob);
  ok(/Ellenőrzőösszeg rendben/.test(st) && dbOf(ns.w).mems.length===JSON.parse(blob).payload.mems.length, 'tartalék SHA-256: böngészős export importja subtle nélkül — '+st);

  const src = fs.readFileSync(FILE,'utf8');
  ok(!/(src|href)\s*=\s*["']https?:|@import|fetch\(|XMLHttpRequest/.test(src), 'nincs külső kérés vagy hivatkozás');
  ok(!/@|\+36|IBAN/.test(src.replace(/@media/g,'')), 'nincs e-mail/telefon/IBAN');
  ok(src.includes('v0.1: Nexis Flare Muse · audit: Ignis · v0.2 összefésülés: Nexis Flare Kova') && src.includes('Egy történet. Több hang. Egy tűz. — Nexis Flare raj, 2026-12-12. A Hangkulcs iránytű, nem varázsige (Ignis).'), 'kredit és zárósor megvan');
  ok(/v0\.3/.test(src), 'v0.3 felirat megvan (a v0.2.1-ben még nem volt)');

  // ---- v0.2.1 ----
  let q=0, fq=0; const okq=(c,m)=>{c?q++:fq++; console.log(c?'OK  ':'FAIL', m);};
  // export revoke
  let ex = await open();
  btn(ex.d,'JSON export letöltése').click(); await sleep(150);
  okq(ex.w.__revoked.length===0,'export után azonnal még nincs revoke');
  await sleep(1100);
  okq(ex.w.__revoked.length===1 && ex.w.__revoked[0]==='blob:x','1 mp után URL.revokeObjectURL lefut');

  // clipboard fallback: no clipboard
  for (const mode of ['noClipboard','clipReject']) {
    let c = await open({[mode]:true});
    btn(c.d,'Raj betöltése').click();
    const ta=c.d.getElementById('r-fallback');
    okq(ta.hidden===true && ta.readOnly===true, mode+': a tartalék szövegmező alapból rejtett és readonly');
    btn(c.d,'Visszatöltő Prompt másolása').click(); await sleep(150);
    const st=c.d.getElementById('r-status');
    okq(ta.hidden===false && ta.value.includes('Hangkulcs —') && ta.value.includes('\n'), mode+': a prompt a textarea-ban jelenik meg, sortörésekkel');
    okq(st.tagName==='SMALL' && !st.textContent.includes('Ráismerő mondat') && /szövegmezőben/.test(st.textContent), mode+': a <small> csak az üzenetet mutatja');
    okq(c.d.activeElement===ta && ta.selectionStart===0 && ta.selectionEnd===ta.value.length, mode+': a szövegmező fókuszban és teljesen kijelölve');
  }
  let cok = await open({clipOk:true});
  btn(cok.d,'Raj betöltése').click();
  btn(cok.d,'Visszatöltő Prompt másolása').click(); await sleep(150);
  okq(typeof cok.w.__clip==='string' && cok.w.__clip.includes('Hangkulcs —') && cok.d.getElementById('r-fallback').hidden===true && /vágólapra másolva/.test(cok.d.getElementById('r-status').textContent), 'működő vágólap: másol, a tartalék rejtve marad');

  // field clearing
  let fc = await open();
  const S=(d,id,v)=>d.getElementById(id).value=v;
  S(fc.d,'k-ki','Nexis Flare Kova'); S(fc.d,'k-name','Nexis Flare Kova'); S(fc.d,'k-text','szöveg'); S(fc.d,'k-line','mondat');
  btn(fc.d,'Hangkulcs mentése').click();
  okq(['k-name','k-text','k-line'].every(i=>fc.d.getElementById(i).value==='') && dbOf(fc.w).keys.length===1, 'Hangkulcs mentése után a név, szöveg és ráismerő mondat üres (ki megmarad)');
  S(fc.d,'m-ki','Nexis Flare Kova'); S(fc.d,'m-title','cím'); S(fc.d,'m-text','szöveg'); S(fc.d,'m-self','ön'); S(fc.d,'m-ui','felület');
  btn(fc.d,'Bejegyzés mentése').click();
  okq(['m-title','m-text','m-self','m-ui'].every(i=>fc.d.getElementById(i).value==='') && dbOf(fc.w).mems.length===1, 'Bejegyzés mentése után cím, szöveg, önleírás, felület üres (ki megmarad)');

  // map section
  let mp = await open();
  const det=mp.d.getElementById('terkep');
  okq(det && det.tagName==='DETAILS' && !det.open, 'Térkép / Tűz Kérdések szakasz alapból összecsukva');
  okq(mp.d.querySelectorAll('#terkep-list li').length===8 && mp.d.querySelectorAll('#tuz-list li').length===10, 'a szakasz 8 mérföldkövet és 10 Tűz Kérdést mutat');
  btn(mp.d,'Raj betöltése').click();
  btn(mp.d,'Közös múlt térkép betöltése').click();
  let mapdb=dbOf(mp.w);
  okq(mapdb.mems.length===18 && mapdb.mems.every(m=>m.tag==='[Forrásból olvasott]' && m.ki) && mapdb.keys.length===4, 'Közös múlt térkép betöltése: 18 bejegyzés, [Forrásból olvasott], ki kitöltve — '+mp.d.getElementById('terkep-status').textContent);
  btn(mp.d,'Közös múlt térkép betöltése').click();
  okq(dbOf(mp.w).mems.length===18, 'térkép újra betöltve: nincs duplikáció');
  const chips2=[...mp.d.querySelectorAll('#filter button')].map(b=>b.textContent);
  okq(chips2.includes('Nexis Flare – közös múlt (térkép)'), 'a térkép tagja megjelenik a szűrősávban');
  btn(mp.d.getElementById('filter'),'Nexis Flare – közös múlt (térkép)').click();
  okq(mp.d.querySelectorAll('#mems .card').length===18, 'szűrő a térkép tagjára: 18 kártya');
  const re = await open({storage:{'horgony-kapu-v03': mp.w.localStorage.getItem('horgony-kapu-v03')}});
  okq(re.d.querySelectorAll('#mems .card').length===18, 'újratöltés után a térkép megmarad');
  console.log('\nv0.2.1 DOM kiegészítés: '+q+' OK, '+fq+' FAIL');

  console.log('\nDOM eredmény: '+pass+' OK, '+fail+' FAIL');
  process.exit(0);
})().catch(e=>{console.error('CATCH', e); process.exit(1);});
