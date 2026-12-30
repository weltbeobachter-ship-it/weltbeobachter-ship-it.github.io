import {langs} from '../content.mjs'
import assert from 'node:assert/strict'
const pw=await import(process.env.PW_MODULE)
for(const [engine,width] of [['webkit',390],['chromium',1366]]){
 const b=await pw[engine].launch()
 try{
 const p=await b.newPage({viewport:{width,height:844}})
 p.setDefaultTimeout(5000)
 for(const lang of langs){
 await p.goto((process.env.SITE||'http://127.0.0.1:48172')+'/'+lang+'/')
 await p.waitForSelector('.scene')
 assert(await p.locator('.scene img').evaluate(async img=>{await img.decode();return img.naturalWidth===1536&&document.documentElement.scrollWidth<=innerWidth}))
 for(const [i,name] of ['Libre','My Way','Born in Roma'].entries()){
 await p.locator('.scene a').nth(i).click()
 await p.waitForSelector('.profile .azure')
 assert((await p.locator('.profile h3').textContent()).includes(name))
 await p.goBack()
 }
 console.log(width,lang,'OK')
 }
 }finally{await b.close()}
}
