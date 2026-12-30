import {createServer} from 'node:http'
import {readFileSync as read,existsSync,statSync} from 'node:fs'
import {resolve,extname,sep} from 'node:path'
const base=resolve('dist')
createServer((req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname
 if(path==='/'){res.writeHead(302,{Location:'/de/'});return res.end()}
 let file=resolve(base,'.'+path)
 if(!file.startsWith(base+sep)){res.writeHead(403);return res.end()}
 if(!existsSync(file)&&/^\/(ar|de|pl|en|tr|ru)\//.test(path))file=resolve(base,path.split('/')[1],'index.html')
 if(existsSync(file)&&statSync(file).isDirectory())file+='/index.html'
 if(!existsSync(file)){res.writeHead(404);return res.end()}
 for(const line of read('dist/_headers','utf8').split('/art/*')[0].split('\n').slice(1))if(line.includes(': ')){const [k,v]=line.trim().split(': ');res.setHeader(k,v)}
 res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.webp':'image/webp','.js':'text/javascript','.css':'text/css','.json':'application/json'})[extname(file)]||'text/plain')
 res.end(read(file))
}).listen(48172,'127.0.0.1',()=>console.log('http://127.0.0.1:48172/de/'))
