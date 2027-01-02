import {mkdirSync,cpSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
for(const f of ['index.html','app.js','style.css','terms','privacy']) cpSync(f,'dist/'+f,{recursive:true})
cpSync('node_modules/qrcode-generator/qrcode.js','dist/qr.js')
