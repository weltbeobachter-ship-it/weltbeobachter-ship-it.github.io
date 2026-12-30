export const captions=[
'Barcode-Verzeichnis|Produkt, Marke oder GTIN|Offene Community-Daten. Namen und Mengen können je nach Variante abweichen. Vor der Verwendung das Etikett prüfen.|Quelle ansehen|Alle Marken|Mehr anzeigen|Daten herunterladen|Keine Treffer',
'Barcode directory|Product, brand or GTIN|Open community data. Names and quantities may differ by version. Check the package before use.|View source|All brands|Show more|Download data|No matches',
'دليل الباركود|منتج أو علامة أو رقم الباركود|بيانات مجتمعية مفتوحة. قد يختلف الاسم والحجم حسب الإصدار. راجع ملصق العبوة قبل الاستخدام.|راجع المصدر|كل العلامات|عرض المزيد|تنزيل البيانات|لا توجد نتائج',
'Barkod dizini|Ürün, marka veya GTIN|Açık topluluk verileri. Ad ve miktar sürüme göre değişebilir. Kullanmadan önce etiketi kontrol edin.|Kaynağı aç|Tüm markalar|Daha fazla|Verileri indir|Sonuç yok',
'Katalog kodów kreskowych|Produkt, marka lub GTIN|Otwarte dane społeczności. Nazwy i ilości mogą się różnić. Przed użyciem sprawdź etykietę.|Zobacz źródło|Wszystkie marki|Pokaż więcej|Pobierz dane|Brak wyników',
'Справочник штрихкодов|Продукт, марка или GTIN|Открытые данные сообщества. Название и объём зависят от версии. Перед использованием проверьте этикетку.|Источник|Все марки|Ещё|Скачать данные|Нет результатов'
].map(x=>x.split('|'))
export function labels(host,rows,L,esc,norm){
 const c=captions[L],brands=[...new Set(rows.map(r=>r[1]))]
 const url=new URL(location.href)
 host.innerHTML='<h1>'+c[0]+'</h1><p>'+c[2]+'</p><p><a href="https://world.openbeautyfacts.org/data" rel="noreferrer">Open Beauty Facts</a> · <a href="https://opendatacommons.org/licenses/odbl/1.0/">ODbL 1.0</a> · <a download href="/labels.json">'+c[6]+'</a></p><div class="filters"><input dir="auto" type="search" aria-label="'+c[1]+'" placeholder="'+c[1]+'"><select aria-label="'+c[4]+'"><option value="">'+c[4]+'</option>'+brands.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select></div><p role="status"></p><div class="codes"></div><button class="pill">'+c[5]+'</button>'
 const [q,b,status,list,more]=['input','select','[role=status]','.codes','button'].map(s=>host.querySelector(s))
 q.value=url.searchParams.get('gtin')||''
 let n=24
 function show(){
 const words=norm(q.value).split(' ')
 const items=rows.filter(([code,brand,name,size])=>(!b.value||b.value===brand)&&words.every(w=>norm([code,brand,name,size].join(' ')).includes(w)))
 status.textContent=items.length?items.length+' / '+rows.length:c[7]
 list.innerHTML=items.slice(0,n).map(([code,brand,name,size])=>'<article><small dir="auto">'+esc(brand)+'</small><h3 dir="auto">'+esc(name)+'</h3><bdi>'+esc(size)+' · GTIN '+esc(code)+'</bdi><p><a rel="noreferrer" href="https://world.openbeautyfacts.org/product/'+encodeURIComponent(code)+'">'+c[3]+' ↗</a></p></article>').join('')
 more.hidden=n>=items.length
 }
 more.onclick=()=>{n+=24;show()};q.oninput=b.onchange=()=>{n=24;show()};show()
}
