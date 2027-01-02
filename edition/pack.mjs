import {execFileSync} from 'node:child_process'
import {readFileSync as read,writeFileSync as write, mkdirSync} from 'node:fs'
import {langs} from './content.mjs'
import {aliases,notes} from './directory.mjs'
import assert from 'node:assert/strict'
const admin=process.argv.includes('--studio')
const files=['index.html','app.js','feed.js','style.css','feed.json','labels.json','_headers','_redirects','robots.txt','sitemap.xml']
const packs=JSON.parse(read('dist/.packs'))
files.push(...new Set(Object.values(packs)),...Object.values(JSON.parse(read('campaigns.json'))).map(r=>r.path).filter(p=>!packs[p]),...(await import('node:fs')).readdirSync('site/art').filter(p=>p!=='products').map(p=>'art/'+p))
const xml=read('dist/sitemap.xml','utf8')
assert.equal(xml.includes('<loc>'),!admin)
assert.equal(read('dist/app.js','utf8').includes('sb_publishable_'),admin)
for(const l of langs){
 files.push(l+'/index.html')
 if(!admin){
 // Non-indexed small brands use the same noindex SPA fallback as product routes.
 assert(read('dist/index.html','utf8').includes('noindex,follow'))
 files.push(...['brands','article','archive','issue'].map(x=>l+'/'+x))
 for(const [,path] of xml.matchAll(/<loc>https:\/\/magazin\.beqva\.de\/([a-z]+\/brand\/[^/<]+)/g)){
   if(path.startsWith(l+'/'))files.push(path)
 }
 for(const id of [...Object.values(aliases),...Object.keys(notes).filter(x=>!Object.hasOwn(aliases,x))])files.push(l+'/product/'+id)
 }
}
const archive=admin?'../studio.zip':'../edition.zip'
execFileSync('tar.exe',['-a','-cf',archive,'--null','-T','-'],{cwd:'dist',input:files.join('\0')+'\0'})
const entries=execFileSync('tar.exe',['-tf',archive],{cwd:'dist',encoding:'utf8'}).split(/\r?\n/).filter(x=>x&&!x.endsWith('/'))
assert(entries.length<(process.argv.includes('--pages-cli')&&!admin?20000:1000))
for(const [,p] of xml.matchAll(/<loc>https:\/\/magazin.beqva.de\/([^<]*)<\/loc>/g))assert(entries.includes(p.replace(/\/?$/,'/')+'index.html'))
console.log(entries.length,archive)
