import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {beauty} from './directory.mjs'
import assert from 'node:assert/strict'
const sharp=createRequire(join(process.env.BEQVA_SOURCE,'package.json'))('sharp')
const out=resolve('../../magazin-review/private-proofs')
mkdirSync(out,{recursive:true})
const products=JSON.parse(read('dist/feed.json')).products.filter(beauty)
const b=await (await import(process.env.PW_MODULE)).chromium.launch()
try{
 const page=await b.newPage({viewport:{width:300,height:340},deviceScaleFactor:2})
 await page.goto(pathToFileURL(join(process.env.USERPROFILE,'Documents','BEQVA-625.html')).href)
 const count=await page.locator('article').count()
 assert.equal(count,products.length)
 await page.addStyleTag({content:'body{margin:0}main{display:block}body> :not(main),article{display:none}article.current{display:block}svg{display:block}'})
 const log=[]
 for(const [i,p] of products.entries()){
  const status=await page.evaluate(i=>{
   document.querySelector('.current')?.classList.remove('current')
   const a=document.querySelectorAll('article')[i]
   a.classList.add('current')
   return [a.querySelectorAll('image').length===2,a.textContent,[...a.querySelectorAll('text')].every(x=>x.getBBox().width<205)]
  },i)
  assert(status[1].includes(p.name))
  if(status[0]&&status[2]){
   await sharp(await page.screenshot()).webp({quality:90}).toFile(join(out,p.id+'.webp'))
  }
  log.push({id:p.id,rendered:status[0]&&status[2],approved:false})
 }
 write(join(out,'audit.json'),JSON.stringify(log))
 console.log(log.filter(x=>x.rendered).length,log.filter(x=>!x.rendered).length)
}finally{await b.close()}
