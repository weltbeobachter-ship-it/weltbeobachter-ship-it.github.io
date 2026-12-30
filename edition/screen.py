"""Offline screening. No import to the shop or publication. Input: Open Beauty Facts CSV.gz."""
import csv,gzip,sys,re,json,hashlib
from pathlib import Path
src,dest=map(Path,sys.argv[1:])
assert dest.is_dir() and not dest.resolve().is_relative_to(Path.cwd().resolve())
csv.field_size_limit(5000000)
def valid(code):
 return len(code) in (8,12,13,14) and code.isascii() and code.isdigit() and not code.startswith('0000') and sum(int(d)*(3 if i%2 else 1) for i,d in enumerate(reversed(code)))%10==0
rows={}
seen=set()
with gzip.open(src,'rt',encoding='utf8') as f:
 for p in csv.DictReader(f,delimiter='\t'):
  c=p['code']
  if not valid(c) or c.zfill(14) in rows: continue
  name,brand,size,cat,inci=(p[k].strip() for k in ['product_name','brands_en','quantity','categories_en','ingredients_text'])
  if not 3<=len(name)<=130 or not 2<=len(brand)<=65 or brand in ('null','unknown','none','sans-marque') or ',' in brand:continue
  if not re.fullmatch(r'\d{1,4}([.,]\d+)?\s*(ml|g|l|cl|oz)',size,re.I):continue
  if not re.search(r'beauty|parfum|fragrance|perfume|make.up|maquillage|lips|mascara|lipstick|foundation|eye.shadow|hair|shampoo|shampoing|cheveu|skin|face|facial|body|corps|visage|hand cream|shower|gel douche|soap|savon|hygiene|deodorant|sunscreen|cosm|cream|crème|conditioner|moisturiz|serum|sérum|cleans|balsam|lotion',cat,re.I):continue
  if re.search(r'tooth|dentif|mouthwash|supplement|food|dog|pet food|oral care|nutri|laundry|detergent|dishwash|animal|toilet paper',cat+' '+name,re.I):continue
  if re.search(r'https?:|@|[<>]|www\.',name+brand+cat+inci,re.I):continue
  image=p['image_url']
  if not image.startswith('https://images.openbeautyfacts.org/images/products/') or c not in image.replace('/',''):continue
  key=re.sub(r'\W','',' '.join((brand,name,size)).casefold())
  if key in seen:continue
  seen.add(key)
  ok=40<=len(inci)<=3500 and inci.count(',')>=3 and bool(p['image_ingredients_url'])
  rows[c.zfill(14)]=dict(gtin=c,name=name,brand_tag=brand,quantity=size,category=cat,source='https://world.openbeautyfacts.org/product/'+c,reference=image,ingredients_candidate=inci if ok else None,review_required=True,publish=False)
out=sorted(rows.values(),key=lambda x:not x['ingredients_candidate'])
print(len(out),sum(bool(x['ingredients_candidate']) for x in out))
(dest/'candidates.json').write_text(json.dumps(dict(source='https://world.openbeautyfacts.org/data',license='https://opendatacommons.org/licenses/odbl/1.0/',sha256=hashlib.sha256(src.read_bytes()).hexdigest(),records=out),ensure_ascii=False),encoding='utf8')
