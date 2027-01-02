import {statementPreview} from './partners.mjs'
import {printArt} from './print.mjs'
import {portraits} from './directory.mjs'
import {route,beauty,key,norm,specs,words,notes} from './directory.mjs'
import {langs,ui,sections,art,editions,stories} from './content.mjs'
import {createClient} from '@supabase/supabase-js'
const db=PUBLIC_READER?null:createClient(CONFIG.url,CONFIG.publishableKey,{auth:{persistSession:false,detectSessionInUrl:false}})
const $=q=>document.querySelector(q),esc=x=>String(x??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
const requested=location.pathname.split('/')[1]
if(langs.includes(requested)){
 document.documentElement.lang=requested
 document.documentElement.dir=requested==='ar'?'rtl':'ltr'
}
const L=langs.indexOf(document.documentElement.lang),lang=langs[L],t=ui[L],rtl=L===2,root='/'+lang+'/'
const w=words[L],brands=()=>[...new Set(products.filter(beauty).map(p=>p.brand))].sort((a,b)=>a.localeCompare(b,lang))
const saved=new Set(JSON.parse(localStorage.getItem('mag-saved')||'[]'))
const heart=p=>button('heart:'+p.id,(saved.has(p.id)?'♥ ':'♡ ')+w[1])
const link=(id='',text='',cls='')=>'<a class="'+cls+'" href="'+root+id+'">'+text+'</a>'
const button=(id,label,cls='')=>'<button type="button" class="'+cls+'" data-act="'+id+'">'+label+'</button>'
const picture=(id,eager=false)=>'<img '+(eager?'fetchpriority="high"':'loading="lazy"')+' alt="" src="/art/'+(art.includes(id)?id:'cover')+'-editorial.webp">'
const rpc=async(op,p={})=>{if(PUBLIC_READER){if(op==='index')return {docs:[],owner:false};throw Error('preview only')}let {data,error}=await db.rpc('beqva_magazin_api',{op,p});if(error)throw error;return data}
let auth=null,owner=false,docs=[],catalog,products=[],cats=[],issues=[],articles=[],account=false,manager,editing,compare=[],page=0
let state=location.pathname.split('/').filter(Boolean).slice(1),[kind='',slug='']=state
const get=id=>products.find(x=>x.id===id), note=s=>{$('#notice').textContent=s+' ';let close=document.createElement('button');close.textContent='OK';$('#notice').append(close);$('#notice').showModal()}
const prefix='base-'+lang+'-'
let base=[]
function refreshData(){
 const custom=docs.filter(d=>d.lang===lang&&!d.id.startsWith(prefix)).map(d=>({...d.data,id:d.id}))
 cats=[...sections[L],...custom.filter(d=>d.kind==='category').map(d=>d.title)]
 issues=[...custom.filter(d=>d.kind==='issue'),...editions[L].map((title,i)=>({title,id:'0'+(3-i),art:['amber','cover','gift'][i]}))]
 articles=[...custom.filter(d=>d.kind==='article'),...stories.map(([cat,a,products,title,...body],i)=>({id:'story-'+i,cat,title:title.split('|')[L],body:body[L],products,art:art[a],issue:i===7?'03':i<3?'02':'01'})).sort((a,b)=>b.issue.localeCompare(a.issue))]
 base=[]
 function merge(kind,id,defaults){
 const key=prefix+id
 base.push({id:key,lang,kind,data:{...defaults,kind}})
 const current=docs.find(d=>d.id===key&&d.kind===kind)
 return {...defaults,...current?.data,id,kind}
 }
 sections[L].forEach((title,i)=>cats[i]=merge('category','cat-'+i,{title,art:'cover'}).title)
 issues=issues.map(i=>i.kind?i:merge('issue',i.id,i))
 articles=articles.map(a=>a.kind?a:merge('article',a.id,a)).filter(a=>issues.some(i=>i.id===a.issue))
}
const category=a=>typeof a.cat==='number'?cats[a.cat]:docs.find(d=>d.id===a.cat)?.data.title||cats[Number(a.cat)]||t[15]
function head(){
 $('#top').innerHTML=(PUBLIC_READER?'':'<strong>'+ops[7]+'</strong>')+'<div class="mast">'+button('search','⌕ <span>'+t[5]+'</span>','search')+link('','BEQVA <i>MAGAZIN</i>','logo')+'<div class="tools">'+button('theme','◐')+'<select aria-label="Language" id="lang">'+langs.map((l,i)=>'<option value="'+l+'" '+(i===L?'selected':'')+'>'+l.toUpperCase()+'</option>').join('')+'</select></div></div><nav>'+(PUBLIC_READER?[0,1,2,3]:[0,1,2,3,4]).map((v,i)=>link(['','explore','archive','products','account'][i],t[v],['','explore','archive','products','account'][i]===kind?'active':'')).join('')+link('brands',w[0])+link('favourites','♡ '+w[1])+(owner?link('admin',t[15]):'')+'</nav>'
 $('[data-act=theme]').ariaLabel=t[6];$('[data-act=search]').ariaLabel=t[5]
 $('#lang').onchange=e=>{let dest=state.join('/');if(slug&&docs.some(d=>d.id===slug))dest='';location.assign('/'+e.target.value+'/'+dest+location.search)}
 $('footer').innerHTML='<a href="https://beqva.de/">'+w[4]+' ↗</a>'+link('','BEQVA MAGAZIN')+'<a href="https://beqva.de/impressum">'+t[50]+'</a><a href="https://beqva.de/datenschutz">'+t[51]+'</a>'+(PUBLIC_READER?'':link('account',t[4]))
}
function card(a){return link('article/'+a.id,picture(a.art)+'<small>'+esc(category(a))+'</small><h3>'+esc(a.title)+'</h3>','card')}
function cover(i){return '<section class="cover">'+picture(i.art,true)+'<div><small>BEQVA &nbsp; / &nbsp; '+t[9]+' '+esc(i.id)+'</small><h1>'+esc(i.title)+'</h1>'+link('book/'+i.id,t[7]+' <b>↗</b>','pill')+link('issue/'+i.id,t[13],'quiet')+'</div></section>'}
function tiles(list){return '<div class="tiles">'+(list.map(card).join('')||'<p>'+t[39]+'</p>')+'</div>'}
const blueIds=["beqva-yves-saint-laurent-libre-eau-de-parfum-50-ml","beqva-giorgio-armani-my-way-eau-de-parfum-50-ml","beqva-valentino-born-in-roma-donna-eau-de-parfum-50-ml"]
const imageGroups=PACKS, pendingGroups=new Map()
const queueImage=new IntersectionObserver(entries=>{
 for(const {target:img,isIntersecting} of entries){
  if(!isIntersecting)continue
  queueImage.unobserve(img)
  const path=img.dataset.art, url='/'+imageGroups[path]
  async function load(attempt=0){
   if(!pendingGroups.has(url)) pendingGroups.set(url,fetch(url).then(r=>{if(!r.ok)throw Error();return r.json()}).finally(()=>pendingGroups.delete(url)))
   try{
    const data=(await pendingGroups.get(url))[path]
    if(!data)throw Error()
    img.src='data:image/webp;base64,'+data
   }catch{if(attempt<2&&img.isConnected)setTimeout(()=>load(attempt+1),500*(attempt+1))}
  }
  load()
 }
},{rootMargin:'350px'})
new MutationObserver(records=>{
 for(const rec of records)for(const node of rec.addedNodes)if(node.nodeType===1){
  if(node.matches('img[data-art]'))queueImage.observe(node)
  node.querySelectorAll('img[data-art]').forEach(x=>queueImage.observe(x))
 }
}).observe(document.documentElement,{childList:true,subtree:true})
const portraitPath=p=>ARTWORK[p.id]&&ARTWORK[p.id]+'?img=1'
document.addEventListener('error',e=>{
 const img=e.target
 if(!(img instanceof HTMLImageElement)||!img.matches('img.campaign'))return
 const url=new URL(img.src)
 if(url.origin!==location.origin||!url.pathname.startsWith('/art/products/'))return
 const attempt=Number(url.searchParams.get('img'))
 if(attempt<3){url.searchParams.set('img',attempt+1);img.src=url.href}
},true)
const portrait=p=>portraitPath(p)?'<img class="campaign" width="615" height="615" loading="lazy" decoding="async" alt="'+esc(p.brand+' · '+p.name)+'" '+(imageGroups[ARTWORK[p.id]]?'data-art="'+ARTWORK[p.id]:'src="/'+portraitPath(p))+'">':blueIds.includes(p.id)?'<span aria-hidden="true" class="still azure a'+blueIds.indexOf(p.id)+'"></span>':portraits.includes(p.id)?'<span aria-hidden="true" class="still shot'+portraits.indexOf(p.id)+'"></span>':p.image?'':printArt(p,esc)
const credit=['Redaktionelle Illustration','Editorial illustration','رسم تحريري','Editoryal illüstrasyon','Ilustracja redakcyjna','Редакционная иллюстрация'][L]+' · BEQVA'
function product(p){return link('product/'+route(p.id),portrait(p)+(p.image&&!portraitPath(p)?'<img loading="lazy" alt="" src="/'+p.image+'">':'')+'<small dir="auto">'+esc(p.brand)+'</small><bdi>'+esc(p.name)+'</bdi> <span>↗</span>','prod')}
const picks=a=>'<div class="products">'+(a.products||[]).map(get).filter(Boolean).map(product).join('')+'</div>'
const inIssue=i=>articles.filter(a=>a.issue===i.id)
const reading=a=>'<article><small>'+esc(category(a))+'</small><h1>'+esc(a.title)+'</h1><p>'+esc(a.body)+'</p></article>'
const feedback=()=>PUBLIC_READER?'':'<section id="community" aria-live="polite"></section>'
function showcase(){
 const [title,hint]=['Die blaue Stunde|Wählen Sie einen Flakon im Bild','The blue hour|Select a bottle in the picture','الساعة الزرقاء|اضغط على أي عبوة لاكتشاف العطر','Mavi saat|Görselden bir şişe seçin','Błękitna godzina|Wybierz flakon na zdjęciu','Синий час|Выберите флакон на фото'][L].split('|')
 return '<section class="blue"><div class="scene" dir="ltr"><img fetchpriority="high" src="/art/blue-hour.webp" alt="">'+blueIds.map(id=>'<a aria-label="'+esc(get(id).brand+' '+get(id).name)+'" href="'+root+'product/'+id+'"></a>').join('')+'</div><div class="caption"><small>BEQVA　/　PARFUM</small><h1>'+title+'</h1><p>'+hint+'</p><div>'+blueIds.map((id,j)=>link('product/'+id,'<bdi>0'+(j+1)+'　'+esc(get(id).brand)+'</bdi> ↗')).join('')+'</div><small>'+credit+'</small></div></section>'
}
function opening(i){
 const list=[...new Set([...inIssue(i),...articles])]
 return '<section class="spread"><div class="folio">'+(i.id==='03'?'<img src="/art/folio.webp" fetchpriority="high" alt="">':picture(i.art,true))+'<span dir="ltr">BEQVA</span><h1>'+esc(i.title)+'</h1></div><div class="contents"><small>BEQVA MAGAZIN &nbsp; / &nbsp; '+t[9]+' '+esc(i.id)+'</small><h2>'+['Lesestücke','Selected reading','مختارات للقراءة','Okuma seçkisi','Wybór redakcji','Выбор редакции'][L]+'</h2>'+list.slice(0,4).map((a,n)=>link('article/'+a.id,'<em>0'+(n+1)+'</em><span>'+esc(a.title)+'</span>'+picture(a.art),'entry')).join('')+'<div>'+link('book/'+i.id,t[7]+' ↗','pill')+link('issue/'+i.id,t[13],'quiet')+'</div></div></section>'
}
function home(){let i=issues[0];return opening(i)+showcase()+'<section class="collection"><h2>'+esc(cats[8])+'</h2><small>'+credit+'</small><div class="products">'+portraits.map(id=>product(get(id))).join('')+'</div></section>'+'<div class="title"><h2>'+t[44]+'</h2>'+link('explore',t[10]+' ↗')+'</div>'+tiles(articles.slice(4,7))+'<section class="ribbon">'+picture(articles[0].art)+'<div><small>'+esc(cats[8])+'</small><h2>'+esc(articles[0].title)+'</h2>'+link('article/'+articles[0].id,t[8]+' ↗','pill')+'</div></section>'+picks(i.products?.length?i:{products:[...new Set(articles.flatMap(a=>a.products||[]))].slice(0,4)})+'<h2>'+t[54]+'</h2>'+issues.slice(1,3).map(cover).join('')}
function book(i){
 const list=[i,...inIssue(i)],a=list[page]
 return '<section class="book"><div class="spread"><div class="leaf">'+picture(a.art,true)+'<small>BEQVA · '+esc(i.id)+'</small></div><div class="paper">'+(page?reading(a)+link('article/'+a.id,t[8]+' ↗'): '<small>'+t[37]+'</small><h1>'+esc(i.title)+'</h1>'+list.slice(1).map((a,j)=>button('goto:'+ (j+1),'0'+(j+1)+'　'+esc(a.title))).join(''))+'</div></div><div class="pager">'+(page?button('prev',t[11]):'')+'<output aria-live="polite">'+(page+1)+' / '+list.length+'</output>'+(page<list.length-1?button('next',t[12]):'')+link('issue/'+i.id,t[13])+'</div></section>'
}
function flip(to){
 let i=issues.find(x=>x.id===slug),sheet=$('.spread')
 if(!sheet||to<0||to>inIssue(i).length||$('.turn'))return
 let back=to<page,leaf=sheet.children[back?0:1].cloneNode(true)
 page=to;$('#main').innerHTML=book(i)
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 leaf.classList.add('turn',back?'back':'forward');leaf.inert=true;$('.spread').append(leaf)
 leaf.animate([{transform:'rotateY(0)'},{transform:'rotateY('+((back!==rtl?1:-1)*85)+'deg)',filter:'brightness(.67)',offset:.52},{transform:'rotateY('+((back!==rtl?1:-1)*179)+'deg)',opacity:0}],{duration:770,easing:'ease-in-out'}).finished.then(()=>leaf.remove())
}
const groups=['fragrances','beauty-skincare','makeup','k-beauty','personal-care']
function browse(){
 let amount=24,q=$('#q').value.trim().toLowerCase(),f=$('#filter').value
 const matches=v=>norm(q).split(/\s+/).every(w=>norm(v).includes(w))
 const rows=products.filter(p=>beauty(p)&&(!$('#brand')?.value||p.brand===$('#brand').value)&&(!$('#format')?.value||specs(p).includes($('#format').value))&&(!f||kind!=='products'||p.category===f)&&matches([p.brand,p.name,p.alias,catName(p)].join(' '))).sort((a,b)=>Number(!!portraitPath(b))-Number(!!portraitPath(a)))
 const filtered=articles.filter(a=>(!f||category(a)===f||f===cats[8]&&a.products?.length||f===cats[10]&&[2,3,4,5].includes(a.cat))&&matches([a.title,a.body,category(a)].join(' ')))
 $('#result').innerHTML=(kind==='products'?'':tiles(filtered))+(kind==='products'||q&&!f?'<div id="pairs"></div><div id="list" class="products"></div><div id="more"></div>':'')
 function fill(){if(!$('#list'))return
 $('#list').innerHTML=rows.slice(0,amount).map(p=>'<div>'+product(p)+heart(p)+button('pair:'+p.id,(compare.includes(p.id)?'✓ ':'+ ')+t[18])+'</div>').join('')||t[49]
 $('#more').innerHTML=rows.length>amount?button('more',t[17],'pill'):''
 $('#pairs').innerHTML=compare.length?'<h2>'+t[18]+'</h2><div class="products">'+compare.map(id=>'<div>'+product(get(id))+'<p>'+esc(catName(get(id)))+'</p><bdi>'+esc(get(id).name.match(/\d+(?:[.,]\d+)?\s*(?:ml|g)\b|eau de (?:parfum|toilette|cologne)|\b(?:edt|edp|extrait|parfum)\b/gi)?.join(' · '))+'</bdi> '+button('pair:'+id,t[33])+'</div>').join('')+'</div>':''
 }
 fill();browse.more=()=>{amount+=24;fill()};browse.fill=fill
}
function catName(p){return cats[({fragrances:0,'beauty-skincare':2,makeup:3,'k-beauty':4,'personal-care':5})[p.category]]?.replace(cats[0],cats[0]+' / '+cats[1])||p.category}
import {labels,captions} from './labels.mjs'
let sourceData
function search(){return (kind==='products'?link('labels',captions[L][0]+' ↗','pill'):'')+ '<h1>'+t[kind==='products'?3:1]+'</h1><div class="filters"><input type="search" id="q" aria-label="'+t[5]+'" placeholder="'+t[5]+' …"><select aria-label="'+t[1]+'" id="filter"><option value="">'+t[10]+'</option>'+(kind==='products'?groups.map(g=>'<option value="'+g+'">'+esc(catName({category:g}))+'</option>'):cats.map(c=>'<option>'+esc(c)+'</option>')).join('')+'</select></div>'+(kind==='products'?'<div class="filters narrow">'+select(w[0],'brand',[['',t[10]],...brands().map(x=>[x,x])],'').replace('<select','<select id="brand"')+select(w[3],'format',[['',t[10]],...[...new Set(products.filter(beauty).flatMap(specs))].sort().map(x=>[x,x])],'').replace('<select','<select id="format"')+'</div>':'')+'<div id="result"></div>'}
function track(target,kind){if(auth&&sessionStorage.getItem('analytics')==='yes')rpc('metric',{target,kind}).catch(()=>{})}
function detail(p){
 const n=notes[p.id],similar=products.filter(x=>x.category===p.category&&x.id!==p.id).sort((a,b)=>Number(b.brand===p.brand)-Number(a.brand===p.brand)).slice(0,4)
 const related=articles.filter(a=>a.products?.includes(p.id))
 const family=articles.filter(a=>a.products?.some(id=>get(id)?.category===p.category))
 const lead=related[0]||family[0]
 return '<section class="profile">'+(portrait(p)?'<div>'+portrait(p)+'<small>'+credit+'</small></div>':p.image?'<img alt="" src="/'+p.image+'">':picture(['laptop-sleeve','bamboo-desk-organiser'].includes(p.id)?'amber':lead?.art==='amber'?'care':lead?.art||'gift'))+'<div><small>'+esc(catName(p))+'</small><h1><bdi>'+link('brand/'+key(p.brand),esc(p.brand))+'</bdi></h1><h3><bdi>'+esc(p.name)+'</bdi></h3>'+heart(p)+(n?'<p>'+esc(n[L+1])+'</p><a rel="noopener noreferrer" href="'+n[0]+'">'+t[43]+' ↗</a>':'')+(catalog.linksEnabled?'<a id="out" class="pill" href="'+BeqvaFeed.productLink(p.id)+'">'+t[19]+'</a>':'<p>'+t[40]+'</p>')+'</div></section>'+(lead?'<h2>'+t[38]+'</h2>'+tiles((related.length?related:family).slice(0,3)):'')+feedback()+'<h2>'+w[2]+'</h2><div class="products">'+similar.map(product).join('')+'</div>'
}
const ops=[
'Haltbarkeit|Projektion|Duft|Preis-Leistung|Eigene Erfahrung|Nur eigene Produktfotos ohne Personen, persönliche Daten oder Werbung. Ich habe die Rechte.|Import zur Prüfung|Testumgebung',
'Longevity|Projection|Scent|Value|Personal experience|My own product photo only, no people, personal details or advertising. I own the rights.|Import for review|Test environment',
'الثبات|الفوحان|الرائحة|القيمة|تجربة شخصية|صورة للمنتج فقط دون أشخاص أو بيانات شخصية أو إعلان. أملك حق نشرها.|استيراد للمراجعة|بيئة تجريبية',
'Kalıcılık|Yayılım|Koku|Değer|Kişisel deneyim|Yalnızca kendi ürün fotoğrafım. Kişi, kişisel bilgi veya reklam yok. Haklar bana ait.|İncelemeye aktar|Test ortamı',
'Trwałość|Projekcja|Zapach|Opłacalność|Własne doświadczenie|Tylko własne zdjęcie produktu bez osób, danych i reklam. Mam prawa do zdjęcia.|Import do oceny|Środowisko testowe',
'Стойкость|Шлейф|Аромат|Цена и качество|Личный опыт|Только моё фото продукта без людей, личных данных и рекламы. Права принадлежат мне.|Импорт на проверку|Тестовый режим'
][L].split('|')
const extras=x=>(x.scent||[]).map((v,i)=>'<small>'+ops[i]+' '+v+'/5 </small>').join('')+(x.photo?'<img loading="lazy" alt="'+t[3]+'" width="320" src="data:image/jpeg;base64,'+esc(x.photo)+'">':'')
const controls=()=> (get(slug)?.category==='fragrances'?ops.slice(0,4).map((x,i)=>select(x,'score'+i,[['','—'],...[1,2,3,4,5].map(v=>[v,v+' ★'])],'')).join(''):'')+'<input type="file" id="attachment" aria-label="'+ad[3]+'" accept="image/jpeg,image/png,image/webp"><label><input type="checkbox" name="consent" value="yes">'+ops[5]+'</label>'
async function photo(file){
 if(file.size>3000000||!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error()
 const bitmap=await createImageBitmap(file,{resizeWidth:420})
 try{
 if(bitmap.height>1100||bitmap.height<120)throw Error()
 const canvas=document.createElement('canvas')
 canvas.width=bitmap.width;canvas.height=bitmap.height
 canvas.getContext('2d').drawImage(bitmap,0,0)
 const str=canvas.toDataURL('image/jpeg',.65).split(',')[1]
 if(str.length>42000)throw Error()
 return str
 }finally{bitmap.close()}
}
async function community(){
 const holder=$('#community')
 const list=await rpc('posts',{target:slug}),rated=list.filter(x=>x.stars),p=kind==='product'
 if(!holder||holder!==$('#community'))return
 holder.innerHTML='<h2>'+t[p?20:21]+'</h2>'+(p?(rated.length?'<h3>★ '+(rated.reduce((s,x)=>s+x.stars,0)/rated.length).toFixed(1)+' / 5 · '+rated.length+'</h3>'+[5,4,3,2,1].map(n=>{const count=rated.filter(x=>x.stars===n).length;return '<div>'+n+' ★ <meter min="0" max="'+rated.length+'" value="'+count+'"></meter> '+count+'</div>'}).join(''):'<p>'+t[25]+'</p>'):'')+list.map(x=>'<blockquote>'+('★'.repeat(x.stars||0))+' '+(x.verified?t[24]:ops[4])+extras(x)+'<p dir="auto">'+esc(x.body)+'</p><time>'+new Date(x.date).toLocaleDateString(lang)+'</time> '+(auth&&!x.mine?button('helpful:'+x.id,t[22]+' '+x.votes)+button('report:'+x.id,t[23]):t[22]+' '+x.votes)+'</blockquote>').join('')+(auth?'<form id="post">'+(p?'<fieldset><legend>'+t[45]+'</legend>'+[1,2,3,4,5].map(n=>'<label><input type="radio" name="stars" required value="'+n+'">'+n+' ★</label>').join('')+'</fieldset>'+controls():'')+'<label>'+t[21]+'<textarea minlength="5" maxlength="1800" required name="body"></textarea></label><button class="pill">'+t[30]+'</button></form>':link('account?back='+encodeURIComponent(location.pathname),t[26],'pill'))
}
const field=(label,name,type='text',value='')=>'<label>'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" required></label>'
let factor
async function profile(){
 if(!auth)return '<section class="login"><h1>'+t[4]+'</h1><p>'+t[46]+'</p><form id="login">'+field(t[28],'email','email')+field(t[29],'password','password')+'<button class="pill">'+t[26]+'</button></form></section>'
 const mine=await rpc('mine')
 return '<h1>'+t[4]+'</h1>'+button('logout',t[27])+(owner?link('admin',t[15],'pill'):'')+'<p><label><input id="analytics" type="checkbox" '+(sessionStorage.getItem('analytics')==='yes'?'checked':'')+'>'+t[41]+'</label></p><h2>'+t[32]+'</h2>'+mine.map(m=>'<blockquote>'+esc(m.body)+' · '+(m.state==='visible'?t[53]:t[35])+button('delete:'+m.id,t[33])+'</blockquote>').join('')
}
async function afterLogin(){
 auth=(await db.auth.getSession()).data.session
 const idx=await rpc('index');owner=idx.owner;docs=idx.docs;refreshData()
 const back=new URLSearchParams(location.search).get('back')
 if(back?.startsWith(root)&&/^\/[a-z]{2}\/(product|article)\/[a-z0-9-]+$/.test(back))history.replaceState(null,'',back)
 await render()
}
const adminLabels=[
'Typ|Titel|Text|Bild|Termin|Entwurf|Planen|Artikel|Rubrik|Quellen geprüft|Freigeben|KI-Briefing kopieren|Aufrufe|Klicks|Meldungen|Neu',
'Type|Title|Text|Image|Schedule|Draft|Schedule|Article|Section|Sources checked|Approve|Copy AI brief|Reads|Clicks|Reports|New',
'النوع|العنوان|النص|الصورة|الموعد|مسودة|جدولة|مقال|قسم|راجعت المصادر|اعتماد|نسخ طلب مسودة للذكاء الاصطناعي|القراءات|النقرات|البلاغات|جديد',
'Tür|Başlık|Metin|Görsel|Zaman|Taslak|Planla|Makale|Bölüm|Kaynakları kontrol ettim|Onayla|YZ talimatını kopyala|Okuma|Tıklama|Bildirim|Yeni',
'Typ|Tytuł|Tekst|Zdjęcie|Termin|Szkic|Zaplanuj|Artykuł|Dział|Sprawdzono źródła|Zatwierdź|Kopiuj polecenie AI|Odczyty|Kliknięcia|Zgłoszenia|Nowe',
'Тип|Заголовок|Текст|Фото|Срок|Черновик|Запланировать|Статья|Раздел|Источники проверены|Одобрить|Копировать задание ИИ|Чтения|Клики|Жалобы|Создать'][L].split('|')
const ad=adminLabels
function select(label,name,rows,value){return '<label>'+label+'<select name="'+name+'">'+rows.map(([id,text])=>'<option value="'+esc(id)+'" '+(id==value?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>'}
async function admin(){
 manager=await rpc('admin')
 const all=[...manager.docs,...base.filter(b=>!manager.docs.some(x=>x.id===b.id))]
 const row=all.find(x=>x.id===editing),d=row?.data||{},local=all.filter(x=>x.lang===lang),pub=row?.publish_at?new Date(row.publish_at):new Date()
 const metric=key=>manager.metrics.filter(x=>x.kind===key).reduce((s,x)=>s+x.hits,0)
 const inbox=statementPreview(manager.intake||[],L,esc)+'<details><summary>'+ops[6]+' · JSON</summary><form id="bulk"><label>product / partner / offer / commission<textarea name="batch" required maxlength="45000"></textarea></label><button>'+ops[6]+'</button></form>'+(manager.intake||[]).map(x=>'<p dir="auto">'+esc([x.kind,x.code,x.brand,x.name,x.host,x.partner,x.url,x.offer,x.report,x.eurCents].filter(v=>v!=null&&v!=='').join(' · '))+'</p>').join('')+'</details>'
 return '<h1>'+t[15]+'</h1>'+inbox+'<p>'+ad[12]+' '+metric('read')+' · '+ad[13]+' '+metric('click')+' · '+t[19]+' '+metric('store')+'</p><div class="desk"><aside>'+button('new','+ '+ad[15])+local.map(x=>button('edit:'+x.id,esc(x.data.title)+' · '+(x.publish_at?new Date(x.publish_at).toLocaleString(lang):x.revision?ad[5]:'BEQVA'))).join('')+'</aside><form id="editor">'+select(ad[0],'kind',[['article',ad[7]],['issue',t[9]],['category',ad[8]]],d.kind)+field(ad[1],'title','text',d.title)+'<label>'+ad[2]+'<textarea name="body" maxlength="12000">'+esc(d.body)+'</textarea></label><label>'+t[43]+'<input name="source" type="url" pattern="https://.*" value="'+esc(d.source)+'"></label>'+button('brief',ad[11])+select(ad[3],'art',art.map((x,i)=>[x,'0'+(i+1)]),d.art)+picture(d.art)+select(ad[8],'cat',[...cats.slice(0,sections[L].length).map((x,i)=>[i,x]),...local.filter(x=>!x.id.startsWith(prefix)&&x.kind==='category').map(x=>[x.id,x.data.title])],d.cat)+select(t[9],'issue',[['02','02'],['01','01'],...local.filter(x=>!x.id.startsWith(prefix)&&x.kind==='issue').map(x=>[x.id,x.data.title])],d.issue)+'<label>'+t[3]+'<input type="search" id="findProduct"><select multiple size="6" name="products">'+products.map(p=>'<option value="'+p.id+'" '+(d.products?.includes(p.id)?'selected':'')+'>'+esc(p.brand+' '+p.name)+'</option>').join('')+'</select></label>'+field(ad[4],'date','datetime-local',new Date(pub.getTime()-pub.getTimezoneOffset()*60000).toISOString().slice(0,16))+'<label><input type="checkbox" name="checked" value="yes">'+ad[9]+'</label><button value="draft">'+ad[5]+'</button><button class="pill" value="publish">'+ad[6]+'</button></form></div><h2>'+t[20]+' / '+ad[14]+'</h2>'+manager.queue.map(x=>'<blockquote>'+esc(x.target)+' · '+x.reports+' ⚑ '+('★'.repeat(x.stars||0))+extras(x)+'<p>'+esc(x.body)+'</p>'+(x.state==='pending'?button('approve:'+x.id,ad[10]):'')+button('delete:'+x.id,t[33])+'</blockquote>').join('')
}
async function render(){
 state=location.pathname.split('/').filter(Boolean).slice(1);[kind='',slug='']=state;page=0;head()
 const i=issues.find(x=>x.id===slug),a=articles.find(x=>x.id===slug),p=products.find(x=>route(x.id)===slug||x.id===slug)
 if(kind==='product'&&p){
 if(slug!==route(p.id))history.replaceState(null,'',root+'product/'+route(p.id)+location.search)
 state[1]=route(p.id);slug=p.id
 }
 const brand=brands().find(b=>key(b)===slug)
 let out
 if(!PUBLIC_READER&&(kind==='account'||kind==='admin'))out=kind==='admin'&&owner?await admin():await profile()
 else if(kind==='explore'||kind==='products')out=search()
 else if(kind==='labels')out='<section id="gtins" aria-busy="true">…</section>'
 else if(kind==='archive')out='<h1>'+t[2]+'</h1>'+issues.map(cover).join('')
 else if(kind==='issue'&&i)out=cover(i)+tiles(inIssue(i))+picks(i)
 else if(kind==='book'&&i)out=book(i)
 else if(kind==='article'&&a)out='<div class="lead">'+picture(a.art,true)+'</div>'+reading(a)+(a.source?.startsWith('https://')?'<p><a rel="noopener noreferrer" href="'+esc(a.source)+'">'+t[43]+' ↗</a></p>':'')+picks(a)+feedback()
 else if(kind==='brands')out='<h1>'+w[0]+'</h1><div class="directory">'+brands().map(b=>link('brand/'+key(b),'<bdi>'+esc(b)+'</bdi> <small>'+products.filter(p=>p.brand===b).length+'</small>')).join('')+'</div>'
 else if(kind==='brand'&&brand||kind==='favourites'){
 const items=products.filter(x=>beauty(x)&&(kind==='brand'?x.brand===brand:saved.has(x.id)))
 out='<h1>'+esc(brand||w[1])+'</h1><div class="products">'+(items.map(x=>'<div>'+product(x)+heart(x)+'</div>').join('')||t[39])+'</div>'
 }
 else if(kind==='product'&&p)out=beauty(p)?detail(p):'<h1>'+esc(p.brand+' · '+p.name)+'</h1>'+link('products',t[3])
 else out=kind?'<h1>'+t[16]+'</h1>'+link('',t[0]):home()
 $('#main').innerHTML=out;document.title=($('#main h1')?.textContent||'BEQVA')+' · BEQVA MAGAZIN'
 if(kind==='labels'){
 const el=$('#gtins')
 try{sourceData??=await fetch('/labels.json'+new URL(import.meta.url).search).then(r=>r.json());if(el.isConnected){labels(el,sourceData.records,L,esc,norm);document.title=captions[L][0]+' · BEQVA MAGAZIN'}}
 catch{el.textContent=t[48]}finally{el.removeAttribute('aria-busy')}
 }
 if($('#q')){$('#q').oninput=browse;for(const el of document.querySelectorAll('.filters select'))el.onchange=browse;browse();if(location.search)$('#q').focus()}
 if($('#community')){track(slug,'read');community().catch(()=>{if($('#community'))$('#community').textContent=t[48]})}
 if($('#editor')){const editor=$('#editor');window.LanguageModel?.availability().then(status=>{if(status==='available'&&editor.isConnected)editor.querySelector('[data-act=brief]').insertAdjacentHTML('afterend',button('generate','AI · '+ad[5]))}).catch(()=>{});if(editing)$('#editor select[name=kind]').onchange=e=>{e.target.value=manager.docs.concat(base).find(x=>x.id===editing).kind};$('#editor select[name=art]').onchange=e=>$('#editor img').src='/art/'+e.target.value+'-editorial.webp';$('#findProduct').oninput=e=>{for(let opt of $('#editor select[multiple]').options)opt.hidden=!opt.selected&&!opt.text.toLowerCase().includes(e.target.value.toLowerCase())}}
}
async function navigate(path){history.replaceState({y:scrollY},'',location.href);history.pushState({},'',path);await render();window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
window.onpopstate=async e=>{await render();window.scrollTo(0,e.state?.y||0)}
document.addEventListener('change',e=>{if(e.target.id==='analytics')sessionStorage.setItem('analytics',e.target.checked?'yes':'no')})
document.onclick=async e=>{
 const a=e.target.closest('a'),b=e.target.closest('[data-act]')
 if(a?.id==='out')track(slug,'store')
 if(a&&a.origin===location.origin&&a.pathname.startsWith(root)&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){
 e.preventDefault();if(a.pathname.includes('/product/'))track(products.find(p=>route(p.id)===a.pathname.split('/').pop())?.id,'click')
 return navigate(a.href).catch(()=>note(t[48]))}
 if(!b)return
 const [op,id]=b.dataset.act.split(':')
 try{
 if(op==='search')return await navigate(root+'explore?search')
 if(op==='theme'){const mode=document.documentElement.dataset.mode==='dark'?'light':'dark';localStorage.setItem('mag-mode',mode);document.documentElement.dataset.mode=mode}
 if(op==='next'||op==='prev'||op==='goto')flip(id?Number(id):page+(op==='next'?1:-1))
 if(op==='more')browse.more()
 if(op==='heart'){
 if(saved.has(id))saved.delete(id);else saved.add(id)
 localStorage.setItem('mag-saved',JSON.stringify([...saved]))
 if(kind==='favourites')await render();else b.textContent=(saved.has(id)?'♥ ':'♡ ')+w[1]
 }
 if(op==='pair'){compare=compare.includes(id)?compare.filter(x=>x!==id):[...compare.slice(-1),id];browse.fill()}
 if(op==='helpful'||op==='report'){await rpc(op,{id});if(op==='report')note(t[31]);else await community()}
 if(op==='logout'){await db.auth.signOut({scope:'local'});sessionStorage.removeItem('analytics');location.replace(root)}
 if(op==='new'||op==='edit'){editing=id;await render();$('#editor').scrollIntoView()}
 if(op==='delete'||op==='approve'){if(op==='delete'&&!confirm(t[33]+'?'))return;await rpc(op==='delete'?op:'moderate',{id,state:'visible'});await render()}
 if(op==='generate'){
 const form=$('#editor'),body=form.elements.body
 if(body.value.trim().length<30||!form.elements.source.value||!form.elements.source.checkValidity())return note(t[34])
 const model=await window.LanguageModel.create()
 try{
 const draft=await model.prompt('Write a short editorial draft in '+lang+' based strictly on these notes. No added claims, customer opinions, medical advice or new facts. Return plain text only. '+body.value)
 form.elements.checked.checked=false
 const preview=document.createElement('textarea');preview.readOnly=true;preview.value=draft;preview.ariaLabel=ad[5];form.querySelector('[data-act=generate]').after(preview)
 }finally{model.destroy()}
 }
 if(op==='brief'){let f=new FormData($('#editor'));await navigator.clipboard.writeText('Draft only, in '+lang+'. Topic: '+f.get('title')+'. Use only the following verified public source. If unavailable, request evidence. Flag uncertainty; no medical claims, invented reviews or product promises. Include citations. Source: '+f.get('source'));note(t[42])}
 }catch{note(t[34])}
}
document.onsubmit=async e=>{
 e.preventDefault();const form=e.target,data=new FormData(form),v=Object.fromEntries(data),submit=e.submitter;submit.disabled=true
 try{
 if(form.id==='login'){
 const {data:session,error}=await db.auth.signInWithPassword(v);if(error)throw error
 factor=session.user.factors?.find(x=>x.status==='verified'&&x.factor_type==='totp')
 if(factor){$('#main').innerHTML='<form class="login" id="otp">'+field('MFA','code')+'<button>'+t[26]+'</button></form>';return}
 await afterLogin()
 }else if(form.id==='otp'){const {error}=await db.auth.mfa.challengeAndVerify({factorId:factor.id,code:v.code});if(error)throw error;await afterLogin()}
 else if(form.id==='post'){
 const target=slug, scores=[0,1,2,3].map(i=>Number(v['score'+i]))
 if(scores.some(Boolean)){if(!scores.every(Boolean))throw Error();v.scent=scores}
 const file=$('#attachment')?.files[0]
 if(file){if(!v.consent)throw Error();v.photo=await photo(file)}
 await rpc('post',{...v,target});form.reset();note(t[31])}
 else if(form.id==='bulk'){
 const batch=JSON.parse(v.batch)
 if(!Array.isArray(batch)||!batch.every(x=>['product','partner','offer','commission'].includes(x.kind)))throw Error()
 const count=await rpc('import',{batch});await render();note(t[42]+' · '+count)
 }
 else if(form.id==='editor'){
 let existing=manager.docs.find(x=>x.id===editing)
 const saved=await rpc('save',{...v,id:editing||crypto.randomUUID(),lang,revision:existing?.revision,products:data.getAll('products'),publish:submit.value==='publish'?new Date(v.date).toISOString():null})
 editing=saved.id;docs=(await rpc('index')).docs;refreshData();await render();note(t[42])}
 }catch{note(t[34])}finally{submit.disabled=false}
}
let startX
document.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true})
document.addEventListener('touchend',e=>{if($('.spread')&&Math.abs(startX-e.changedTouches[0].clientX)>65)flip(page+((startX>e.changedTouches[0].clientX)!==rtl?1:-1))})
document.onkeydown=e=>{if($('.spread')&&['ArrowLeft','ArrowRight'].includes(e.key))flip(page+((e.key==='ArrowRight')!==rtl?1:-1))}
async function start(){
 document.documentElement.dataset.mode=localStorage.getItem('mag-mode')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light')
 $('#notice').onclick=()=>$('#notice').close()
 const [feed,idx]=await Promise.all([fetch('/feed.json').then(r=>r.json()),Promise.race([rpc('index').catch(()=>null),new Promise(resolve=>setTimeout(resolve,3500,null))])])
 catalog=BeqvaFeed.decode(feed);products=catalog.products
 docs=idx?.docs||[];refreshData();await render();if(!idx)$('#network').textContent=t[48]
}
start().catch(()=>{$('#network').textContent=t[48]})
