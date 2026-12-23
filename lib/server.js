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
// the short links the TikTok and Instagram apps share lead to the full one. Only those sites are ever asked.
const follow=async link=>{let u=/^https?:/i.test(link)?link:'https://'+link;try{for(let i=0;i<4&&!Core.clip(u);i++){const x=new URL(u);if(!/^(www\.|m\.|vm\.|vt\.)?tiktok\.com$|^(www\.)?instagram\.com$/.test(x.hostname)||x.port)break;x.protocol='https:';const r=await fetch(x,{redirect:'manual',signal:AbortSignal.timeout(4000)}),to=r.headers.get('location');if(!to)break;u=new URL(to,x).href}}catch{}return Core.clip(u)?u:link};
// pool: {query, tx(fn)}
module.exports=({pool,setupCode,cronSecret,secure=true,notify=require('./notify')()})=>{let ready;
 const N=require('./notify'),hush=e=>sha('mail'+N.lk(e)).slice(0,32),locked=f=>pool.tx(async q=>{await q.query('select pg_advisory_xact_lock(513)');return f(store(q))}),salt=async()=>(await store(pool).get('private','salt')).v;
 const seal=(u,k)=>crypto.createHmac('sha256',k).update('stop'+u).digest('hex').slice(0,40),sealJob=(id,k)=>crypto.createHmac('sha256',k).update('rate'+id).digest('hex').slice(0,40),settings=async()=>(await Core.run('state',{},store(pool),{user:{role:'admin',uid:'owner'}})).settings;
 // marks the job first, so two runs at once can't send the same email twice; a failed one is unmarked and tried again next time
 const sendLater=async(id,kind,s,k,again)=>{let changed=false;const j=await locked(async db=>{const j=await db.get('jobs',id);if(!j||!N.okMail(j.email)||(!again&&N.sentOne(j,kind)))return null;changed=!!j.auto?.[kind];await db.put('jobs',id,{...j,auto:{...j.auto,[kind]:{for:N.about(kind,j),at:Date.now(),n:(j.auto?.[kind]?.n||(j.auto?.[kind]?1:0))+1}}});return j});if(!j)return'skipped';
  const u=hush(j.email),r=await notify.later(kind,j,s,{changed,team:kind==='booked'?(await store(pool).list('cleaners')).filter(c=>(j.cleaners||[]).includes(c.id)):[],review:`https://www.apelsinmaid.com/review?j=${id}&k=${sealJob(id,k)}`,stop:`https://www.apelsinmaid.com/api/stop?u=${u}&k=${seal(u,k)}`});
  if(r!=='sent')await locked(async db=>{const x=await db.get('jobs',id);if(x?.auto?.[kind]){const auto={...x.auto};if(j.auto?.[kind])auto[kind]=j.auto[kind];else delete auto[kind];await db.put('jobs',id,{...x,auto})}});return r};
 const same=(a,b)=>{const x=Buffer.from(String(a||'')),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y)};
 const init=()=>ready||=(async()=>{await pool.query('create table if not exists docs(coll text not null,id text not null,data jsonb not null,primary key(coll,id))');await pool.query("create index if not exists docs_date on docs(coll,(data->>'date'))");
  await pool.tx(async q=>{await q.query('select pg_advisory_xact_lock(513)');const db=store(q);if(await db.get('settings','main'))return;await db.put('private','salt',{v:crypto.randomBytes(24).toString('hex')});const s=Core.seed();for(const c in s)for(const id in s[c])await db.put(c,id,s[c][id])})})().catch(e=>{ready=null;throw e});
 return async(req,res)=>{const send=(code,body,h={})=>{res.writeHead(code,{'content-type':'application/json','cache-control':'no-store',...h});res.end(JSON.stringify(body))};
  try{const u=new URL(req.url,'http://x'),route=u.pathname.replace(/^\/api\/?/,'');await init();const db=store(pool);
   if(route==='file'){const f=await db.get('files',u.searchParams.get('id')||'');if(!f||!f.type)return send(404,{error:'Not found'});
    // videos live in parts; browsers ask for them a range at a time, and each answer stays inside one part
    if(f.parts){const base={'content-type':f.type,'accept-ranges':'bytes','cache-control':'public,max-age=31536000,immutable','x-content-type-options':'nosniff'},id=u.searchParams.get('id'),part=async i=>Buffer.from((await db.get('files',id+'-'+i)).b64,'base64'),m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
     if(m&&(m[1]||m[2])){const a=m[1]?+m[1]:Math.max(0,f.size-m[2]),z=m[1]&&m[2]?Math.min(+m[2],f.size-1):f.size-1;if(a>z)return send(416,{error:'Not found'},{'content-range':'bytes */'+f.size});const i=Math.floor(a/f.chunk),b=(await part(i)).subarray(a-i*f.chunk,z+1-i*f.chunk);res.writeHead(206,{...base,'content-length':b.length,'content-range':`bytes ${a}-${a+b.length-1}/${f.size}`});return res.end(b)}
     res.writeHead(200,{...base,'content-length':f.size});if(req.method!=='HEAD')for(let i=0;i<f.parts;i++)res.write(await part(i));return res.end()}
    res.writeHead(200,{'content-type':f.type,'cache-control':'public,max-age=31536000,immutable','x-content-type-options':'nosniff'});return res.end(Buffer.from(f.b64,'base64'))}
   if(route==='daily'){if(!cronSecret||!same(req.headers.authorization,'Bearer '+cronSecret))return send(401,{error:'Not allowed.'});if(!notify.on.email)return send(200,{ok:true,off:true});
    const s=await settings(),off=new Set((await db.list('nomail')).map(x=>x.id)),k=await salt(),list=N.due(await db.list('jobs'),s,Core.local().date,m=>off.has(hush(m))).slice(0,60),n={sent:0,failed:0,skipped:0};for(const x of list)n[await sendLater(x.id,x.kind,s,k)]++;return send(200,{ok:true,...n})}
   // the "stop these emails" link. Opening it only shows a button, because mail apps open links on their own.
   if(route==='stop'){const x=u.searchParams.get('u')||'',good=/^[0-9a-f]{32}$/.test(x)&&same(u.searchParams.get('k'),seal(x,await salt())),done=good&&req.method==='POST';if(done)await db.put('nomail',x,{at:Date.now()});
    res.writeHead(good?200:400,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex','referrer-policy':'no-referrer'});return res.end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Apelsin Maid emails</title><body style="margin:0;background:#eef7f1;color:#03381b;font:18px/1.5 Figtree,Helvetica,Arial,sans-serif"><main style="max-width:460px;margin:12vh auto;padding:0 20px"><img src="/logo.png" width="190" alt="Apelsin Maid"><h1>${done?'Done':good?'Stop these emails?':'That link didn’t work'}</h1><p>${done?'You won’t get follow-ups from us anymore. If you book a clean, we’ll still email you about that clean.':good?'You’ll still hear from us about any clean you book.':'Call or text (513) 643-9777 and we’ll take you off.'}</p>${good&&!done?'<form method="post"><button style="font:inherit;font-weight:bold;background:#ff7a14;color:#2b1200;border:0;border-radius:12px;padding:14px 24px">Stop the emails</button></form>':''}</main></body></html>`)}
   if(req.method!=='POST'||!/^application\/json/.test(req.headers['content-type']||''))return send(405,{error:'Not allowed.'});
   if(req.headers.origin&&new URL(req.headers.origin).host!==(req.headers['x-forwarded-host']||req.headers.host))return send(403,{error:'Not allowed.'});
   let body=req.body;if(body===undefined){let n=0;const c=[];for await(const x of req){n+=x.length;if(n>4.4e6)return send(413,{error:'Those photos are too big.'});c.push(x)}try{body=JSON.parse(Buffer.concat(c)||'{}')}catch{return send(400,{error:'Bad request.'})}}
   if(!body||typeof body!=='object')body={};
   const ip=String(req.headers['x-real-ip']||(req.headers['x-forwarded-for']||'').split(',')[0]||req.socket?.remoteAddress||''),ua=String(req.headers['user-agent']||''),area=u.searchParams.get('as')==='admin'?'admin':'team',name='am_'+area;
   const token=(req.headers.cookie||'').split(/; */).find(x=>x.startsWith(name+'='))?.slice(name.length+1),sid=token&&sha(token),ses=sid&&await db.get('sessions',sid),user=ses&&ses.exp>Date.now()&&ses.role===area?{role:ses.role,uid:ses.uid}:null;
   const cookie=(v,age)=>({'set-cookie':`${name}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure?'; Secure':''}`});
   if(route==='logout'){if(sid)await db.del('sessions',sid);return send(200,{ok:true},cookie('',0))}
   // a customer's review from the link in their email. It goes to Bek, and nowhere else.
   if(route==='rate'){const id=String(body.j||'').slice(0,60),stars=Math.round(+body.stars),clean=(v,n)=>String(v||'').replace(/[\u0000-\u0008\u000b-\u001f]/g,'').trim().slice(0,n);if(!id||!same(body.k,sealJob(id,await salt())))return send(400,{error:'That link didn’t work. Call or text (513) 643-9777 instead.'});if(!(stars>=1&&stars<=5))return send(400,{error:'Pick your stars.'});
    const got=await locked(async d=>{const j=await d.get('jobs',id),rid='job-'+id,old=await d.get('reviews',rid);if(!j)return null;if(old&&(old.status!=='new'||old.tries>=5))return{old:true};const[a,b]=String(j.name||'').trim().split(/\s+/),r={...old,name:a+(b?' '+b[0].toUpperCase()+'.':''),place:j.city||'',text:clean(body.text,1200),stars,source:'',status:'new',at:Date.now(),job:id,share:body.share===true,tries:(old?.tries||0)+1};await d.put('reviews',rid,r);return{j,r}});
    if(!got)return send(400,{error:'That link doesn’t work anymore. Call or text (513) 643-9777 instead.'});if(got.r)try{await notify.rated(got.r,got.j,await settings())}catch(e){console.error('messages',e.message)}return send(200,{ok:true})}
   if(route==='sendGoogle'){if(user?.role!=='admin')return send(401,{error:'Sign in again.'});const r=await db.get('reviews',String(body.id||'').slice(0,80)),j=r?.job&&await db.get('jobs',r.job),s=await settings(),k=await salt();
    if(!notify.on.email)return send(400,{error:'Email isn’t connected yet.'});if(!j||!N.okMail(j.email))return send(400,{error:'There’s no email address for this customer.'});if(!s.reviewLink)return send(400,{error:'Add your Google review link in Settings first.'});if(await db.get('nomail',hush(j.email)))return send(400,{error:'This customer asked us to stop these emails.'});
    if((j.auto?.google?.n||1)>=3)return send(400,{error:'You’ve already sent it 3 times. Call or text them instead.'});
    const x=await sendLater(j.id,'google',s,k,body.again===true);return x==='sent'?send(200,{ok:true}):send(400,{error:x==='skipped'?'You already sent it to them.':'The email didn’t go out. Try again.'})}
   if(route==='login')body.role=area;
   const visitor=route==='hit'&&!/bot|crawl|spider|preview|headless|monitor/i.test(ua)?sha([Core.local().date,ip,ua,(await db.get('private','salt')).v].join('|')).slice(0,24):null;
   if(route==='saveVideo'&&user?.role==='admin'&&body.mode==='link')body.link=await follow(String(body.link||''));
   const ctx={user,ip:sha(ip).slice(0,16),session:sid,visitor,setupCode,id:()=>crypto.randomBytes(8).toString('hex'),hash,verify};
   const out=Core.READS.includes(route)?await Core.run(route,body,db,ctx):await pool.tx(async q=>{await q.query('select pg_advisory_xact_lock(513)');return Core.run(route,body,store(q),ctx)});
   if(out.session){const t=crypto.randomBytes(32).toString('base64url'),days=area==='admin'?14:60;await db.put('sessions',sha(t),{...out.session,exp:Date.now()+days*864e5});return send(200,{ok:true},cookie(t,days*86400))}
   if(out._booked){const{id,quiet}=out._booked;delete out._booked;
    // the booking is already saved; a message that doesn't go out must never lose it
    try{const j=await db.get('jobs',id),s=(await Core.run('state',{},db,{user:{role:'admin',uid:'owner'}})).settings,sent=await notify.booked(j,s,quiet);
     if(Object.keys(sent).length){await pool.query("update docs set data=data||jsonb_build_object('sent',$2::jsonb) where coll='jobs' and id=$1",[id,JSON.stringify(sent)]);out.emailed=sent.email==='sent';out.texted=sent.text==='sent'}}catch(e){console.error('messages',e.message)}}
   if(out._tell){const{id,kind}=out._tell;delete out._tell;if(notify.on.email)try{const s=await settings(),r=s.auto[kind]?await sendLater(id,kind,s,await salt()):'skipped';if(r!=='skipped'&&area==='admin')out.emailed=r==='sent'}catch(e){console.error('messages',e.message)}}
   if(route==='state'&&!out.error)out.messages=notify.on;
   const{code,...rest}=out;send(out.error?code||400:200,rest)}
  catch(e){if(e.show)return send(400,{error:e.message});console.error(e);send(500,{error:'Something went wrong on our side. Please try again.'})}}};
