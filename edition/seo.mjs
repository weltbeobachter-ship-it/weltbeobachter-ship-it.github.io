import {langs,stories,editions,ui} from './content.mjs'
import {aliases,beauty,key,route,notes,words} from './directory.mjs'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync as write,existsSync,readFileSync as read} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
const host='https://magazin.beqva.de'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
export function generate(products,byId,store,html,reader){
 const pages=[],redirects=['/ /de/ 302'],brands=[...new Set(products.filter(beauty).map(p=>p.brand))].sort()
 const audit=[]
 for(const p of products){
 const q=byId.get(p.id),variant=new URL(q.source_page).searchParams.get('variant')
 assert(new URL(q.source_page).protocol==='https:')
 const files=q.assets.map(a=>{
 const file=p.id.startsWith('obf-')?a.reference:join(store,'public',a.path)
 return {variant:!variant||a.path.includes(variant),hash:existsSync(file)&&createHash('sha256').update(read(file)).digest('hex')===a.sha256}
 })
 audit.push({id:p.id,slug:route(p.id),beauty:beauty(p),category:p.category,assets:files,source:q.source_page,verifiedText:!!notes[p.id],imageApproved:false})
 }
 mkdirSync('evidence',{recursive:true})
 write('evidence/catalog-check.json',JSON.stringify(audit,null,2))
 const assets=audit.flatMap(a=>a.assets)
 console.log({brands:brands.length,beauty:products.filter(beauty).length,assets:assets.length,hashMatch:assets.filter(a=>a.hash).length,variantMatch:assets.filter(a=>a.variant).length})
 for(const rows of [brands.map(key),audit.map(a=>a.slug),audit.map(a=>a.source),products.map(p=>p.brand+'|'+p.name)])assert.equal(new Set(rows).size,rows.length)
 for(const [i,l] of langs.entries()){
 const url=path=>host+'/'+l+'/'+path+(path?'/':'')
 const a=(path,text)=>'<a href="'+url(path)+'">'+esc(text)+'</a>'
 function save(path,title,body,type,extra={},index=true){
 const dir='dist/'+l+'/'+path;mkdirSync(dir,{recursive:true})
 const meta={'@context':'https://schema.org','@type':type,name:title,url:url(path),...extra}
 let tags='<link rel="canonical" href="'+url(path)+'">'+langs.map(x=>'<link rel="alternate" hreflang="'+x+'" href="'+host+'/'+x+'/'+path+(path?'/':'')+'">').join('')+'<link rel="alternate" hreflang="x-default" href="'+host+'/de/'+path+(path?'/':'')+'">'
 if(index&&reader)pages.push(url(path));else tags+='<meta name="robots" content="noindex,follow">'
 tags+='<script type="application/ld+json">'+JSON.stringify(meta).replaceAll('<','\\u003c')+'</script>'
 write(dir+'/index.html',html(l,title,'<h1>'+esc(title)+'</h1>'+body).replace('</head>',tags+'</head>'))
 }
 const links=stories.map(([,,,titles],j)=>'<p>'+a('article/story-'+j,titles.split('|')[i])+'</p>')
 save('',editions[i][0],links.join('')+a('brands',words[i][0]),'WebPage')
 save('archive',ui[i][2],editions[i].map((x,j)=>a('issue/0'+(3-j),x)).join(' · '),'CollectionPage')
 for(const [j,x] of editions[i].entries())save('issue/0'+(3-j),x,(j===0?links.slice(7):j===1?links.slice(0,3):links.slice(3,7)).join(''),'CollectionPage')
 stories.forEach(([,,,titles,...copy],j)=>{const title=titles.split('|')[i];save('article/story-'+j,title,'<p>'+esc(copy[i])+'</p>','Article',{headline:title,inLanguage:l,articleBody:copy[i],author:{'@type':'Organization',name:'BEQVA MAGAZIN'}})})
 save('brands',words[i][0],brands.map(b=>a('brand/'+key(b),b)).join(' · '),'CollectionPage')
 for(const b of brands){
 const list=products.filter(p=>p.brand===b)
 save('brand/'+key(b),b,list.map(p=>'<p>'+a('product/'+route(p.id),p.name)+'</p>').join(''),'Brand',{},list.length>=3)
 }
 for(const p of products){
 const n=notes[p.id],title=p.brand+' · '+p.name
 save('product/'+route(p.id),title,(n?'<p>'+esc(n[i+1])+'</p><a href="'+n[0]+'">'+esc(ui[i][43])+'</a>':'')+(beauty(p)?a('brand/'+key(p.brand),p.brand):''),'Product',{brand:{'@type':'Brand',name:p.brand},...(n?{description:n[i+1]}:{})},!!n)
 }
 for(const [old,id] of Object.entries(aliases))redirects.push('/'+l+'/product/'+old+' /'+l+'/product/'+id+'/ 301')
 }
 write('dist/_redirects',redirects.join('\n')+'\n')
 write('dist/robots.txt',reader?'User-agent: *\nAllow: /\nSitemap: '+host+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n')
 write('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.map(x=>'<url><loc>'+x+'</loc></url>').join('')+'</urlset>')
 console.log('Sitemap',pages.length)
 const headers=read('site/_headers','utf8').replace(/^\uFEFF/,'')
 if(reader)write('dist/_headers',headers.replace(configUrl(),'').replace(/  X-Robots-Tag: noindex, nofollow\r?\n/,'')+'\n'+langs.flatMap(l=>['admin','account','favourites','book/*','labels','labels/'].map(k=>'/'+l+'/'+k+'\n  X-Robots-Tag: noindex')).join('\n')+'\n')
}
function configUrl(){return /https:\/\/[a-z]+\.supabase\.co/}
