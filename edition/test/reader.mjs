import {langs} from '../content.mjs'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PW_MODULE||'playwright-core')
const browser=await chromium.launch()
try{
 const page=await browser.newPage()
 const external=[]
 page.on('request',req=>{if(!req.url().startsWith('http://127.0.0.1:48172/'))external.push(req.url())})
 await page.route('**/ar/book/02',route=>route.fulfill({path:'dist/index.html',contentType:'text/html'}))
 await page.goto('http://127.0.0.1:48172/ar/book/02')
 await page.waitForSelector('.spread',{timeout:3500})
 assert.equal(await page.locator('html').getAttribute('dir'),'rtl')
 for(const lang of langs){
 await page.goto('http://127.0.0.1:48172/'+lang+'/')
 await page.click('.cover .pill',{timeout:3000});await page.click('[data-act=next]')
 await page.click('.paper a');await page.locator('.prod').first().click()
 await page.waitForSelector('.profile')
 assert.equal(await page.locator('form,#community,#out,nav a[href$="account"]').count(),0)
 }
 assert.deepEqual(external,[]);console.log('PASS isolated public reader all languages')
}finally{await browser.close()}
