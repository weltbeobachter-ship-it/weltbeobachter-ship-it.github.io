import {DatabaseSync} from 'node:sqlite'
import {readFileSync as read,mkdirSync,existsSync} from 'node:fs'
import {randomUUID,createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {beauty} from './directory.mjs'
const json=f=>JSON.parse(read(f)), products=json('dist/feed.json').products
const audit=new Map(json('evidence/catalog-check.json').map(a=>[a.id,a.assets[0]]))
const manifest=json('campaigns.json'), goal=10000
mkdirSync('evidence',{recursive:true})
const db=new DatabaseSync('evidence/production.sqlite')
db.exec(`PRAGMA busy_timeout=10000;
CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, state TEXT, tries INTEGER DEFAULT 0, ticket TEXT, slot INTEGER, until INTEGER DEFAULT 0, reason TEXT, digest TEXT);
CREATE TABLE IF NOT EXISTS sheets(ticket TEXT PRIMARY KEY,file TEXT,sha TEXT UNIQUE);
BEGIN IMMEDIATE`)
const run=(s,...a)=>db.prepare(s).run(...a), all=(s,...a)=>db.prepare(s).all(...a)
const sha=f=>createHash('sha256').update(read(f)).digest('hex')
const ids=new Map(products.map((p,i)=>[p.id,i]))
assert.equal(ids.size,products.length)
const now=Date.now(), [cmd='status',arg,ticket]=process.argv.slice(2)
db.exec("CREATE TABLE IF NOT EXISTS pause(resume INTEGER)")
const priority=products.slice(447).concat(products.slice(0,447))
for(const p of priority.filter(beauty)){
 const a=audit.get(p.id), row=manifest[p.id]
 run('INSERT OR IGNORE INTO jobs(id,state) VALUES(?,?)',p.id,a?.variant&&a.hash?'ready':'hold')
 if(row)run("UPDATE jobs SET state='linked',digest=? WHERE id=? AND (digest IS NOT ? OR state NOT IN ('linked','live'))",row.digest,p.id,row.digest)
}
run("UPDATE jobs SET state='ready',reason='expired lease' WHERE state='working' AND until<=?",now)
const group=t=>all('SELECT * FROM jobs WHERE ticket=? ORDER BY slot',t)
let out=[]
if(cmd==='next'){
 const n=Number(arg||1);assert(Number.isSafeInteger(n)&&n>0)
 const room=goal-all("SELECT count(*) n FROM jobs WHERE state IN ('linked','live','working','review')")[0].n
 const q=all("SELECT * FROM jobs WHERE state='ready' AND until<=? AND NOT EXISTS(SELECT 1 FROM pause WHERE resume>?) ORDER BY CASE WHEN tries=1 THEN 0 WHEN tries=0 THEN 1 ELSE 2 END, tries,rowid",now,now).filter(j=>ids.has(j.id)&&audit.get(j.id)?.variant&&audit.get(j.id)?.hash).slice(0,Math.max(0,Math.min(room,n*4)))
 for(let i=0;i<q.length;i+=4){
  const key=randomUUID(), jobs=q.slice(i,i+4)
  jobs.forEach((j,k)=>run("UPDATE jobs SET state='working',ticket=?,slot=?,until=?,tries=tries+1 WHERE id=?",key,k,now+1800000,j.id))
  out.push({ticket:key,indices:jobs.map(j=>ids.get(j.id)),products:jobs.map(j=>j.id),corrections:jobs.map(j=>j.reason)})
 }
}else if(cmd==='pause'){
 const until=Date.parse(arg);assert(until>now)
 run('INSERT INTO pause VALUES (?)',until)
}else if(cmd==='sheet'||cmd==='fail'||cmd==='review'){
 const jobs=group(ticket);assert(jobs.length&&jobs.every(j=>j.state===(cmd==='review'?'review':'working')))
 if(cmd==='sheet'){
  assert(existsSync(arg));run('INSERT INTO sheets VALUES(?,?,?)',ticket,arg,sha(arg))
  run("UPDATE jobs SET state='review' WHERE ticket=?",ticket)
 }else if(cmd==='fail'){
  run("UPDATE jobs SET state='ready',until=?,reason=? WHERE ticket=?",now+60000,arg,ticket)
 }else{
  const {file,sha:hash}=all('SELECT * FROM sheets WHERE ticket=?',ticket)[0]
  assert.equal(sha(file),hash)
  const decision=JSON.parse(read(0,'utf8').replace(/^\uFEFF/,''))
  assert.equal(decision.length,jobs.length)
  const panels=[null,null,null,null]
  jobs.forEach((j,i)=>{
   assert(typeof decision[i]==='string'&&decision[i].trim())
   if(decision[i]==='original-editorial-only'){assert(ids.has(j.id));panels[j.slot]=ids.get(j.id)}
   else run("UPDATE jobs SET state='ready',reason=?,until=? WHERE id=?",decision[i],now+Math.min(3600000,30000*j.tries),j.id)
  })
  if(panels.some(i=>i!==null)){
   const r=spawnSync(process.execPath,['panels.mjs'],{input:JSON.stringify([{file,ids:panels,review:'original-editorial-only'}]),encoding:'utf8'})
   assert.equal(r.status,0,r.stderr)
   const updated=json('campaigns.json')
   for(const i of panels)if(i!==null){
    const id=products[i].id;assert.equal(updated[id].source,hash)
    run("UPDATE jobs SET state='linked',digest=? WHERE id=?",updated[id].digest,id)
   }
  }
 }
}else if(cmd==='pending')out=all("SELECT j.ticket,slot,id,file FROM jobs j JOIN sheets s ON s.ticket=j.ticket WHERE state='review' ORDER BY j.ticket,slot")
else if(cmd==='status')out=all('SELECT state,count(*) total FROM jobs GROUP BY state')
else if(cmd==='live'){
 const r=spawnSync(process.execPath,['test/campaigns.mjs'],{env:{...process.env,SITE:'https://magazin.beqva.de'},encoding:'utf8'})
 assert.equal(r.status,0,r.stderr)
 assert.deepEqual(json('campaigns.json'),manifest)
 for(const [id,row] of Object.entries(manifest))run("UPDATE jobs SET state='live' WHERE id=? AND digest=?",id,row.digest)
 out=r.stdout
}else throw Error('unknown action')
db.exec('COMMIT');db.close();console.log(JSON.stringify(out))
