import fs from 'node:fs'
import crypto from 'node:crypto'
import {createRequire} from 'node:module'
import {extra} from './editorial.mjs'
import assert from 'node:assert/strict'
const sharp=createRequire(import.meta.url)('../../commercial-candidate-20261203/node_modules/sharp')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
const rows=JSON.parse(fs.readFileSync('campaigns.json'))
const {file,items}=JSON.parse(fs.readFileSync(0,'utf8'))
const png=fs.readFileSync(file),source=sha(png),{width,height}=await sharp(png).metadata()
assert(width===height && width>=1024 && width%2===0 && items.length===4)
const step=width/2,size=step-12,outputs=[]
const refs=JSON.parse(fs.readFileSync('../../magazin-review/catalog-source-review.json'))
for(const [panel,line] of items.entries()){
 if(!line)continue
 const [code,brand,name,category,...notes]=line.split('|')
 const id='obf-'+code.padStart(14,'0')
 assert(/^(?:\d{8}|\d{13})$/.test(code)&&refs.some(r=>r.code===code))
 assert([...code].reverse().reduce((s,c,i)=>s+c*(i%2?3:1),0)%10===0)
 assert(!rows[id]&&brand&&name&&notes.length===6&&notes.every(Boolean))
 const key=(b,n)=>(b+n).toLowerCase().replace(/[^\p{L}\d]/gu,'')
 assert(!Object.values(rows).some(r=>key(r.brand,r.name)===key(brand,name)))
 const bytes=await sharp(png).extract({left:(panel%2)*step+6,top:Math.floor(panel/2)*step+6,width:size,height:size}).webp({quality:91}).toBuffer()
 const digest=sha(bytes),path='art/products/'+digest.slice(0,20)+'.webp'
 assert(!Object.values(rows).some(r=>r.digest===digest))
 outputs.push(['site/'+path,bytes])
 rows[id]={name,brand,source,panel,digest,path,review:'original-editorial-only'}
 extra.push({id,code,brand,name,category:category||'personal-care',sha256:sha(fs.readFileSync('../../magazin-review/muse-refs/'+code+'.jpg')),notes})
}
for(const [file,b] of outputs)fs.writeFileSync(file,b)
fs.writeFileSync('editorial.mjs','export const extra='+JSON.stringify(extra,null,2)+'\n')
fs.writeFileSync('campaigns.json',JSON.stringify(rows,null,2)+'\n')
console.log(Object.keys(rows).length)
