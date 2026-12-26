// Runs the whole thing on this computer with a throwaway database: node dev.js
const http=require('http'),fs=require('fs'),path=require('path'),{PGlite}=require('@electric-sql/pglite');
module.exports=async(port=3000,extra={})=>{const db=new PGlite(),pool={query:(s,p)=>db.query(s,p),tx:f=>db.transaction(f)},api=require('./lib/server')({pool,setupCode:process.env.SETUP_CODE||'orange',secure:false,settle:0,...extra});
const T={html:'text/html; charset=utf-8',js:'text/javascript',css:'text/css',png:'image/png',jpg:'image/jpeg',mp4:'video/mp4',webp:'image/webp'};
const s=http.createServer((q,r)=>{const p=decodeURIComponent(q.url.split('?')[0]);if(p.startsWith('/api/'))return api(q,r);let f=path.join(__dirname,'public',path.normalize(p==='/'?'/index.html':p));if(!path.extname(f))f+='.html';if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});fs.createReadStream(f).pipe(r)});
await new Promise(k=>s.listen(port,k));return{server:s,db,port:s.address().port}};
if(require.main===module)module.exports(+process.env.PORT||3000).then(x=>console.log('http://localhost:'+x.port));
