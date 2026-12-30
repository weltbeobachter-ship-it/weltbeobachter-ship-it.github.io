import {PGlite} from '@electric-sql/pglite'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('private database contracts',async t=>{
 const db=new PGlite()
 const uid=i=>'00000000-0000-0000-0000-00000000000'+i
 await db.exec(`create role anon;create role authenticated;create schema auth;create schema beqva_launch;
 create function auth.uid() returns uuid language sql as $$select nullif(current_setting('app.u',true),'')::uuid$$;
 create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('app.a',true))$$;
 create table auth.users(id uuid primary key,email_confirmed_at timestamp,deleted_at timestamp);
 create table beqva_launch.named_operators(user_id uuid,roles text[],disabled boolean);
 create table public.orders(id uuid,user_id uuid,is_mock bool,payment_status text,order_status text,payment_provider text,payment_intent_id text);
 create table public.order_items(order_id uuid,product_id text);
 insert into auth.users values('${uid(1)}',now(),null),('${uid(2)}',now(),null);
 insert into beqva_launch.named_operators values('${uid(2)}','{owner}',false);`)
 await db.exec(readFileSync('schema.sql','utf8'))
 await db.exec(readFileSync('operations.sql','utf8'))
 await db.exec("insert into beqva_magazin.refs values ('abc');set role anon")
 const rpc=async(op,p={})=>(await db.query('select public.beqva_magazin_api($1,$2) r',[op,JSON.stringify(p)])).rows[0].r
 const review={target:'abc',stars:4,body:'My honest review'}
 const login=(i,a=1)=>db.exec(`set role authenticated; set app.u='${uid(i)}';set app.a='aal${a}'`)
 await t.test('anonymous denied',async()=>{await assert.rejects(rpc('post',review),/login/);assert.deepEqual((await rpc('index')).docs,[])})
 await login(1)
 await t.test('no direct access or privilege escalation',async()=>{await assert.rejects(db.exec('select * from beqva_magazin.posts'),/permission/);await assert.rejects(rpc('admin'),/forbidden/)})
 await t.test('reject invalid rating / spam',async()=>{await assert.rejects(rpc('post',{...review,stars:6}));await assert.rejects(rpc('post',{...review,body:'https://spam'}))})
 await t.test('reject fake provenance, invalid attributes and unauthorised intake',async()=>{
 await assert.rejects(rpc('import',{batch:[]}),/forbidden/)
 await assert.rejects(rpc('post',{...review,photo:'/9j/AAAA'}),/consent/)
 await assert.rejects(rpc('post',{...review,scent:[1,2,3,4]}),/scent/)
 await db.exec('reset role;update beqva_magazin.refs set fragrance=true;set role authenticated')
 await assert.rejects(rpc('post',{...review,scent:[6,2,3,4]}))
 })
 await rpc('post',{...review,scent:[1,2,3,4]})
 const id=(await rpc('mine'))[0].id
 await t.test('pending hidden, duplicate denied',async()=>{assert.equal((await rpc('posts',review)).length,0);await assert.rejects(rpc('post',review));await db.exec("reset role;update beqva_magazin.posts set created=now()-interval '2 days';set role authenticated");await assert.rejects(rpc('post',review),/duplicate/)})
 await login(2)
 await assert.rejects(rpc('admin'),/forbidden/)
 await login(2,2)
 await t.test('owner MFA, publish, no fake badge, unique votes',async()=>{assert.equal((await rpc('admin')).queue.length,1);await rpc('moderate',{id,state:'visible'});await rpc('helpful',{id});await rpc('helpful',{id});await rpc('report',{id});let [s]=await rpc('posts',review);assert.equal(s.verified,false);assert.equal(s.votes,1);assert.equal((await rpc('admin')).queue[0].reports,1)})
 await t.test('scheduling, revision conflict, metrics',async()=>{const doc={id:'a',title:'Test',art:'gift',lang:'de',kind:'issue',products:['abc'],checked:'yes',publish:'2099-01-01'};await rpc('save',doc);assert.equal((await rpc('index')).docs.length,0);await assert.rejects(rpc('save',doc));await rpc('save',{...doc,revision:1,publish:'2020-01-01'});assert.equal((await rpc('index')).docs.length,1);await rpc('metric',{target:'a',kind:'read'});assert.equal((await rpc('admin')).metrics.length,1)})
 await t.test('edits never leak drafts or remove previous publication',async()=>{
 const row=(await rpc('admin')).docs[0]
 await rpc('save',{...row.data,title:'Secret draft',revision:2,publish:null})
 const index=await rpc('index')
 assert.equal(index.docs[0].data.title,'Test');assert(!JSON.stringify(index).includes('Secret draft'))
 await rpc('save',{...row.data,title:'Scheduled',revision:3,publish:'2099-01-01'})
 assert.equal((await rpc('index')).docs[0].data.title,'Test')
 })
 await t.test('owner bulk moderation and affiliate draft isolation',async()=>{
 const x={kind:'product',code:'item',name:'Sample',brand:'XX',gtin:'4006381333931',rights:'mock',source:'https://example.invalid/a'}
 await assert.rejects(rpc('import',{batch:[{...x,gtin:'4006381333932'}]}))
 await rpc('import',{batch:[x,{kind:'partner',code:'partner',host:'example.invalid'}]})
 await assert.rejects(rpc('import',{batch:[{...x,code:'item-b',name:'Other'}]}))
 const offer={kind:'offer',code:'offer',partner:'partner',eurCents:100,product:'abc',url:'https://example.invalid/a',approved:true}
 await assert.rejects(rpc('import',{batch:[{...offer,url:'https://example.invalid@other.invalid/path'}]}))
 await rpc('import',{batch:[offer]})
 assert.equal((await rpc('admin')).intake.length,3);assert.equal((await rpc('index')).intake,undefined)
 assert.deepEqual((await rpc('posts',review))[0].scent,[1,2,3,4])
 })
 await rpc('delete',{id});assert.equal((await rpc('posts',review)).length,0);await db.close()
})
