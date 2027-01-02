import {readFileSync as read} from 'node:fs'
import {route} from '../directory.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const {chromium}=await import(process.env.PW_MODULE)
const site=process.env.SITE||'http://127.0.0.1:48172'
const rows=Object.entries(JSON.parse(read('campaigns.json')))
const b=await chromium.launch()
try{
 const ctx=await b.newContext({viewport:{width:390,height:844}})
 const pages=await Promise.all([0,1,2].map(()=>ctx.newPage()))
 await Promise.all(pages.map(async(p,k)=>{
 p.setDefaultTimeout(7500)
 for(let i=k;i<rows.length;i+=3){
 const [id,r]=rows[i]
 await p.goto(site+'/ar/product/'+route(id),{waitUntil:'domcontentloaded'})
 const img=p.locator('.profile img.campaign')
 await img.waitFor({timeout:15000}).catch(async()=>{console.log(id,p.url(),(await p.title()));throw Error(id)})
 const packed=await img.getAttribute('data-art');assert.equal(packed||new URL(await img.getAttribute('src'),site).pathname.slice(1),r.path)
 assert.equal(await p.locator('.profile h3').first().textContent(),r.name)
 await img.scrollIntoViewIfNeeded()
 await p.waitForFunction(()=>document.querySelector(".profile img.campaign")?.naturalWidth>0,null,{timeout:8500}).catch(async()=>{throw Error(id+" "+await img.getAttribute("src"))});assert(await img.evaluate(e=>{return e.naturalWidth>=580&&e.naturalWidth===e.naturalHeight&&e.getBoundingClientRect().width>100}))
 const bytes=packed?Buffer.from((await img.getAttribute('src')).split(',')[1],'base64'):await (await ctx.request.get(new URL(await img.getAttribute('src'),site).href)).body()
 assert.equal(createHash('sha256').update(bytes).digest('hex'),r.digest)
 }
 }))
 console.log('verified',site,rows.length)
}finally{await b.close()}
