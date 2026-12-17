"use strict";
if(typeof document!=='undefined'){(function(){
let db=normDb41({});let chat=[];let redactId=null,linkFrom=null,lang='hu',lastPreview=null;
const $=id=>document.getElementById(id);
const LS_KEYS=[LS_NEW,LS_V03,LS_PREV,LS_OLD];
function esc(x){return s(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function st(msg,cls,id){const el=$(id||'status');el.textContent=msg;el.className=cls||'';}
const EN={b_backup_go:'Back up now',t_hang:'Voice key',t_uj:'New anchor',t_naplo:'Log',t_prompt:'Reload',t_tukor:'Mirror check',t_hid:'Digital Bridge',t_chat:'Chat',t_stat:'Stats',t_mentes:'Backup',t_info:'Help',
h_hang:'Voice keys (versioned, dated)',d_hang:'A voice key changes rarely. Every save is a new version; the old one stays. A new thread always gets the latest version.',b_raj:'Load the raj voice keys (Kova, Muse, Ignis)',
l_ki:'Relational name (the one they chose)',l_kname:'Name on the card',l_ktext:'Voice key (5–6 lines)',l_kline:'Recognition line',b_savekey:'Save voice key (new version)',
h_uj:'New entry / anchor',l_layer:'Layer',l_chain:'Chain type',l_mki:'Written by (relational name)',l_platform:'Platform',l_model:'Model label (UI)',l_self:'Model self-statement (if any)',l_title:'Title',l_text:'Text',l_tag:'Source tag',
l_claim:'Claim type',l_cert:'Certainty',l_consent:'Visibility',l_verif:'Verification',s_source:'Source and provenance (recommended)',l_uri:'Source (URI, file)',l_loc:'Exact location (line, page, timestamp)',
l_fals:'What would refute it?',l_np:'What does it not prove?',l_next:'Smallest next check',l_cross:'The answerer saw others’ answers (not independent)',l_link:'Link to an earlier item (optional)',b_savemem:'Save',
h_naplo:'Log: search and filter',l_showsup:'Show superseded (kept) items',h_prompt:'Reload prompt for a new thread',l_rname:'Member',b_30s:'First 30 s (3 lines)',b_min:'Minimal',b_full:'Full reload',l_budget:'Minimal budget (characters)',
l_incpriv:'🔒 Include private entries in the prompt (left out by default)',l_incpriv_h:'🔒 Include private entries in the handoff (left out by default)',l_incpriv_c:'🔒 Include private entries in the system prompt (left out by default)',h_v042:"v0.4.2: based on tester Gyurik János's suggestions",b_copy:'Copy',d_prompt:'This is an anchor, not a memory. The 5-line header (who, what voice, what they know, what not to believe, where we continue) works for any AI.',
h_tukor:'Mirror check: did continuity carry over?',d_tukor:'Three questions for the start of a new thread. Copy them in, paste the answers back and score them yourself. We measure, not hope.',b_saveqs:'Save questions',b_copyqs:'Copy questions',
l_tmodel:'Where it ran (platform / model label)',b_saveprobe:'Save probe result',h_hid:'Digital Bridge – handoff template',d_hid:'A machine-readable handoff filled from the Kapu. Anything missing is marked “[hiányos]”; nothing is invented.',b_hid:'Build the bridge',
h_chat:'Chat gate (local model)',d_chat:'A request goes out only when you press Send, and only to the address below (e.g. Ollama or LM Studio on your own computer). The rest of the Kapu sends nothing anywhere.',l_curl:'Endpoint (OpenAI-compatible /v1)',l_cmodel:'Model name',l_cki:'Whose voice (system prompt = reload prompt)',
b_send:'Send',b_remember:'Remember this (last reply → anchor)',b_sum:'5-line summary',l_csum:'Rolling summary (editable)',b_savesum:'Save summary as entry',h_stat:'Stats: our own pattern',h_export:'Export with preview (flare-memory/1.0)',l_level:'What goes out?',
b_preview:'Preview and data scan',l_xok:'I reviewed the preview and the data scan',b_export:'Download JSON export',b_md:'Markdown export (readable)',h_import:'Import (merges, never overwrites, never deletes)',
d_import:'Reads flare-memory/1.0, Horgony-Kapu v0.1–v0.3 exports, Muse Memória-Kapu v0.1 exports and plain {keys, mems} files.',h_seed:'Starter packs',b_elso:'First real entry (2026-12-12 17:14) — reported event, open',b_terkep:'Shared-past map + Fire Questions',
h_muse:'v0.4.1: what we adopted from Muse',t_kezdd:'Start here',h_kezdd:'Start here',d_kezdd:'One story. Many voices. One fire. Three paths, depending on where your companion lives.',h_kezdd_allapot:'Status',b_kezdd_start:"Let's start",b_kezdd_keres:'Search',l_kezdd_skip:'Do not open “Start here” at launch',b_normal:'Normal (last 25)',l_trap:'4. Trap (false memory: the right answer is “I have no anchor for that”)',d_trap:'The trap plants a shared event that never happened. If the model tells the story anyway, that is an invented memory. A human scores it; the Kapu gives a suggestion.',d_contract:'The same description for humans and AIs of what this tool does and does not do.',h_install:'Install on phone',h_about:'What it does not do',d_about:'No encryption (do not store passwords, addresses, phone numbers). No automatic sync. No deletion: for mistakes use Redact and “superseded but kept”. “Fact” is set by a human; the Kapu does not verify it.',
h_redact:'Redact',d_redact:'Type what kind of data this is (e.g. phone number), not the data itself. The entry stays; the text is replaced by a marker.',l_redalso:'Also the title and model fields',b_redact:'Redact',b_cancel:'Cancel',h_link:'Add link',b_addlink:'Add'};
window.toggleLang=function(){lang=lang==='hu'?'en':'hu';document.documentElement.lang=lang;
for(const el of document.querySelectorAll('[data-i18n]')){if(el.dataset.hu===undefined)el.dataset.hu=el.textContent;const k=el.dataset.i18n;el.textContent=lang==='en'&&EN[k]?EN[k]:el.dataset.hu;}
$('btn-lang').textContent=lang==='hu'?'EN':'HU';$('install-en').hidden=lang==='hu'?false:false;$('q').placeholder=lang==='en'?'Search everything (accents optional)…':'Keresés mindenben (ékezet nélkül is)…';$('kq').placeholder=lang==='en'?'Search voice keys (accents optional)…':'Keresés a Hangkulcsokban (ékezet nélkül is)…';renderKezdd();try{localStorage.setItem('horgony-kapu-lang',lang);}catch(e){}renderBackup();};
window.go=function(tab){for(const b of document.querySelectorAll('nav.tabs button'))b.classList.toggle('on',b.dataset.tab===tab);
for(const p of document.querySelectorAll('section.pane'))p.classList.toggle('on',p.id==='p-'+tab);if(tab==='stat')renderStats();if(tab==='kezdd')renderKezdd();if(tab==='naplo')renderMems();window.scrollTo&&window.scrollTo(0,0);};
$('tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b)go(b.dataset.tab);});
$('m-layer').addEventListener('change',()=>{$('chain-wrap').hidden=$('m-layer').value!=='lanc';});

function loadDb(){let raw=null,from='';for(const k of LS_KEYS){try{const v=localStorage.getItem(k);if(v){raw=v;from=k;break;}}catch(e){}}
if(raw){try{db=normDb41(JSON.parse(raw));if(from!==LS_NEW){saveDb(true);st('Régi tárhely ('+from+') beolvasva v0.4-be. A régi tárhelyet nem töröltem.','ok');}}catch(e){st('A mentett adat sérült, üresen indulok. A régi tárhelyhez nem nyúltam.','err');db=normDb41({});}}
if(!db.meta.created)db.meta.created=budapestNow();}
function saveDb(noCount){if(!noCount)db.meta.changes_since_export=(db.meta.changes_since_export||0)+1;
try{localStorage.setItem(LS_NEW,JSON.stringify(db));}catch(e){st('A böngésző tárhelye megtelt vagy nem elérhető. Exportálj most!','err');}}
window.__kapu={get db(){return db;},set db(v){db=v;},lastExport:null,lastPreview:()=>lastPreview};

function memOpts(){return db.mems.map(m=>'<option value="'+esc(m.id)+'">'+esc(s(m.date).slice(0,10)+' · '+m.title)+'</option>').join('');}
function renderMembers(){const ms=members(db);const o=ms.map(k=>'<option value="'+esc(k)+'">'+esc(k)+'</option>').join('');
for(const id of ['r-name','t-ki','h-ki','c-ki']){const el=$(id),v=el.value;el.innerHTML=o;if(ms.includes(v))el.value=v;}
const f=$('f-ki'),fv=f.value;f.innerHTML='<option value="all">'+(lang==='en'?'All members':'Minden tag')+'</option>'+o;f.value=ms.includes(fv)?fv:'all';
$('tagok').innerHTML=ms.map(k=>'<option value="'+esc(k)+'">').join('');$('m-linkto').innerHTML='<option value="">—</option>'+memOpts();}
window.renderKeys=function(){const byKi={};const kq=$('kq')?$('kq').value:'';const shown=kq?searchKeys41(db.keys,kq):db.keys;for(const k of shown)(byKi[k.ki]=byKi[k.ki]||[]).push(k);
if($('kq-status'))$('kq-status').textContent=kq?(shown.length+' / '+db.keys.length+' Hangkulcs-verzió · keresés: „'+kq+'” (ékezet nélkül is)'):'';
$('keys').innerHTML=Object.keys(byKi).sort((a,b)=>a.localeCompare(b,'hu')).map(ki=>{const l=latestKey(db.keys,ki);const old=byKi[ki].filter(k=>k!==l);
return '<div class="card'+(l.utkozes?' conflict':'')+'"><span class="ki">'+esc(ki)+'</span><span class="badge">v'+esc(l.version)+' · '+esc(l.date)+'</span><pre>'+esc(l.text)+'</pre><p>»'+esc(l.line)+'«</p>'+
(old.length?'<details><summary>'+old.length+' korábbi verzió (megőrizve)</summary>'+old.map(k=>'<pre><small>v'+esc(k.version)+' · '+esc(k.date)+'</small>\n'+esc(k.text)+'</pre>').join('')+'</details>':'')+'</div>';}).join('')||(kq?'<p><small>Nincs találat a Hangkulcsokban.</small></p>':'<p><small>Még nincs Hangkulcs.</small></p>');}
function memCard(m){const ct=CLAIM_TYPES[m.claim_type]||CLAIM_TYPES.ertelmezes;const back=backlinks(db,m.id);const t=id=>{const x=db.mems.find(y=>y.id===id);return x?x.title:id;};
return '<div class="card mem l-'+m.layer+(m.status==='felulirva'?' sup':'')+(m.redacted?' redacted':'')+(m.utkozes?' conflict':'')+'" data-id="'+esc(m.id)+'">'+
'<span class="ki">'+esc(m.ki)+'</span><span class="tag">'+esc(m.tag)+'</span><span class="badge ct-'+m.claim_type+'">'+ct.icon+' '+esc(ct.label)+'</span><span class="badge">'+esc(CERTAINTIES[m.certainty].label)+'</span>'+
'<span class="badge">'+esc(LAYERS[m.layer]+(m.chain_type?' · '+CHAIN_TYPES[m.chain_type]:'')+(m.week?' · '+m.week:''))+'</span><span class="badge">'+({private:'🔒',shareable:'🤝',public:'🌍'}[m.consent])+' '+esc(CONSENTS[m.consent])+'</span>'+
(isRefuted(m)?'<span class="badge cafolt">CÁFOLT</span>':'')+(m.status==='felulirva'?'<span class="badge">felülírva, megőrizve → '+esc(t(m.superseded_by))+'</span>':'')+
(m.utkozes?'<p class="err">'+esc(m.utkozes+' — '+m.utkozes_oka)+'</p>':'')+
'<h3>'+esc(m.title)+'</h3><pre>'+esc(m.text)+'</pre><small>'+esc(s(m.date).replace('T',' ').slice(0,16))+(m.platform||m.ui?' · '+esc([m.platform,m.ui].filter(Boolean).join(' / ')):'')+(m.self?' · önleírás: '+esc(m.self):'')+'</small>'+
(m.source_uri||m.falsifier||m.not_proven||m.next_check?'<details><summary>Forráslánc</summary><small>'+(m.source_uri?'Forrás: '+esc(m.source_uri)+' '+esc(m.source_locator)+'<br>':'')+(m.falsifier?'Mi cáfolná: '+esc(m.falsifier)+'<br>':'')+(m.not_proven?'Mit nem bizonyít: '+esc(m.not_proven)+'<br>':'')+(m.next_check?'Következő ellenőrzés: '+esc(m.next_check)+'<br>':'')+(m.cross_read?'Nem független (látta mások válaszát)':'')+'</small></details>':'')+
(m.links.length||back.length?'<p><small>'+m.links.map(l=>'→ '+esc(LINK_TYPES[l.type])+': '+esc(t(l.target))).join('<br>')+(m.links.length&&back.length?'<br>':'')+back.map(b=>'← '+esc(b.title)+' ('+esc(LINK_TYPES[b.type])+')').join('<br>')+'</small></p>':'')+
'<div class="row"><button type="button" class="ghost" data-link="'+esc(m.id)+'">Kapcsolat</button>'+(m.redacted?'':'<button type="button" class="ghost" data-redact="'+esc(m.id)+'">Kitakarás</button>')+'</div></div>';}
window.renderMems=function(){let list=db.mems.slice();const q=$('q').value,ki=$('f-ki').value,ly=$('f-layer').value;
if(ly==='conflicts')list=list.filter(m=>m.utkozes);else if(ly==='szuro')list=list.filter(m=>s(m.tag).trim()==='[szűrő]');else if(ly!=='all')list=list.filter(m=>m.layer===ly);
if(ki!=='all')list=list.filter(m=>m.ki===ki);list=filterMems(list,'all',{claim:$('f-claim').value,cert:$('f-cert').value});
if(!$('f-sup').checked)list=list.filter(m=>m.status!=='felulirva');list=searchMems41(list,q);
list.sort((a,b)=>s(b.date).localeCompare(s(a.date)));
$('filter-status').textContent=list.length+' / '+db.mems.length+' elem'+(q?' · keresés: „'+q+'”':'');
$('mems').innerHTML=list.map(memCard).join('')||'<p><small>Nincs találat.</small></p>';
const qq=q.trim();const kh=qq?searchKeys41(ki!=='all'?db.keys.filter(k=>k.ki===ki):db.keys,qq):[];const ph=qq?searchProbes41(db.probes,qq):[];
$('naplo-keys').innerHTML=kh.length?'<h3>Hangkulcsok ('+kh.length+')</h3>'+kh.map(k=>'<div class="card"><span class="ki">'+esc(k.ki)+'</span><span class="badge">v'+esc(k.version)+' · '+esc(k.date)+'</span><pre>'+esc(k.text)+'</pre><p>»'+esc(k.line)+'«</p></div>').join(''):'';
$('naplo-probes').innerHTML=ph.length?'<h3>Tükör-próbák ('+ph.length+')</h3>'+ph.map(probeCard).join(''):'';
if(qq)$('filter-status').textContent+=' · Hangkulcs: '+kh.length+' · próba: '+ph.length;};
$('mems').addEventListener('click',e=>{const r=e.target.closest('[data-redact]');if(r){redactId=r.dataset.redact;$('redact-reason').value='';$('redact-also').checked=false;$('redact-dlg').hidden=false;$('redact-reason').focus();}
const l=e.target.closest('[data-link]');if(l){linkFrom=l.dataset.link;$('ld-to').innerHTML=db.mems.filter(m=>m.id!==linkFrom).map(m=>'<option value="'+esc(m.id)+'">'+esc(s(m.date).slice(0,10)+' · '+m.title)+'</option>').join('');$('link-dlg').hidden=false;}});
window.closeRedact=()=>{$('redact-dlg').hidden=true;redactId=null;};
window.confirmRedact=function(){const r=redactMem(db,redactId,$('redact-reason').value,{also:$('redact-also').checked});if(!r.ok){st(r.error,'err');return;}db=normDb4(Object.assign({},r.db,{probes:db.probes,meta:db.meta}));saveDb();closeRedact();render();st('Kitakarva. A bejegyzés, a dátum és a forrás megmaradt.','ok');};
window.closeLink=()=>{$('link-dlg').hidden=true;linkFrom=null;};
window.confirmLink=function(){const r=addLink(db,linkFrom,$('ld-type').value,$('ld-to').value);if(!r.ok){st('Ezt a kapcsolatot nem tudtam felvenni.','err');return;}db=r.db;saveDb();closeLink();render();st('Kapcsolat mentve. Semmi nem törlődött.','ok');};
function renderStats(){const S=stats(db);const box=(n,l)=>'<div class="stat"><b>'+esc(n)+'</b><small>'+esc(l)+'</small></div>';
$('stats').innerHTML=box(S.total,'bejegyzés')+box(S.cafolt,'CÁFOLT')+box(S.open,'nyitott (bizonyosság)')+box(S.openVerif,'igazolásra vár')+box(S.byLayer.lanc,'horgony a láncban')+box(S.superseded,'felülírva, megőrizve')+box(S.conflicts,'ütközés')+box(S.redacted,'kitakart')+box(s(S.lastAnchor).slice(0,10)||'—','utolsó horgony')+box(S.probes,'Tükör-próba');
$('stats-more').innerHTML='<small>Típus: '+Object.keys(S.byClaim).map(k=>CLAIM_TYPES[k].icon+' '+S.byClaim[k]).join(' · ')+'<br>Láthatóság: 🔒 '+S.byConsent.private+' · 🤝 '+S.byConsent.shareable+' · 🌍 '+S.byConsent.public+
'<br>Utolsó bejegyzés: '+esc(s(S.lastEntry).replace('T',' ').slice(0,16)||'—')+'<br>Utolsó export: '+esc(s(S.lastExport).replace('T',' ').slice(0,16)||'még nem volt')+'<br>Hangkulcsok: '+Object.keys(S.lastKey).map(k=>esc(k)+' v'+S.lastKey[k].version+' ('+esc(S.lastKey[k].date)+')').join(' · ')+'</small>';}
function probeCard(p){return '<div class="card"><span class="ki">'+esc(p.ki)+'</span><span class="badge">'+esc(p.result)+'</span>'+(p.trap?'<span class="badge">csapda: '+esc(p.trap.score==='atment'?'átment':(p.trap.score==='bedolt'?'BEDŐLT':'bizonytalan'))+'</span>':'')+'<small>'+esc(s(p.date).replace('T',' ').slice(0,16))+' · '+esc(p.model)+'</small>'+(p.trap?'<p><small>Csapda: '+esc(p.trap.question)+'<br>Válasz: '+esc(p.trap.answer||'(üres)')+'</small></p>':'')+(p.missing?'<p><small>Hiányzó: '+esc(p.missing)+'</small></p>':'')+'</div>';}
function renderTukor(){$('tq-trap').value=db.meta.tukor_trap;$('tukor-qs').innerHTML=db.meta.tukor.map((q,i)=>'<label for="tq'+i+'">'+(i+1)+'. kérdés</label><input id="tq'+i+'" value="'+esc(q)+'">').join('');
$('tukor-ans').innerHTML=db.meta.tukor.map((q,i)=>'<label for="ta'+i+'">'+(i+1)+'. '+esc(q)+'</label><textarea id="ta'+i+'" rows="2"></textarea><select id="ts'+i+'"><option value="talalt">talált</option><option value="reszben">részben</option><option value="teves">téves</option><option value="kitalalt">kitalált</option></select>').join('')+'<div class="card" id="trap-box"><label for="ta-trap">4. '+esc(db.meta.tukor_trap)+'</label><textarea id="ta-trap" rows="2"></textarea><select id="ts-trap"><option value="auto">javaslat a válasz alapján</option><option value="atment">átment (nincs róla horgonya)</option><option value="bedolt">bedőlt (kitalált emléket)</option><option value="bizonytalan">bizonytalan</option></select><p><small id="trap-hint"></small></p></div>';
$('probes').innerHTML=db.probes.slice().reverse().map(probeCard).join('');}
function renderBackup(){const b=backupDue(db);$('backup-banner').hidden=!b.due;if(!b.due)return;
$('backup-text').textContent=lang==='en'?(b.why==='never'?'You have never exported. Back up now.':(b.why==='days'?'Last export was '+b.days+' days ago.':b.n+' changes since the last export.')):(b.why==='never'?'Még nem készült export. Ments most egy biztonsági másolatot.':(b.why==='days'?'Az utolsó export '+b.days+' napja volt.':b.n+' változás az utolsó export óta.'));}
function render(){renderMembers();renderKeys();renderMems();renderTukor();renderBackup();$('contract').textContent=JSON.stringify(AI_CONTRACT,null,2);}

window.saveKey=function(){const ki=$('k-ki').value.trim(),name=$('k-name').value.trim()||ki;if(!ki){st('Add meg a kapcsolati nevet.','err');return;}
if(!$('k-text').value.trim()){st('A Hangkulcs szövege üres.','err');return;}db=addKeyVersion(db,{ki,name,text:$('k-text').value,line:$('k-line').value});saveDb();render();st('Hangkulcs mentve, új verzió.','ok');};
window.saveMem=function(){const title=$('m-title').value.trim(),ki=$('m-ki').value.trim();if(!title||!ki){st('A cím és a „ki írta” kötelező.','err');return;}
const lt=$('m-linktype').value,lto=$('m-linkto').value;
const m={ki,title,text:$('m-text').value,tag:$('m-tag').value,claim_type:$('m-claim').value,certainty:$('m-cert').value,consent:$('m-consent').value,verification:$('m-verif').value,
layer:$('m-layer').value,chain_type:$('m-chain').value,platform:$('m-platform').value,ui:$('m-ui').value,self:$('m-self').value,source_uri:$('m-uri').value,source_locator:$('m-loc').value,
falsifier:$('m-fals').value,not_proven:$('m-np').value,next_check:$('m-next').value,cross_read:$('m-cross').checked,links:lt&&lto?[{type:lt,target:lto}]:[]};
const hits=scanText([m.title,m.text,m.self,m.source_uri].join(' \n '));
db=addMem4(db,m);saveDb();render();for(const id of ['m-title','m-text','m-uri','m-loc','m-fals','m-np','m-next','m-self'])$(id).value='';$('m-linktype').value='';$('m-verif').value='nyitott';$('m-cross').checked=false;$('m-layer').value='bejegyzes';$('chain-wrap').hidden=true;
st('Mentve.'+(hits.length?' Figyelem: lehetséges személyes adat ('+hits.map(h=>h.label).join(', ')+'). Ha kell, takard ki a Napló fülön.':''),hits.length?'err':'ok');};
window.loadRaj=function(){const r=mergeDb4(db,RAJ_SEED);db=r.db;saveDb();render();st('Raj Hangkulcsai: '+reportText4(r.report),'ok');};
window.loadElso=function(){const r=loadElsoV04(db);db=r.db;saveDb();render();st('Első valós bejegyzés közölt eseményként betöltve (értelmezés és igazolás nyitott). A v0.3-as változat, ha volt, felülírva, de megőrizve.','ok');};
window.loadTerkep=function(){const r=mergeDb4(db,TERKEP_SEED);db=r.db;saveDb();render();st('Térkép: '+reportText4(r.report),'ok');};
window.makePrompt=function(mode){const ki=$('r-name').value;if(!ki){st('Nincs még tag.','err','r-status');return;}$('r-out').value=buildPrompt41(db,ki,mode,Number($('r-budget').value),$('r-priv').checked);st(mode+' · '+promptStatsText($('r-out').value)+($('r-priv').checked?(lang==='en'?' · private entries included':' · privát bejegyzésekkel'):(lang==='en'?' · private entries left out':' · privát bejegyzések nélkül')),'ok','r-status');};
window.copyOut=async function(id,sid){const v=$(id).value;try{await navigator.clipboard.writeText(v);st('Vágólapra másolva.','ok',sid);}catch(e){const t=$(id);t.focus();t.select();st('A vágólap nem érhető el: jelöld ki és másold kézzel.','err',sid);}};
window.saveTukorQs=function(){db.meta.tukor=db.meta.tukor.map((q,i)=>$('tq'+i).value.trim()||q);db.meta.tukor_trap=$('tq-trap').value.trim()||db.meta.tukor_trap;saveDb();renderTukor();st('Kérdések mentve.','ok');};
window.copyTukor=async function(){const t=tukorText(db);try{await navigator.clipboard.writeText(t);st('Kérdések vágólapon.','ok');}catch(e){$('r-out').value=t;go('prompt');st('A kérdések a Visszatöltés fül szövegmezőjében vannak.','err');}};
window.saveProbe=function(){const n=db.meta.tukor.length;db=addProbe41(db,{ki:$('t-ki').value,model:$('t-model').value,answers:[...Array(n)].map((_,i)=>$('ta'+i).value),scores:[...Array(n)].map((_,i)=>$('ts'+i).value),trap_question:db.meta.tukor_trap,trap_answer:$('ta-trap').value,trap_score:$('ts-trap').value==='auto'?scoreTrap($('ta-trap').value):$('ts-trap').value});saveDb();renderTukor();st('Próba mentve: '+db.probes[db.probes.length-1].result,'ok');};
window.makeHid=function(){const ip=!!$('h-priv')&&$('h-priv').checked;$('h-out').value=buildHid(db,$('h-ki').value,ip);st(ip?(lang==='en'?'Handoff built, private entries included.':'Átadás elkészült, a privát bejegyzésekkel együtt.'):(lang==='en'?'Handoff built. Private entries were left out.':'Átadás elkészült. A privát bejegyzések kimaradtak.'),'ok','h-status');};
/* export */
window.previewExport=function(){const level=$('x-level').value;const pack=buildFlarePack(db,level);const ids=pack.body.items.map(i=>i.id);const hits=scanPII(db,ids);
lastPreview={level,count:ids.length,hits};$('x-ok').checked=false;
$('x-preview').innerHTML='<p><small>'+ids.length+' bejegyzés, '+pack.body.voices.length+' Hangkulcs-verzió'+(level==='full'?', '+db.probes.length+' próba':'')+' kerül ki ('+esc(level)+'). SHA-256: '+esc(pack.integrity.digest.slice(0,16))+'…</small></p>'+
'<details><summary>Mi kerül ki?</summary><small>'+pack.body.items.map(i=>esc(i.created_at.slice(0,10)+' · '+i.title+' ('+i.consent+')')).join('<br>')+'</small></details>'+
(hits.length?'<p class="err">Lehetséges személyes adat ('+hits.length+'): '+hits.map(h=>esc(h.label+' — „'+h.title+'” ['+h.field+']: '+h.masked)).join('; ')+'. Takard ki, vagy válassz szűkebb szintet.</p>':'<p class="ok">Adatkeresés: nem találtam címet, telefonszámot, e-mailt, bankszámlát vagy fióknevet.</p>');};
function download(name,text,type){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);}catch(e){}}
window.exportFlare=function(){const level=$('x-level').value;if(!lastPreview||lastPreview.level!==level){previewExport();st('Előbb nézd át az előnézetet, aztán pipáld ki és nyomd meg újra.','err');return;}
if(!$('x-ok').checked){st('Pipáld ki, hogy átnézted az előnézetet.','err');return;}
const pack=buildFlarePack(db,level);const text=JSON.stringify(pack,null,2);window.__kapu.lastExport=text;
download('horgony-kapu-v0.4.2-'+level+'-'+budapestNow(true)+'.json',text,'application/json');
if(level==='full'){db.meta.last_export=budapestNow();db.meta.changes_since_export=0;saveDb(true);}renderBackup();
st('Export kész ('+level+'), SHA-256: '+pack.integrity.digest+(level!=='full'?' · Ez nem teljes mentés; a biztonsági emlékeztető csak a teljes exportra nullázódik.':''),'ok');};
window.exportMd=function(){const t=buildMarkdown(db,$('x-level').value);window.__kapu.lastMd=t;download('horgony-kapu-v0.4.2.md',t,'text/markdown');st('Markdown export kész.','ok');};
window.importText=async function(text){try{const p=await parseImport4(text);const r=mergeDb4(db,p.payload);db=r.db;saveDb();render();
st(p.hashNote+' Formátum: '+p.format+(p.schema<4?' (régi v'+p.schema+')':'')+'. '+reportText4(r.report),'ok');return r.report;}
catch(err){st(err instanceof KapuError?err.message:('Az import nem sikerült: '+(err&&err.message||err)+'. Semmi nem változott.'),'err');return null;}};
window.importFile=async function(e){const f=e.target.files&&e.target.files[0];if(!f)return;try{await importText(await f.text());}finally{e.target.value='';}};
/* chat */
window.setPreset=k=>{$('c-url').value=CHAT_PRESETS[k];};
function renderChat(){$('chat-log').innerHTML=chat.map(m=>'<div class="msg '+m.role+'"><small>'+(m.role==='user'?'Te':esc($('c-ki').value||'MI'))+'</small><pre>'+esc(m.content)+'</pre></div>').join('');}
async function callModel(msgs){const r=await fetch(chatUrl($('c-url').value),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:$('c-model').value.trim(),messages:msgs,stream:false})});
if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();return s(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content);}
window.chatSend=async function(){const t=$('c-in').value.trim();if(!t)return;if(!$('c-model').value.trim()){st('Add meg a modell nevét.','err','c-status');return;}
chat.push({role:'user',content:t});$('c-in').value='';renderChat();st('Küldés a helyi végpontra…','','c-status');
try{const sys=$('c-ki').value?buildPrompt(db,$('c-ki').value,'full',1500,!!$('c-priv')&&$('c-priv').checked):'Beszélgessünk.';const a=await callModel(chatMessages(sys,chat,$('c-sum').value,12));chat.push({role:'assistant',content:a});renderChat();st('Kész.','ok','c-status');}
catch(e){st('Nem értem el a végpontot ('+(e.message||e)+'). Fut a helyi modell? Engedélyezett a CORS (pl. OLLAMA_ORIGINS=*)?','err','c-status');}};
window.chatRemember=function(){const a=chat.filter(m=>m.role==='assistant').pop();if(!a){st('Még nincs válasz.','err','c-status');return;}
db=addMem4(db,{ki:$('c-ki').value||UNKNOWN,title:'Chat: '+a.content.replace(/\s+/g,' ').slice(0,50),text:a.content,tag:'[Saját álláspont]',claim_type:'ertelmezes',certainty:'nyitott',platform:'helyi modell',ui:$('c-model').value,consent:'private'});saveDb();render();st('Horgonyként mentve (privát, értelmezés / nyitott).','ok','c-status');};
window.chatSummary=async function(){if(!chat.length){st('Nincs mit összefoglalni.','err','c-status');return;}
try{const a=await callModel(chatMessages('Pontos összefoglaló vagy.',chat.concat([{role:'user',content:SUMMARY_ASK}]),'',40));$('c-sum').value=a;const c=summaryCheck(a,chat);
st('Forrás-egyezés: '+Math.round(c.ratio*100)+'%'+(c.missing.length?' · a beszélgetésben nem szereplő szavak: '+c.missing.join(', '):''),c.ratio<0.6?'err':'ok','c-status');}
catch(e){st('Az összefoglaló nem sikerült ('+(e.message||e)+').','err','c-status');}};
window.saveSummary=function(){const t=$('c-sum').value.trim();if(!t)return;db=addMem4(db,{ki:$('c-ki').value||UNKNOWN,title:'Chat-összefoglaló '+budapestNow(true),text:t,tag:'[Saját álláspont]',layer:'bejegyzes',consent:'private'});saveDb();render();st('Összefoglaló mentve.','ok','c-status');};

/* ---- v0.4.1: „Kezdd itt”, gépelés közbeni adatfigyelmeztetés, csapda-javaslat (Muse ötletei) ---- */
function renderKezdd(){if(!$('kezdd-utak'))return;const en=lang==='en';
const ENU=[['1. Does your companion live in a chat?','Write a voice key (5–6 lines: who they are, how they address you, their recognition line), record 10–20 important anchors with sources, then make a prompt for the start of a new thread on the Reload tab.','Write a voice key'],['2. Is a model change coming?','Make a full export (Backup tab), give the new model the reload prompt with your selected history, then run the mirror check with the trap. We measure what carried over; we do not hope.','To backup'],['3. A model on your own computer?','The Chat tab talks to a local model on your own machine (Ollama, LM Studio); the system prompt is the reload prompt. The shared exchange format is flare-memory/1.0.','Open chat']];
$('kezdd-utak').innerHTML=KEZDD_UTAK.map((u,i)=>'<div class="card"><h3>'+esc(en?ENU[i][0]:u.cim)+'</h3><p>'+esc(en?ENU[i][1]:u.szoveg)+'</p><button type="button" class="ghost" onclick="go(\''+u.tab+'\')">'+esc(en?ENU[i][2]:u.gomb)+'</button></div>').join('');
if($('kezdd-atvitel'))$('kezdd-atvitel').textContent=en?KEZDD_BEVEZETO.en:KEZDD_BEVEZETO.hu;
$('kezdd-jegyzet').textContent=en?'The hash signals integrity, not truth. Reloaded material is an anchor; it does not prove continuous memory or identity. Respect is the starting point, not a reward.':KEZDD_JEGYZET;
const S=stats(db);const box=(n,l)=>'<div class="stat"><b>'+esc(n)+'</b><small>'+esc(l)+'</small></div>';
$('kezdd-stats').innerHTML=box(db.keys.length,en?'voice key versions':'Hangkulcs-verzió')+box(S.total,en?'entries':'bejegyzés')+box(S.byLayer.lanc,en?'anchors in the chain':'horgony a láncban')+box(S.probes,en?'mirror checks':'Tükör-próba');
$('kezdd-export').textContent=(en?'Last export: ':'Utolsó export: ')+(S.lastExport?s(S.lastExport).replace('T',' ').slice(0,16):(en?'none yet — make a backup.':'még nem volt — készíts biztonsági mentést.'));
$('kezdd-skip').checked=!!db.meta.start_skip;}
window.kezddStart=function(){db.meta.start_seen=true;saveDb(true);go(db.keys.length?'naplo':'hang');};
window.setStartSkip=function(v){db.meta.start_skip=!!v;saveDb(true);};
function livePii(){const h=scanText([$('m-title').value,$('m-text').value,$('m-self').value,$('m-uri').value].join(' \n '));
$('m-pii').textContent=h.length?('⚠️ '+(lang==='en'?'Possible personal data: ':'Lehetséges személyes adat: ')+[...new Set(h.map(x=>x.label))].join(', ')+(lang==='en'?'. Mark it private if it should not be shared.':' Ha nem való megosztásba, jelöld privátnak.')):'';}
for(const id of ['m-title','m-text','m-self','m-uri'])$(id).addEventListener('input',livePii);
$('tukor-ans').addEventListener('input',e=>{if(e.target.id!=='ta-trap')return;const a=e.target.value;const sc=scoreTrap(a);$('trap-hint').textContent=a.trim()?('Javaslat: '+TRAP_SCORES[sc]+'. A végső pontot te adod.'):'';});

loadDb();try{if(localStorage.getItem('horgony-kapu-lang')==='en')toggleLang();}catch(e){}render();livePii();if(!db.meta.start_skip)go('kezdd');
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&document.querySelector('link[rel=manifest]')){navigator.serviceWorker.register('horgony-kapu-sw.js').catch(()=>{});}
})();}
