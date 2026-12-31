export const aliases={
 'laptop-sleeve':'cosrx-advanced-snail-96-mucin-power-essence-100ml',
 'bamboo-desk-organiser':'beauty-of-joseon-glow-serum-propolis-niacinamide-30ml',
 'foldable-valet-tray':'cosrx-low-ph-good-morning-gel-cleanser-150ml',
 'compact-table-lamp':'anua-niacinamide-10-txa-4-serum-30ml',
 'slim-card-holder':'herschel-tyler-wallet-black'
}
export const route=id=>Object.hasOwn(aliases,id)?aliases[id]:id
export const beauty=p=>['fragrances','k-beauty','makeup','personal-care','beauty-skincare'].includes(p.category)
export const norm=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9\p{L}]+/gu,' ').trim()
export const key=s=>norm(s).replaceAll(' ','-')
export const words=[
'Marken|Merkliste|Ähnliche Produkte|Format|Zum Shop|Anzeige|Duft',
'Brands|Favourites|Similar products|Format|Visit BEQVA|Advertisement|Scent',
'العلامات|المفضلة|منتجات مشابهة|الحجم والتركيز|زيارة متجر BEQVA|إعلان|الرائحة',
'Markalar|Favoriler|Benzer ürünler|Format|BEQVA mağazası|Reklam|Koku',
'Marki|Ulubione|Podobne produkty|Format|Sklep BEQVA|Reklama|Zapach',
'Бренды|Избранное|Похожие продукты|Формат|Магазин BEQVA|Реклама|Аромат'
].map(x=>x.split('|'))
export const specs=p=>p.name.match(/\d+(?:[.,]\d+)?\s*(?:ml|g|stk)\b|eau de (?:parfum|toilette|cologne)|\b(?:edt|edp|extrait|parfum)\b/gi)||[]
import {extra} from './editorial.mjs'
export const notes={
 ...Object.fromEntries(extra.map(p=>[p.id,['https://world.openbeautyfacts.org/product/'+p.code,...p.notes.map(s=>s+' · Open Beauty Facts (ODbL)')]])),
'laptop-sleeve':['https://www.cosrx.com/collections/snail-mucin/products/advanced-snail-96-mucin-power-essence-new-original',
'Eine feuchtigkeitsspendende Essenz mit 96 % Schneckensekretfiltrat. Nach dem Toner dünn auftragen und vor der Creme sanft einklopfen.',
'A hydrating essence with 96% snail secretion filtrate. Spread a thin layer after toner and gently pat it in before moisturiser.',
'خلاصة مرطّبة تحتوي على 96٪ من رشاحة إفراز الحلزون. بعد التونر، وزّع طبقة رقيقة وربّت عليها بلطف قبل المرطب.',
'%96 salyangoz salgısı filtratı içeren nemlendirici esans. Tonikten sonra ince bir tabaka sürün ve kremden önce hafifçe tamponlayın.',
'Nawilżająca esencja z 96% filtratu ze śluzu ślimaka. Po toniku delikatnie wklep cienką warstwę przed kremem.',
'Увлажняющая эссенция с 96% фильтрата секрета улитки. После тоника распределите тонким слоем и мягко вбейте перед кремом.'],
'bamboo-desk-organiser':['https://beautyofjoseon.com/products/glow-serum-propolis-niacinamide',
'Propolis und Niacinamid stehen im Mittelpunkt dieses Serums. Zwei bis drei Tropfen in die Handfläche geben und sanft im Gesicht verteilen.',
'This serum pairs propolis with niacinamide. Dispense two or three drops into your palm and spread gently over the face.',
'يجمع سيروم غلو بين العكبر والنياسيناميد. ضع قطرتين إلى ثلاث في راحة اليد ثم وزّعها بلطف على الوجه.',
'Bu serum propolis ve niasinamidi birleştirir. Avucunuza iki veya üç damla alıp yüzünüze nazikçe yayın.',
'Serum łączy propolis z niacynamidem. Nałóż dwie lub trzy krople na dłoń i delikatnie rozprowadź na twarzy.',
'Сыворотка сочетает прополис и ниацинамид. Нанесите две или три капли на ладонь и мягко распределите по лицу.'],
'foldable-valet-tray':['https://www.cosrx.com/products/low-pH-good-morning-gel-cleanser',
'Ein leicht saures Reinigungsgel. Auf feuchter Haut aufschäumen und abspülen.',
'A mildly acidic cleansing gel. Lather on damp skin and rinse away.',
'جل تنظيف مائل إلى الحموضة. دلّكه على بشرة مبللة حتى تتكوّن رغوة ثم اشطفه.',
'Hafif asidik temizleme jeli. Nemli ciltte köpürtüp durulayın.',
'Lekko kwaśny żel do mycia. Spień na wilgotnej skórze i spłucz.',
'Слабокислый гель для умывания. Вспеньте на влажной коже и смойте.'],
'compact-table-lamp':['https://anua.com/products/niacinamide-10-txa-4-serum-2',
'Niacinamid trifft hier auf Tranexamsäure. Die Formel enthält außerdem Glycerin und Panthenol.',
'Niacinamide and tranexamic acid are paired with glycerin and panthenol in this formula.',
'تجمع تركيبة هذا السيروم النياسيناميد وحمض الترانيكساميك، وتحتوي كذلك على الغليسرين والبانثينول.',
'Bu formülde niasinamid ve traneksamik aside gliserin ve pantenol eşlik eder.',
'Formuła łączy niacynamid i kwas traneksamowy z gliceryną oraz pantenolem.',
'В формуле ниацинамид и транексамовая кислота сочетаются с глицерином и пантенолом.']}
notes['beqva-jean-paul-gaultier-le-male-eau-de-toilette-75-ml']=['https://www.jeanpaulgaultier.com/us/en_US/p/range-le-male/le-male-eau-de-toilette-000000000065120122',
'Im Eau de Toilette trifft kühle Minze auf Lavendel und warme Vanille. Beim Vergleich mit Le Parfum auf die genaue Bezeichnung achten.',
'In the Eau de Toilette, cool mint meets lavender and warm vanilla. Check the concentration when comparing this bottle with Le Parfum.',
'في نسخة أو دو تواليت يلتقي انتعاش النعناع بالخزامى ودفء الفانيليا. عند المقارنة مع لو بارفان انتبه إلى اسم الإصدار بجوار الحجم.',
'Eau de Toilette sürümünde serin nane, lavanta ve sıcak vanilya buluşur. Le Parfum ile karşılaştırırken sürüm adına bakın.',
'W wodzie toaletowej chłodna mięta spotyka lawendę i ciepłą wanilię. Przy porównaniu z Le Parfum sprawdź nazwę wersji.',
'В туалетной воде прохлада мяты сочетается с лавандой и тёплой ванилью. При сравнении с Le Parfum уточните название версии.']
export const portraits=['beqva-carolina-herrera-good-girl-edp-50-ml','beqva-jean-paul-gaultier-le-male-eau-de-toilette-75-ml','beqva-lanc-me-la-vie-est-belle-eau-de-parfum-50-ml','beqva-mugler-alien-eau-de-parfum-30-ml']
notes[portraits[0]]=['https://www.carolinaherrera.com/ww/en/p-fragrance/good-girl-eau-de-parfum',...'Jasmin und Tuberose treffen auf Kakao und geröstete Tonkabohne. Kaffee und Mandel setzen einen herben Akzent.|Jasmine and tuberose meet cocoa and roasted tonka. Coffee and almond give the floral accord a darker edge.|يلتقي الياسمين ومسك الروم بالكاكاو وحبوب التونكا المحمصة. تضيف القهوة واللوز تباينًا مع الطابع الزهري.|Yasemin ve sümbültebere kakao ve kavrulmuş tonka eşlik eder. Kahve ve badem çiçeksi kokuyla kontrast oluşturur.|Jaśmin i tuberoza łączą się z kakao i prażoną tonką. Kawa i migdał przełamują kwiatowy charakter.|Жасмин и тубероза сочетаются с какао и обжаренными бобами тонка. Кофе и миндаль оттеняют цветочный аккорд.'.split('|')]
notes[portraits[2]]=['https://www.lancome-usa.com/fragrance/fragrance-by-collection/la-vie-est-belle/la-vie-est-belle-eau-de-parfum/100606.html',...'Erdiges Patschuli rahmt die Iris ein. Vanille und Zuckerwatte bilden einen süßen Kontrast.|Earthy patchouli frames the iris accord. Vanilla and spun sugar bring out its sweeter side.|يحيط الباتشولي بطابعه الترابي بالسوسن، فيما تضيف الفانيليا ونفحة غزل البنات جانبًا حلوًا.|Topraksı paçuli iris notasını çevreler. Vanilya ve pamuk şeker tatlı bir karşılık verir.|Ziemista paczula podkreśla irys. Wanilia i wata cukrowa wnoszą słodki kontrast.|Землистая нота пачули обрамляет ирис. Ваниль и сахарная вата добавляют сладость.'.split('|')]
notes[portraits[3]]=['https://www.mugler.com/fragrance/womens-fragrances/alien/alien-eau-de-parfum/3439600056921.html',...'Sambac-Jasmin steht im Zentrum. Cashmeran und weißer Amber geben der Blüte einen warmen Rahmen.|Sambac jasmine is the focal point. Cashmeran and white amber lend warmth to the floral accord.|يتصدر ياسمين السامباك المشهد، ويمنح الكاشميران والعنبر الأبيض النغمة الزهرية دفئًا.|Sambak yasemini ön planda. Kaşmeran ve beyaz amber çiçeksi akora sıcaklık katar.|Na pierwszym planie jest jaśmin sambac. Kaszmeran i biała ambra dodają mu ciepła.|В центре композиции жасмин самбак. Кашмеран и белая амбра придают ему тепло.'.split('|')]
