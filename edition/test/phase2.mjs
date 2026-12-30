import {langs} from '../content.mjs'
import {aliases} from '../directory.mjs'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
const {webkit,chromium}=await import(process.env.PW_MODULE||'playwright-core')
for(const [engine,width] of [[webkit,375],[chromium,1370]]){
const b=await engine.launch()
try{for(const l of langs){
 const p=await b.newPage({viewport:{width,height:865},colorScheme:width===375?'dark':'light'})
 p.setDefaultTimeout(4000)
 const base='http://127.0.0.1:48172/'+l+'/'
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 for(const [old,id] of Object.entries(aliases)){
 await p.goto(base+'product/'+old)
 await p.waitForURL(base+'product/'+id)
 if(old!=='slim-card-holder')await p.waitForSelector('.profile')
 }
 await p.goto(base+'brands')
 await p.waitForSelector('.directory')
 assert.equal(await p.locator('.directory a').count(),69)
 await p.click('a[href$="/brand/cosrx"]')
 await p.locator('.prod').first().click()
 await p.locator('[data-act^="heart:"]').first().click()
 await p.click('nav [href$="/favourites"]')
 await p.waitForSelector('.prod')
 await p.click('nav [href$="/products"]')
 await p.selectOption('#brand','Prada')
 await p.waitForSelector('#list .prod')
 await p.locator('[data-act^="pair:"]').first().click()
 await p.waitForSelector('#pairs .prod')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.deepEqual(errors,[])
 console.log('PASS',width,l)
 await p.close()
}}finally{await b.close()}
}
const urls=[...read('dist/sitemap.xml','utf8').matchAll(/<loc>https:\/\/magazin.beqva.de\/([^<]*)<\/loc>/g)].map(x=>x[1])
assert(urls.length>300&&new Set(urls).size===urls.length)
for(const path of urls){
 const h=read('dist/'+path+'/index.html','utf8')
 assert(!h.includes('noindex')&&h.includes('canonical')&&h.includes('hreflang="ar"'))
 JSON.parse(h.match(/application\/ld\+json">([^<]+)</)[1])
}
console.log('PASS sitemap',urls.length)
