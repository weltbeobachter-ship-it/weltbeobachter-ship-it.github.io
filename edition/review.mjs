import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {resolve} from 'node:path'
const file=resolve('../../magazin-review/candidates.json')
const data=JSON.parse(read(file))
const html=`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'"><title>BEQVA | مراجعة البيانات</title>
<style>body{background:#0d1925;color:#fcefd7;max-width:980px;margin:auto;padding:5%;font:17px/1.7 system-ui}article{border-top:1px solid #736555;padding:20px 0;overflow-wrap:anywhere}button,input{font:inherit;padding:8px}a{color:#f3be84}h2{font:26px Georgia}input{max-width:90%}</style>
<h1>BEQVA · مراجعة المصادر</h1>
<p>بيانات أولية من <a href="https://world.openbeautyfacts.org/data">Open Beauty Facts</a> · <a href="https://opendatacommons.org/licenses/odbl/1.0/">ODbL 1.0</a> · تتطلب مراجعة الملصق والحقوق والتكرار قبل النشر.</p>
<input id="query" placeholder="البحث بالاسم أو العلامة أو الرمز"> <label><input id="inci" type="checkbox"> مع مكونات مرشحة</label><p id="stat"></p>
<button id="prev">السابق</button> <button id="next">التالي</button><main></main>
<script>const rows=${JSON.stringify(data.records).replaceAll('<','\\u003c')};
let page=0;const $=s=>document.querySelector(s)
function show(){
const f=$('#query').value.toLowerCase(),list=rows.filter(p=>(!$('#inci').checked||p.ingredients_candidate)&&[p.gtin,p.brand_tag,p.name,p.category].join(' ').toLowerCase().includes(f))
$('#stat').textContent=list.length+' سجل · '+(page+1)
$('#prev').disabled=!page;$('#next').disabled=(page+1)*25>=list.length
$('main').replaceChildren()
for(const p of list.slice(page*25,page*25+25)){
 const a=document.createElement('article');a.dir='auto'
 for(const [tag,value] of [['h2',p.name],['p',[p.brand_tag,p.quantity,p.gtin].join(' · ')],['p',p.category],['p',p.ingredients_candidate],['a','راجع المصدر ↗']]){
 if(!value)continue;const el=document.createElement(tag);el.textContent=value
 if(tag==='a'){el.href='https://world.openbeautyfacts.org/product/'+p.gtin;el.target='_blank';el.rel='noreferrer'}
 a.append(el)
 }$('main').append(a)
}}
$('#prev').onclick=()=>{page--;show()};$('#next').onclick=()=>{page++;show()};document.oninput=()=>{page=0;show()};show()</script></html>`
write(resolve('../../magazin-review/review.html'),html)
