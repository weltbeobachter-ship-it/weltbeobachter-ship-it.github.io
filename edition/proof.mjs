import {printArt} from './print.mjs'
import {beauty} from './directory.mjs'
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
const store=process.env.BEQVA_SOURCE
const map=new Map(JSON.parse(read(join(store,'src/data/previewPhotoCatalog.json'))).map(p=>[p.id,p]))
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const list=JSON.parse(read('dist/feed.json')).products.filter(beauty)
const audit=new Map(JSON.parse(read('evidence/catalog-check.json')).map(x=>[x.id,x.assets[0].variant&&x.assets[0].hash]))
const cards=list.map(p=>{
 const q=map.get(p.id),path=join(store,'public',q.assets[0].path)
 if(!existsSync(path)||q.title!==p.name||q.brand!==p.brand)throw Error(p.id)
 return '<article>'+printArt(p,esc,audit.get(p.id)?pathToFileURL(path).href:'',pathToFileURL(join(process.cwd(),'site/art/materials.webp')).href)+'<p>'+(audit.get(p.id)?'':'⚠ تحقق من العبوة · ')+esc(p.brand+' — '+p.name)+'</p></article>'
})
write(join(process.env.USERPROFILE,'Documents','BEQVA-625.html'),'<!DOCTYPE html><meta charset=utf-8><meta name="viewport" content="width=device-width"><title>BEQVA · '+cards.length+'</title><style>body{background:#121921;color:#fcecdc;font:18px Georgia;margin:4%}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:22px}svg{width:100%}input{padding:10px;margin-bottom:20px}</style><h1>BEQVA / '+cards.length+'</h1><p dir=rtl>معاينة محلية للعبوات قبل مراجعة المطابقة وحقوق النشر</p><input placeholder="بحث" oninput="for(let a of document.querySelectorAll(&quot;article&quot;))a.hidden=!a.textContent.toLowerCase().includes(this.value.toLowerCase())"><main>'+cards.join('')+'</main>')
