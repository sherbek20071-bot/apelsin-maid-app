// Turns web requests into Core.run calls: database, sign-in cookies, passwords, uploaded photos.
const crypto=require('crypto'),{promisify}=require('util'),scrypt=promisify(crypto.scrypt),Core=require('./core');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const hash=async p=>{const s=crypto.randomBytes(16);return s.toString('hex')+':'+(await scrypt(p,s,64)).toString('hex')};
const DUMMY='00'.repeat(16)+':'+'00'.repeat(64);
const verify=async(p,h)=>{const[s,k]=(h||DUMMY).split(':'),x=await scrypt(p,Buffer.from(s,'hex'),64);return crypto.timingSafeEqual(x,Buffer.from(k,'hex'))&&!!h};
// one simple table; q is anything with query(sql,params) -> {rows}
const store=q=>({
 get:async(c,id)=>{const r=await q.query('select data from docs where coll=$1 and id=$2',[c,id]);return r.rows[0]?{...r.rows[0].data,id}:null},
 list:async(c,{from,to}={})=>{const p=[c];let w='coll=$1';if(from){p.push(from);w+=` and data->>'date'>=$${p.length}`}if(to){p.push(to);w+=` and data->>'date'<=$${p.length}`}return(await q.query('select id,data from docs where '+w,p)).rows.map(r=>({...r.data,id:r.id}))},
 put:async(c,id,d)=>{const{id:_,...x}=d;await q.query('insert into docs(coll,id,data) values($1,$2,$3::jsonb) on conflict(coll,id) do update set data=excluded.data',[c,id,JSON.stringify(x)])},
 del:async(c,id)=>{await q.query('delete from docs where coll=$1 and id=$2',[c,id])}});
// pool: {query, tx(fn)}
module.exports=({pool,setupCode,secure=true})=>{let ready;
 const init=()=>ready||=(async()=>{await pool.query('create table if not exists docs(coll text not null,id text not null,data jsonb not null,primary key(coll,id))');await pool.query("create index if not exists docs_date on docs(coll,(data->>'date'))");
  await pool.tx(async q=>{await q.query('select pg_advisory_xact_lock(513)');const db=store(q);if(await db.get('settings','main'))return;await db.put('private','salt',{v:crypto.randomBytes(24).toString('hex')});const s=Core.seed();for(const c in s)for(const id in s[c])await db.put(c,id,s[c][id])})})().catch(e=>{ready=null;throw e}).catch(e=>{ready=null;throw e});
 return async(req,res)=>{const send=(code,body,h={})=>{res.writeHead(code,{'content-type':'application/json','cache-control':'no-store',...h});res.end(JSON.stringify(body))};
  try{const u=new URL(req.url,'http://x'),route=u.pathname.replace(/^\/api\/?/,'');await init();const db=store(pool);
   if(route==='file'){const f=await db.get('files',u.searchParams.get('id')||'');if(!f)return send(404,{error:'Not found'});res.writeHead(200,{'content-type':f.type,'cache-control':'public,max-age=31536000,immutable','x-content-type-options':'nosniff'});return res.end(Buffer.from(f.b64,'base64'))}
   if(req.method!=='POST'||!/^application\/json/.test(req.headers['content-type']||''))return send(405,{error:'Not allowed.'});
   if(req.headers.origin&&new URL(req.headers.origin).host!==(req.headers['x-forwarded-host']||req.headers.host))return send(403,{error:'Not allowed.'});
   let body=req.body;if(body===undefined){let n=0;const c=[];for await(const x of req){n+=x.length;if(n>4.4e6)return send(413,{error:'Those photos are too big.'});c.push(x)}try{body=JSON.parse(Buffer.concat(c)||'{}')}catch{return send(400,{error:'Bad request.'})}}
   if(!body||typeof body!=='object')body={};
   const ip=String(req.headers['x-real-ip']||(req.headers['x-forwarded-for']||'').split(',')[0]||req.socket?.remoteAddress||''),ua=String(req.headers['user-agent']||''),area=u.searchParams.get('as')==='admin'?'admin':'team',name='am_'+area;
   const token=(req.headers.cookie||'').split(/; */).find(x=>x.startsWith(name+'='))?.slice(name.length+1),sid=token&&sha(token),ses=sid&&await db.get('sessions',sid),user=ses&&ses.exp>Date.now()&&ses.role===area?{role:ses.role,uid:ses.uid}:null;
   const cookie=(v,age)=>({'set-cookie':`${name}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`});
   if(route==='logout'){if(sid)await db.del('sessions',sid);return send(200,{ok:true},cookie('',0))}
   if(route==='login')body.role=area;
   const visitor=route==='hit'&&!/bot|crawl|spider|preview|headless|monitor/i.test(ua)?sha([Core.local().date,ip,ua,(await db.get('private','salt')).v].join('|')).slice(0,24):null;
   const ctx={user,ip:sha(ip).slice(0,16),session:sid,visitor,setupCode,id:()=>crypto.randomBytes(8).toString('hex'),hash,verify};
   const out=Core.READS.includes(route)?await Core.run(route,body,db,ctx):await pool.tx(async q=>{await q.query('select pg_advisory_xact_lock(513)');return Core.run(route,body,store(q),ctx)});
   if(out.session){const t=crypto.randomBytes(32).toString('base64url'),days=area==='admin'?14:60;await db.put('sessions',sha(t),{...out.session,exp:Date.now()+days*864e5});return send(200,{ok:true},cookie(t,days*86400))}
   const{code,...rest}=out;send(out.error?code||400:200,rest)}
  catch(e){if(e.show)return send(400,{error:e.message});console.error(e);send(500,{error:'Something went wrong on our side. Please try again.'})}}};
