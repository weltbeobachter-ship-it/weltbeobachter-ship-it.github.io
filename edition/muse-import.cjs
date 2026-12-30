// Run from the trusted magazine edition directory. Review decisions must be outside the delivery.
const fs=require('node:fs'),path=require('node:path'),sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
const [manifest,inbox,approval,flag]=process.argv.slice(2)
if(!manifest||!inbox)throw Error('node muse-import.cjs products.json inbox [trusted-approval.json --apply]')
const raw=fs.readFileSync(manifest)
if(sha(raw)!=='a8807f383399c8f87c50079cedb8b6168b91176856b69c547b09b7e483bce951')throw Error('Catalog mismatch')
const records=new Map(JSON.parse(raw).map(r=>[r.filename,r]))
const read=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''))
const apply=flag==='--apply', approved=approval?read(approval):{}, labels=new Map(read('site/labels.json').records.map(([id,...r])=>[id,r]))
const file='muse-art.json',art=read(file),hashes=new Set(Object.values(art).flatMap(x=>[x.input,x.output]))
let sharp;try{sharp=require('sharp')}catch{sharp=require('../../commercial-candidate-20261203/node_modules/sharp')}
async function run(){
 const pending=[]
 for(const name of fs.readdirSync(inbox)){
 const p=path.join(inbox,name),r=records.get(name),st=fs.lstatSync(p)
 if(!r||!st.isFile()||st.size>20000000)throw Error('Unexpected file or size: '+name)
 const id=r.gtin,row=labels.get(id)
 if(!row||row[0]!==r.brand||row[1]!==r.source_name||row[2]!==r.size||Object.hasOwn(art,id))throw Error('Product mismatch or already assigned: '+id)
 const buf=fs.readFileSync(p),input=sha(buf),img=sharp(buf,{limitInputPixels:16777216,failOn:'warning'})
 const m=await img.metadata()
 if(m.format!=='webp'||m.width!==m.height||m.width<1024||m.hasAlpha||(m.pages||1)!==1)throw Error('Invalid WebP: '+id)
 const data=await img.resize(1200,1200,{withoutEnlargement:true}).webp({quality:90}).toBuffer(),output=sha(data)
 if((await sharp(data).stats()).entropy<2||hashes.has(input)||hashes.has(output))throw Error('Flat or duplicate image: '+id)
 hashes.add(input);hashes.add(output)
 const a=approved[r.product_id]
 if(apply&&(!a||a.sha256!==input||!['packaging','rights','quality','content'].every(k=>a[k]===true)))throw Error('Missing trusted review: '+id)
 pending.push({name,id,input,output,data})
 console.log(r.product_id,input)
 }
 if(!apply||!pending.length)return
 fs.mkdirSync('site/art/muse',{recursive:true})
 for(const {name,id,input,output,data} of pending){
 const dest='site/art/muse/'+name
 if(fs.existsSync(dest)){if(sha(fs.readFileSync(dest))!==output)throw Error('Existing file: '+name)}
 else fs.writeFileSync(dest,data,{flag:'wx'})
 art[id]={input,output}
 }
 fs.writeFileSync(file+'.new',JSON.stringify(art,null,2)+'\n',{flag:'wx'})
 fs.renameSync(file+'.new',file)
}
run().catch(e=>{console.error(e.message);process.exitCode=1})
