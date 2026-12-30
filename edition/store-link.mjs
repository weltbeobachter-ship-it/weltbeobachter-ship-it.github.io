import {mkdirSync,writeFileSync as write,readFileSync as read} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const base='https://8bb81e52.beqva-public.pages.dev/'
const files=['index.html','styles.css','beqva-legal-v13.css',...['impressum','datenschutz','account-deletion'].flatMap(x=>['','.ar','.de','.en','.pl','.ru','.tr'].map(l=>x+l+'.html'))]
const headers=['Content-Security-Policy','Referrer-Policy','X-Content-Type-Options','X-Frame-Options','Permissions-Policy']
const html='      <p class="contact"><a href="https://magazin.beqva.de/de/">BEQVA MAGAZIN entdecken ↗</a></p>'
const dir='evidence/coming/'
mkdirSync(dir,{recursive:true})
const live=process.argv[2]||'https://beqva.de/'
assert(/^https:\/\/(beqva\.de|[a-z0-9-]+\.beqva-public\.pages\.dev)\/$/.test(live))
const verify=process.argv.includes('--verify')
let controls
for(let i=0;i<files.length;i+=4)await Promise.all(files.slice(i,i+4).map(async file=>{
 const path=file==='index.html'?'':file.replace(/\.html$/,'')
 const [original,current]=await Promise.all([base,live].map(x=>fetch(x+path,{redirect:'error'})))
 assert(original.ok&&current.ok,file)
 const policies=headers.map(x=>{const v=original.headers.get(x);assert(v&&v===current.headers.get(x),file+' '+x);return '  '+x+': '+v}).join('\n')
 controls??=policies;assert.equal(controls,policies)
 const raw=Buffer.from(await original.arrayBuffer()),active=Buffer.from(await current.arrayBuffer())
 const source=raw.toString()
 assert(!source.includes('cdn-cgi')&&!source.includes('<script')&&source.length>300,file)
 if(file.endsWith('html'))assert(source.includes('<title>')&&(!path||!source.includes('Ein neuer Blick')),file)
 const modified=file==='index.html'?Buffer.from(source.replace('      <p class="contact">',html+'\n      <p class="contact">')):raw
 if(file==='index.html')assert(modified.length>raw.length&&modified.toString().replace(html+'\n','')===source)
 assert((verify?modified:raw).equals(active),file+' live difference')
 if(!verify)write(dir+file,modified)
}))
if(!verify){write(dir+'_headers','/*\n'+controls+'\n');execFileSync('tar.exe',['-a','-cf','../../coming.zip',...files,'_headers'],{cwd:dir})}
console.log('PASS 24 files and 5 policies',verify?'after':'before')
