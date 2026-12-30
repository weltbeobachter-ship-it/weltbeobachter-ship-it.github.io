import {route} from '../directory.mjs'
import {readFileSync as read,existsSync} from 'node:fs'
import {langs,stories,ui,sections,art} from '../content.mjs'
import assert from 'node:assert/strict'
const feed=JSON.parse(read('dist/feed.json'))
const ids=new Set(feed.products.map(p=>p.id))
assert.equal(ids.size,feed.products.length)
assert.equal(feed.linksEnabled,false)
for(const name of art)assert(existsSync('dist/art/'+name+'-editorial.webp'))
for(const [i,l] of langs.entries()){
 assert.equal(ui[i].length,ui[0].length)
 assert.equal(sections[i].length,11)
 for(const [j,[cat,image,refs,title,...body]] of stories.entries()){
 assert(sections[i][cat]&&art[image]&&title.split('|')[i]&&body[i])
 assert(existsSync('dist/'+l+'/article/story-'+j+'/index.html'))
 for(const id of refs)assert(ids.has(id),id)
 }
 for(const id of ids){
 const html=read('dist/'+l+'/product/'+route(id)+'/index.html','utf8')
 assert(html.includes('lang="'+l+'" dir="'+(l==='ar'?'rtl':'ltr')+'"'))
 }
}
console.log('PASS',langs.length*ids.size,'product pages,',langs.length*stories.length,'article pages and linked IDs')
