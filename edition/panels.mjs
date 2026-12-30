import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,renameSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve} from 'node:path'
import {beauty} from './directory.mjs'
const sharp=createRequire(resolve(process.env.BEQVA_SOURCE||'../../commercial-candidate-20261203','package.json'))('sharp')
const products=JSON.parse(read('dist/feed.json')).products
const audit=JSON.parse(read('evidence/catalog-check.json'))
const manifest='campaigns.json',rows=existsSync(manifest)?JSON.parse(read(manifest)):{}
const hash=data=>createHash('sha256').update(data).digest('hex')
const sheets=JSON.parse(read(0,'utf8').trim())
mkdirSync('site/art/products',{recursive:true})
for(const {file,ids,review} of sheets){
 assert.equal(review,'original-editorial-only')
 assert.equal(ids.length,4)
 const png=read(file),source=hash(png),{width,height}=await sharp(png).metadata()
 assert(width===height&&width>=1200)
 const step=Math.floor(width/2),size=step-12
 for(const [k,i] of ids.entries()){
 if(i===null)continue
 const p=products[i],a=audit.find(x=>x.id===p.id)
 assert(beauty(p)&&a.assets[0].variant&&a.assets[0].hash)
 if(rows[p.id]){assert(rows[p.id].source===source&&rows[p.id].panel===k);continue}
 const bytes=await sharp(png).extract({left:(k%2)*step+6,top:Math.floor(k/2)*step+6,width:size,height:size}).webp({quality:91}).toBuffer()
 const digest=hash(bytes),path='art/products/'+digest.slice(0,20)+'.webp'
 assert(bytes.length>4000&&bytes.length<300000&&!Object.values(rows).some(r=>r.digest===digest))
 write('site/'+path,bytes)
 rows[p.id]={name:p.name,brand:p.brand,source,panel:k,digest,path,review}
 }
 write(manifest+'.tmp',JSON.stringify(rows,null,2)+'\n');renameSync(manifest+'.tmp',manifest)
}
console.log(Object.keys(rows).length,'linked',products.filter(p=>beauty(p)&&!rows[p.id]).length,'outside manifest')
