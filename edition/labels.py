"""Build a separate attributed public reference index; never import reviews, images or claims."""
from pathlib import Path
import json,re,unicodedata,collections
source=json.loads(Path('../../magazin-review/candidates.json').read_text(encoding='utf8'))
brands="NIVEA|AXE|L'Oréal|Le Petit Marseillais|Head & Shoulders|Yves Rocher|Cien|Balea|Neutrogena|essence|Sanex|Carrefour|Cosmia|Andrélon|Lavera|Bee Beauty|Catrice|DOP|Kruidvat|Weleda|CeraVe|Palmolive|Monsavon|Bioderma|La Roche-Posay|Dove|alverde|ISANA|Pantene|Mixa|Le Petit Olivier|NIVEA MEN|Ushuaïa|e.l.f.|Garnier|Vichy|Eucerin|Avène|Rituals|Maybelline|Schwarzkopf|Dior|Chanel|Milani|Guerlain|Kiehl's|COSRX|Lancôme|Lush|Syoss|Olay|Rexona|Old Spice|Bourjois|Revlon|Clarins|Clinique|Dove Men+Care|Fa|Sebamed|Batiste|Nuxe|L'Oréal Paris|The Ordinary|NYX|KIKO Milano|Benefit|SVR|Lidl|Schauma|Bepanthen|L'Occitane|MAC|Dr. Hauschka|Garnier Fructis|Garnier SkinActive|Hada Labo|L'Oréal Men Expert|essence cosmetics|Caudalie|Guhl|Ziaja|Kneipp|Balea MEN|Mixa Bébé|Kérastase|Aussie|elmex|TRESemmé|Rimmel|Vaseline|Labello|Carmex|Lactovit|Reebok|Adidas|Hugo Boss|Jean Paul Gaultier|Gucci|Burberry|Yves Saint Laurent|Kiko|Prada|Armani".split('|')
def norm(s):return re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',s.casefold()))
names={norm(x):x for x in brands}
groups=['parfum|fragrance|perfume','shampoo|hair|cheveux|conditioner','make.up|mascara|lipstick|foundation|eyeliner|nail polish|eyeshadow|concealer','face|facial|skin care|serum|sérum|moisturiz','body|hand cream|shower|soap|deodorant|antiperspirant|savon|lotion|sun[s ]']
stats=collections.Counter()
rows=[]
seen=set()
for p in source['records']:
 b=names.get(norm(p['brand_tag']))
 n=p['name']
 c=p['gtin']
 q=p['quantity'].replace(',','.').lower().replace(' ','')
 k=next((i for i,pat in enumerate(groups) if re.search(pat,p['category'],re.I)),None)
 if not b or k is None:stats['brand/category']+=1;continue
 if not re.fullmatch(r"[\w À-ž+&%:.’'()–/-]{4,90}",n) or norm(n)==norm(b) or re.search(r'null|testeur|unknown|tester|inconnu|\d{7}|@|www|^test\b',n,re.I):stats['name']+=1;continue
 if not re.fullmatch(r'\d+(?:\.\d+)?(?:ml|g|l|cl)',q) or not 0<float(re.match(r'[\d.]+',q)[0])<=2000:stats['size']+=1;continue
 sizes=re.findall(r'(?<![\d.,])(\d+(?:[.,]\d+)?)\s*(ml|cl|g|l)\b',n.lower())
 if any(a.replace(',','.')+u!=q for a,u in sizes):stats['conflict']+=1;continue
 if not re.fullmatch(r'\d{8}|\d{12,14}',c) or sum(int(x)*(1 if i%2==0 else 3) for i,x in enumerate(reversed(c)))%10 or p['source']!='https://world.openbeautyfacts.org/product/'+c:stats['code']+=1;continue
 key=(b,norm(n),q)
 if key in seen:stats['repeat']+=1;continue
 seen.add(key)
 rows.append([c,b,n,q,k])
print(len(rows),stats)
assert len(rows)+sum(stats.values())==len(source['records'])
Path('site/labels.json').write_text(json.dumps(dict(source='https://world.openbeautyfacts.org/data',credit='Adapted from Open Beauty Facts contributors. Filtered by BEQVA, brand and quantity normalized. No images or ingredients reproduced.',license='https://opendatacommons.org/licenses/odbl/1.0/',columns=['gtin','brand','source_name','quantity','group'],groups=['fragrance','hair','makeup','skin','body'],records=sorted(rows,key=lambda x:(x[1].casefold(),x[2]))),ensure_ascii=False),encoding='utf8')
