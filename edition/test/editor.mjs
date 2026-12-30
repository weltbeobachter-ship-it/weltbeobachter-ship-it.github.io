import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PW_MODULE||'playwright-core')
const browser=await chromium.launch()
try{
for(const [lang,width] of [['de',1440],['ar',390]]){
 const p=await browser.newPage({viewport:{width,height:900}})
 p.setDefaultTimeout(4500)
 let row,errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 await p.route('https://*.supabase.co/**',async route=>{
 const req=route.request(),headers={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
 if(req.method()==='OPTIONS')return route.fulfill({status:200,headers})
 const {op,p:v}=req.postDataJSON()||{}
 const json=req.url().includes('/auth/v1/token')?{access_token:'test.local.only',refresh_token:'mock',expires_in:3600,token_type:'bearer',user:{id:'local'}}:
 op==='index'?{owner:true,docs:row?.publish_at?[row]:[]}:op==='admin'?{docs:row?[row]:[],queue:[],metrics:[]}:op==='save'?(row={id:v.id,lang,kind:v.kind,revision:(v.revision||0)+1,data:v,publish_at:v.publish}):[]
 await route.fulfill({json,headers})
 })
 await p.goto('http://127.0.0.1:48172/'+lang+'/admin')
 await p.fill('[name=email]','test@example.invalid');await p.fill('[name=password]','localmock')
 await p.click('#login button');await p.click('[data-act="edit:base-'+lang+'-02"]')
 await p.waitForSelector('[name=kind] option[value=issue]:checked',{state:"attached"})
 assert.equal(await p.inputValue('[name=kind]'),'issue')
 await p.fill('[name=title]','Test issue')
 await p.click('[value=draft]');await p.click('dialog button')
 assert.equal(row.publish_at,null)
 await p.check('[name=checked]');await p.click('[value=publish]');await p.click('dialog button')
 assert.equal(row.revision,2)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+lang)
 await p.click('nav a:first-child');await p.waitForSelector('.cover')
 assert.equal(await p.locator('.cover h1').first().textContent(),'Test issue')
 assert.deepEqual(errors,[]);console.log('PASS mocked editor',lang,width)
 await p.close()
}
}finally{await browser.close()}
