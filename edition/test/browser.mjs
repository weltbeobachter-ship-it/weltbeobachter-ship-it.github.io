import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {langs} from '../content.mjs'
const pw=await import(process.env.PW_MODULE||'playwright-core')
mkdirSync('evidence',{recursive:true})
const url='http://127.0.0.1:48172/'
for(const [engine,width] of [['chromium',1440],['webkit',390],['chromium',768]]){
 const b=await pw[engine].launch()
 try{
 for(const lang of langs){
 const p=await b.newPage({viewport:{width,height:width===390?844:980},colorScheme:width===390?'dark':'light',hasTouch:width!==1440})
 p.setDefaultTimeout(7500)
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 let click=s=>p.locator(s).first().click(),check=async s=>{await p.waitForSelector(s);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+': '+s)}
 await p.goto(url+lang+'/');await check('.cover');assert.equal(await p.locator('html').getAttribute('dir'),lang==='ar'?'rtl':'ltr')
 if(['de','ar'].includes(lang))await p.screenshot({path:'evidence/'+engine+width+lang+'.jpg'})
 await click('[data-act=theme]');assert.equal(await p.locator('html').getAttribute('data-mode'),width===390?'light':'dark')
 await click('.cover .pill');await check('.spread');await click('[data-act=next]');await check('.paper article')
 if(lang==='de')await p.screenshot({path:'evidence/book'+width+'.jpg',animations:'disabled'})
 await click('.paper a');await check('#community a')
 await click('.prod');await check('.profile');await check('#community a');assert.equal(await p.locator('#out').count(),0)
 await click('#community a');await check('#login')
 await click('nav a:nth-child(4)');await check('#list .prod')
 await click('[data-act=more]');assert.equal(await p.locator('#list .prod').count(),48)
 await p.locator('#q').fill('Prada');await check('#list .prod')
 await click('#list [data-act^="pair:"]');await check('#pairs .prod')
 await click('#search,[data-act=search]');await check('#result .card');await p.locator('#filter').selectOption({index:1});await check('#result .card')
 await click('nav a:nth-child(3)');await check('.cover');await click('.quiet');await check('.tiles')
 assert.deepEqual(errors,[]);console.log('PASS',engine,width,lang,await p.locator('#network').textContent());await p.close()
 }
 }finally{await b.close()}
}
