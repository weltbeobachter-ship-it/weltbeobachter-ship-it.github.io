import {langs} from '../content.mjs'
import assert from 'node:assert/strict'
const pw=await import(process.env.PW_MODULE)
for(const [engine,width] of [['webkit',390],['chromium',1366]]){
 const b=await pw[engine].launch()
 try{
 const p=await b.newPage({viewport:{width,height:844}})
 p.setDefaultTimeout(5000)
 p.on('pageerror',console.error)
 for(const lang of langs){
 await p.goto((process.env.SITE||'http://127.0.0.1:48172')+'/'+lang+'/products')
 await p.locator('a[href$="/labels"]').click()
 await p.waitForSelector('.codes article')
 const cards=p.locator('.codes article')
 assert.equal(await cards.count(),24)
 await p.locator('#gtins button').click()
 assert.equal(await cards.count(),48)
 await p.locator('#gtins select').selectOption({label:'NIVEA'})
 assert(await cards.count())
 await p.locator('#gtins select').selectOption({index:0})
 await p.locator('#gtins input').fill('3616303440558')
 assert.equal(await cards.count(),1)
 assert.equal(await cards.locator('a').getAttribute('href'),'https://world.openbeautyfacts.org/product/3616303440558')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 for(const size of ['30ml','150ml','250ml','400ml']){
 await p.locator('.tin a').getByText(size,{exact:true}).or(p.getByRole('link',{name:size,exact:true})).first().click()
 assert.equal(await cards.count(),1)
 assert((await cards.first().textContent()).includes(size+' · GTIN'))
 }
 await p.reload();await p.waitForSelector('.codes article')
 console.log(lang,width,'OK')
 }
 }finally{await b.close()}
}
