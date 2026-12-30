import {execFileSync} from 'node:child_process'
import {mkdtempSync,mkdirSync,copyFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {produce} from '../production-session.mjs'
const cwd=mkdtempSync('evidence/queue-test-')
for(const dir of ['dist','evidence'])mkdirSync(cwd+'/'+dir)
for(const f of ['dist/feed.json','campaigns.json','evidence/catalog-check.json'])copyFileSync(f,cwd+'/'+f)
const q=(...args)=>JSON.parse(execFileSync(process.execPath,['--no-warnings',resolve('worker.mjs'),...args],{cwd}))
const [a]=q('next','1'),[b]=q('next','1')
assert(!a.products.some(id=>b.products.includes(id)))
const db=new DatabaseSync(cwd+'/evidence/production.sqlite')
db.prepare('update jobs set until=0 where ticket=?').run(a.ticket)
assert.deepEqual(q('next','1')[0].products,a.products)
q('pause',new Date(Date.now()+60000).toISOString())
assert.deepEqual(q('next','1'),[])
db.exec('update pause set resume=0')
assert.equal(q('next','1').length,1)
db.close()
let n=0,saved=0
await produce({parallel:2,queue:async cmd=>{if(cmd==='next')return n<8?[{ticket:++n}]:[];if(cmd==='sheet')saved++},
 prepare:async j=>j,generate:async()=>({output_hint:'saved as mock by default'}),display:async()=>{},inspect:async()=>['reject'],afterReview:async()=>{}})
assert.equal(saved,8)
console.log('PASS distinct reservations, process restart, expired lease, pause, resume, simulated two-lane loop')
