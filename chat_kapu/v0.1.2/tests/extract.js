const fs=require('fs');
const FILE='/workspace/ignis_kod_csomag/chat_kapu/koevolucios_chat_kapu_v0.1.2.html';
const h=fs.readFileSync(FILE,'utf8');
const m=h.match(/<script>([\s\S]*?)<\/script>/);
if(!m){console.log('FAIL nincs <script>');process.exit(1);}
fs.writeFileSync(__dirname+'/logic.js',m[1]);console.log('logic.js',m[1].length);
