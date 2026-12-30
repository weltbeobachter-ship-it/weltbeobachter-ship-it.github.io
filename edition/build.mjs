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
assert.equal(new Set(products.map(p=>p.id)).size,products.length)
for(const s of stories)for(const id of s[2])assert(products.some(p=>p.id===id))
assert(!existsSync('dist')||read('dist/.magazin','utf8')==='magazin')
cpSync('site','dist',{recursive:true})
const write=(p,v)=>writeFileSync('dist/'+p,v)
write('.magazin','magazin')
write('feed.json',JSON.stringify({schema:1,mode:'preview',linksEnabled:false,products}))
await build({entryPoints:['app.js'],bundle:true,format:'esm',minify:true,target:'es2022',outfile:'dist/app.js',define:{PUBLIC_READER:JSON.stringify(reader),CONFIG:JSON.stringify(reader?{}:{url:config.url,publishableKey:config.publishableKey})}})
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function html(l,title,body){return `<!DOCTYPE html><html lang="${l}" dir="${l==='ar'?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(title)} · BEQVA MAGAZIN"><title>${esc(title)} · BEQVA MAGAZIN</title><link rel="stylesheet" href="/style.css"><script defer src="/feed.js"></script><script type="module" src="/app.js"></script></head><body><header id="top"></header><div role="status" id="network"></div><main id="main" tabindex="-1">${body}</main><footer></footer><dialog id="notice"></dialog></body></html>`}
for(const [i,l] of langs.entries()){
 const save=(path,title,body)=>{const dir=l+'/'+path;mkdirSync('dist/'+dir,{recursive:true});write(dir+'/index.html',html(l,title,body))}
 save('',editions[i][0],'<h1>BEQVA MAGAZIN</h1>'+stories.map(([,,,titles],j)=>'<p><a href="/'+l+'/article/story-'+j+'">'+esc(titles.split('|')[i])+'</a></p>').join(''))
 stories.forEach(([,,,titles,...copy],j)=>{const title=titles.split('|')[i];save('article/story-'+j,title,'<article><h1>'+esc(title)+'</h1><p>'+esc(copy[i])+'</p></article>')})
 for(const p of products)save('product/'+p.id,p.brand+' · '+p.name,'<article><h1 dir="auto">'+esc(p.brand+' · '+p.name)+'</h1><p>'+ui[i][40]+'</p></article>')
}
write('index.html',html('de','BEQVA','<a href="/de/">BEQVA MAGAZIN</a>'))
write('_redirects','/ /de/ 302\n'+langs.map(l=>'/'+l+'/* /'+l+'/index.html 200').join('\n')+'\n')
if(reader){
 write('_headers',read('site/_headers','utf8').replace(config.url,''))
 assert(!read('dist/app.js','utf8').includes(config.publishableKey))
}
console.log('Verified references:',products.length,'languages:',langs.length)
