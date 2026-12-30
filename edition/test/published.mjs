import assert from 'node:assert/strict'
import {langs} from '../content.mjs'
const {chromium}=await import(process.env.PW_MODULE||'playwright-core')
const browser=await chromium.launch()
try{
 const p=await browser.newPage({viewport:{width:390,height:845}})
 p.setDefaultTimeout(7500)
 for(const l of langs){
 await p.goto('https://magazin.beqva.de/'+l+'/product/laptop-sleeve')
 await p.waitForSelector('.profile')
 assert.match(p.url(),/cosrx-advanced-snail/)
 assert.equal(await p.locator('#editor,#login,#out,[rel~=sponsored]').count(),0)
 assert.equal(await p.locator('[rel=canonical]').getAttribute('href'),p.url())
 console.log('PASS',l)
 }
 await p.goto('https://beqva-magazin-studio.pages.dev/ar/admin')
 await p.waitForSelector('#login')
 assert.equal(await p.locator('#editor').count(),0)
 console.log('PASS studio anonymous gate')
}finally{await browser.close()}
