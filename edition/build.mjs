import {generate} from './seo.mjs'
import {build} from 'esbuild'
import {readFileSync as read,cpSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {langs,stories,editions,ui} from './content.mjs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const reader=process.env.MAGAZIN_READER==='1'
const store=process.env.BEQVA_SOURCE
const config=JSON.parse(read(join(store,'native/staging-public.json')))
assert(config.url==='https://hilndztqwzfrjzvwyech.supabase.co'&&/^sb_publishable_[\w-]+$/.test(config.publishableKey))
const data=JSON.parse(read(join(store,'src/data/previewPhotoCatalog.json')))
const byId=new Map(data.map(p=>[p.id,p]))
const allowed=JSON.parse(read('../magazin/data/catalog.json'))
const products=allowed.products.map(({id,name,brand,category})=>{
 const q=byId.get(id)
 assert(q&&q.title===name&&q.brand===brand&&q.category===category&&/^[a-z0-9-]{1,160}$/.test(id),id)
 return {id,name:q.title,brand:q.brand,category:q.category}
})
import {extra} from './editorial.mjs'
for(const {id,name,brand,category,code,sha256,notes} of extra){
 assert(/^(?:\d{8}|\d{13})$/.test(code)&&[...code].reverse().reduce((s,c,i)=>s+c*(i%2?3:1),0)%10===0&&id==='obf-'+code.padStart(14,'0')&&!byId.has(id)&&notes.length===langs.length)
 const art=JSON.parse(read('campaigns.json'))[id]
 assert(art?.review==='original-editorial-only'&&/^[a-f0-9]{64}$/.test(sha256))
 const file='site/'+art.path
 assert.equal((await import('node:crypto')).createHash('sha256').update(read(file)).digest('hex'),art.digest)
 byId.set(id,{title:name,brand,category,source_page:'https://world.openbeautyfacts.org/product/'+code,assets:[{reference:file,sha256:art.digest}]})
 products.push({id,name,brand,category})
}
assert.equal(new Set(products.map(p=>p.id)).size,products.length)
for(const s of stories)for(const id of s[2])assert(products.some(p=>p.id===id))
assert(!existsSync('dist')||read('dist/.magazin','utf8')==='magazin')
cpSync('site','dist',{recursive:true})
const write=(p,v)=>writeFileSync('dist/'+p,v)
write('.magazin','magazin')
write('feed.json',JSON.stringify({schema:1,mode:'preview',linksEnabled:false,products}))
const artwork={},seenArt=new Set()
for(const [id,row] of Object.entries(JSON.parse(read('campaigns.json')))){
 const p=byId.get(id)
 assert(p&&p.title===row.name&&p.brand===row.brand&&row.review==='original-editorial-only')
 assert(/^art\/products\/[0-9a-f]{20}\.webp$/.test(row.path)&&!seenArt.has(row.digest))
 assert.equal((await import('node:crypto')).createHash('sha256').update(read('site/'+row.path)).digest('hex'),row.digest)
 seenArt.add(row.digest);artwork[id]=row.path
}
// Group later portraits to keep the reader within the dashboard file limit.
const packs={},paths=Object.values(artwork).slice(230)
for(let i=0;i<paths.length;i+=6){
 const group=paths.slice(i,i+6)
 const body=JSON.stringify(Object.fromEntries(group.map(path=>[path,read('site/'+path).toString('base64')])))
 const file='art/pack-'+(await import('node:crypto')).createHash('sha256').update(body).digest('hex').slice(0,20)+'.json'
 write(file,body)
 for(const path of group)packs[path]=file
}
write('.packs',JSON.stringify(packs))
await build({entryPoints:['app.js'],bundle:true,format:'esm',minify:true,target:'es2022',outfile:'dist/app.js',define:{PACKS:JSON.stringify(packs),ARTWORK:JSON.stringify(artwork),PUBLIC_READER:JSON.stringify(reader),CONFIG:JSON.stringify(reader?{}:{url:config.url,publishableKey:config.publishableKey})}})
const version=(await import('node:crypto')).createHash('sha256').update(read('dist/app.js')).update(read('dist/style.css')).update(read('dist/labels.json')).digest('hex').slice(0,12)
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function html(l,title,body){return `<!DOCTYPE html><html lang="${l}" dir="${l==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(title)} · BEQVA MAGAZIN"><title>${esc(title)} · BEQVA MAGAZIN</title><link rel="stylesheet" href="/style.css?v=${version}"><script defer src="/feed.js"></script><script type="module" src="/app.js?v=${version}"></script></head><body><header id="top"></header><div role="status" id="network"></div><main id="main" tabindex="-1">${body}</main><footer></footer><dialog id="notice"></dialog></body></html>`}
write('index.html',html('de','BEQVA','<a href="/de/">BEQVA MAGAZIN</a>').replace('</head>','<meta name="robots" content="noindex,follow"></head>'))
generate(products,byId,store,html,reader)
if(reader)assert(!read('dist/app.js','utf8').includes(config.publishableKey))

