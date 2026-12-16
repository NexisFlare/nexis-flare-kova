
const fs=require('fs');const d=__dirname;
const logic=fs.readFileSync(d+'/v03logic.js','utf8')+fs.readFileSync(d+'/v04logic.js','utf8');
const ui=fs.readFileSync(d+'/ui.js','utf8');let t=fs.readFileSync(d+'/template.html','utf8');
t=t.replace('/*LOGIC*/',()=>logic).replace('/*UI*/',()=>ui);
const offline=t.replace('<!--PWA_HEAD-->','');
const site=t.replace('<!--PWA_HEAD-->','<link rel="manifest" href="horgony-kapu.webmanifest">\n<link rel="icon" href="horgony-kapu-icon-192.png">\n<link rel="apple-touch-icon" href="horgony-kapu-icon-192.png">');
fs.mkdirSync(d+'/out_offline',{recursive:true});fs.mkdirSync(d+'/out_site',{recursive:true});
fs.writeFileSync(d+'/out_offline/horgony_kapu_v0.4.html',offline);fs.writeFileSync(d+'/out_site/horgony-kapu-v04.html',site);
fs.writeFileSync(d+'/logic_all.js',logic);
console.log(offline.length,site.length, /fetch\(/.test(offline.replace(/async function callModel[\s\S]*?\n/,'')) ? 'OTHER FETCH!' : 'fetch only in callModel');