const fs=require('fs');const h=fs.readFileSync('/workspace/ignis_kod_csomag/html/horgony_kapu_v0.3.html','utf8');
const m=h.match(/<script>([\s\S]*?)<\/script>/);fs.writeFileSync('/workspace/kapu_v03_test/logic.js',m[1]);console.log('logic.js',m[1].length);
