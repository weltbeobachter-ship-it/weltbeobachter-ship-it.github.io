// Only a separately approved list can reach the reader. Intake rows are never approvals.
export function compareOffers(product,rows,approvals,now=Date.now()){
 return rows.filter(o=>{
  const a=approvals.find(a=>a.offer===o.code&&a.partner===o.partner&&a.product===product&&a.url===o.url&&a.eurCents===o.eurCents)
  if(!a||o.product!==product||!Number.isSafeInteger(o.eurCents)||o.eurCents<=0)return false
  try{
   const url=new URL(o.url),age=now-Date.parse(a.checked)
   return url.protocol==='https:'&&url.hostname===a.host&&!url.port&&!url.username&&!url.password&&age>=0&&age<86400000&&Date.parse(a.expires)>now
  }catch{return false}
 }).sort((a,b)=>a.eurCents-b.eurCents)
}
export function renderOffers(container,offers,disclosure,record){
 container.replaceChildren()
 for(const o of offers){
  const link=document.createElement('a')
  link.textContent=disclosure+' · '+o.partner+' · '+(o.eurCents/100).toFixed(2)+' EUR'
  link.rel='sponsored nofollow noopener noreferrer'
  link.href=o.url
  link.addEventListener('click',()=>record(o.code))
  container.append(link)
 }
}
export function reconcile(rows){
 const seen=new Set(), totals=new Map()
 for(const r of rows.filter(r=>r.kind==='commission')){
  if(!r.report||!r.code||!r.offer||!Number.isSafeInteger(r.eurCents)||seen.has(r.code))throw Error('invalid statement')
  seen.add(r.code);totals.set(r.offer,(totals.get(r.offer)||0)+r.eurCents)
 }
 return totals
}
export function statementPreview(rows,L,esc){
 const titles=['Entwürfe · letzte 100 Einträge · keine Auszahlung','Drafts · latest 100 entries · not a payout','مسودات ضمن آخر 100 سجل · لا تمثل دفعة مالية','Taslaklar · son 100 kayıt · ödeme değil','Wersje robocze · ostatnie 100 wpisów · nie wypłata','Черновики · последние 100 записей · не выплата']
 if(!rows.some(x=>x.kind==='commission'))return ''
 try{
 const sums=reconcile(rows)
 const money=new Intl.NumberFormat(['de','en','ar','tr','pl','ru'][L],{style:'currency',currency:'EUR'})
 return '<aside><strong>'+titles[L]+'</strong>'+Array.from(sums,([code,total])=>'<p><bdi>'+esc(code)+'</bdi> · '+money.format(total/100)+'</p>').join('')+'</aside>'
 }catch{return '<p role="alert">'+['Bericht prüfen','Check statement','تحقق من التقرير','Raporu kontrol edin','Sprawdź raport','Проверьте отчёт'][L]+'</p>'}
}
