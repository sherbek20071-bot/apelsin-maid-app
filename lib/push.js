// Pop-up alerts on Bek's own phone and computers. Each device that taps "Turn on alerts" is one saved row.
const crypto=require('crypto'),web=require('web-push');
// only the companies that run browser alerts are ever contacted
const OK=/^(fcm\.googleapis\.com|([\w-]+\.)*push\.apple\.com|([\w-]+\.)*push\.services\.mozilla\.com|([\w-]+\.)*notify\.windows\.com)$/;
const idOf=e=>crypto.createHash('sha256').update(e).digest('hex').slice(0,40);
module.exports=({store,locked,send=web.sendNotification.bind(web)})=>{let keys;
 const key=async()=>keys||=await locked(async d=>{const k=await d.get('private','push');if(k)return{publicKey:k.publicKey,privateKey:k.privateKey};const n=web.generateVAPIDKeys();await d.put('private','push',n);return n});
 const good=s=>{try{const u=new URL(s.endpoint);return u.protocol==='https:'&&!u.port&&!u.username&&OK.test(u.hostname)&&s.endpoint.length<1500&&/^[\w-]{80,100}=*$/.test(s.keys.p256dh)&&/^[\w-]{16,32}=*$/.test(s.keys.auth)}catch{return false}};
 // a device stops getting alerts when it signs out, or when the password changes
 const rows=async()=>{const db=store(),l=await db.list('push'),live=[];for(const x of l)if(await db.get('sessions',x.sid))live.push(x);else await db.del('push',x.id);return live};
 const one=async(x,m)=>{const k=await key();try{await send(x.sub,JSON.stringify(m),{vapidDetails:{subject:'https://www.apelsinmaid.com',...k},TTL:86400,urgency:'high',timeout:5000});return true}catch(e){if([404,410].includes(e.statusCode))await store().del('push',x.id);else console.error('alert failed',e.statusCode||e.code||e.name);return false}};
 return{key:async()=>(await key()).publicKey,idOf,
  on:async(sub,sid,phone)=>{if(!good(sub))return false;const db=store(),l=(await db.list('push')).sort((a,b)=>a.at-b.at);for(const x of l.slice(0,Math.max(0,l.length-19)))await db.del('push',x.id);await db.put('push',idOf(sub.endpoint),{sub:{endpoint:sub.endpoint,keys:{p256dh:sub.keys.p256dh,auth:sub.keys.auth}},sid,phone,at:Date.now()});return true},
  off:async e=>store().del('push',idOf(String(e||''))),
  test:async(e,m)=>{const x=(await rows()).find(x=>x.id===idOf(String(e||'')));return!!x&&one(x,m)},
  // says whether a phone got it, so the backup text to Bek's cell is only sent when no phone did
  all:async m=>{try{const l=await rows(),r=await Promise.all(l.map(x=>one(x,m)));return{sent:r.filter(Boolean).length,phone:l.some((x,i)=>r[i]&&x.phone)}}catch(e){console.error('alerts',e.name);return{sent:0,phone:false}}}}};
