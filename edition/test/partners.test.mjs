import test from 'node:test'
import assert from 'node:assert/strict'
import {compareOffers,reconcile} from '../partners.mjs'
const o={code:'a',partner:'example',url:'https://example.invalid/test',product:'abc',eurCents:500}
const a={...o,offer:'a',host:'example.invalid',checked:'2025-01-01',expires:'2025-02-01'}
const filter=(rows,approvals,time='2025-01-01')=>compareOffers('abc',rows,approvals,Date.parse(time))
test('offers fail closed on missing consent, stale prices and changed URLs',()=>{
 assert.equal(filter([o],[]).length,0)
 assert.equal(filter([o],[a]).length,1)
 assert.equal(filter([o],[a],'2025-01-02').length,0)
 assert.equal(filter([{...o,eurCents:600},{...o,url:'https://other.invalid'}],[a]).length,0)
})
test('statement reversals and duplicate references',()=>{
 const r={kind:'commission',report:'test',code:'1',offer:'a',eurCents:10}
 assert.equal(reconcile([r,{...r,code:'2',eurCents:-10}]).get('a'),0)
 assert.throws(()=>reconcile([r,r]))
})
import {statementPreview} from '../partners.mjs'
test('statement preview stays hidden without data and never totals duplicate codes',()=>{
 const r={kind:'commission',report:'test',code:'1',offer:'a',eurCents:321}
 for(let i=0;i<6;i++){
 assert.equal(statementPreview([],i,String),'')
 assert.match(statementPreview([r],i,String),/<aside>/)
 assert.match(statementPreview([r,r],i,String),/role="alert"/)
 }
})
