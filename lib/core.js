// All the rules of the business live here. The server runs this file; the preview runs the same file in the browser.
(function(root,make){if(typeof module==='object'&&module.exports)module.exports=make();else root.Core=make()})(this,()=>{
const TZ='America/New_York';
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const min=t=>{const[a,b]=String(t||'').split(':');return a*60+ +b},hhmm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
const nice=t=>{const m=min(t),h=Math.floor(m/60);return(h%12||12)+(m%60?':'+String(m%60).padStart(2,'0'):'')+(h<12?' AM':' PM')};
const local=(ms=Date.now())=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(ms).map(x=>[x.type,x.value]));return{date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`}};
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)},dow=d=>new Date(d+'T12:00:00Z').getUTCDay();
const isDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&!isNaN(new Date(d+'T12:00:00Z')),isTime=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t||'');
const str=(v,n=200)=>String(v??'').trim().slice(0,n),num=v=>{const x=parseFloat(v);return isFinite(x)&&x>=0?Math.round(x*100)/100:0};
const SERVICES=[
 {id:'standard',name:'Standard',hours:3,list:['Dust every room top to bottom','Kitchen: counters, sink, stovetop, fronts','Bathrooms: toilet, shower, tub, mirrors','Vacuum and mop floors','Empty and reline bins']},
 {id:'deep',name:'Deep clean',hours:5,list:['Everything in a standard clean','Baseboards and trim by hand','Doors, frames, switches and vents','Inside the microwave','Behind and beside appliances','Grout scrubbed, limescale removed']},
 {id:'moveout',name:'Move in or out',hours:5,list:['Inside all cabinets and drawers','Inside oven, fridge, freezer, dishwasher','Baseboards, doors and frames','Interior windows and sills','Inside closets and shelving','Bathrooms descaled']},
 {id:'construction',name:'Construction',hours:6,list:['Dust ceilings, walls and ledges','Vents, fixtures and fans','Film, stickers and paint specks off','Windows, tracks and frames','HEPA vacuum, then damp clean','Second pass once dust settles','Walkthrough with the customer']},
 {id:'airbnb',name:'Airbnb turnover',hours:4,list:['Strip and change linens','Make beds to match the listing','Bathrooms cleaned, fresh towels out','Restock amenities','Fridge cleared, dishes put away','Vacuum and mop','Final photo check']}];
// Prices. inc = kinds of clean that already cover it. Bek changes the numbers in Settings; these are where they start.
const EXTRAS=[
 {id:'oven',name:'Inside the oven',price:35,mins:30,inc:['moveout']},
 {id:'fridge',name:'Inside the fridge',price:35,mins:30,inc:['moveout']},
 {id:'cabinets',name:'Inside kitchen cabinets',price:40,mins:35,inc:['moveout']},
 {id:'laundry',name:'Laundry, wash and fold',price:25,mins:30,per:'load',many:'loads'},
 {id:'dishes',name:'Dishes',price:20,mins:20,inc:['airbnb']},
 {id:'windows',name:'Inside windows',price:8,mins:8,per:'window',many:'windows',inc:['moveout','construction']},
 {id:'blinds',name:'Blinds',price:8,mins:8,per:'blind',many:'blinds'},
 {id:'baseboards',name:'Baseboards by hand',price:40,mins:40,inc:['deep','moveout']},
 {id:'walls',name:'Wipe down walls',price:45,mins:40,inc:['construction']},
 {id:'room',name:'Extra room, like an office or loft',price:25,mins:25,per:'room',many:'rooms'},
 {id:'basement',name:'Finished basement',price:50,mins:45},
 {id:'pets',name:'Pets at home',price:20,mins:15,task:'Pet hair: second pass on floors and furniture'},
 {id:'heavy',name:'Extra dirty, hasn’t been cleaned in months',price:60,mins:60,task:'Extra time on heavy buildup'}];
const SIZES=['Under 1,500 sq ft','1,500 to 1,999','2,000 to 2,499','2,500 to 2,999','3,000 to 3,499','3,500 to 3,999','4,000 or more'];
const PRICING={v:2,beds:[130,155,185,235,260,290],bath:25,sizes:[0,25,40,60,85,110,140],more:{deep:45,moveout:80,construction:120,airbnb:-30},off:{weekly:20,biweekly:15,monthly:10},extras:Object.fromEntries(EXTRAS.map(x=>[x.id,x.price]))};
// price lists saved before v2: move only the numbers nobody changed
const fresh=p=>p.v?p:{...p,v:2,beds:p.beds.map((n,i)=>i===4&&n===285?260:i===5&&n===335?290:n),more:{...p.more,airbnb:p.more.airbnb===-20?-30:p.more.airbnb}};
// what Bek typed on the Pricing page, made safe. Anything empty or wrong keeps the old number.
const priceList=(P,p)=>{const pc=(v,d)=>{const x=Math.round(parseFloat(v));return isFinite(x)?Math.max(-90,Math.min(500,x)):d},pr=(v,d)=>{const x=parseFloat(v);return isFinite(x)&&x>=0?Math.min(9999,Math.round(x*100)/100):d},each=(o,n,f)=>Object.fromEntries(Object.keys(o).map(k=>[k,f(n?.[k],o[k])]));
 return{v:2,beds:P.beds.map((d,i)=>pr(p.beds?.[i],d)),bath:pr(p.bath,P.bath),sizes:P.sizes.map((d,i)=>pr(p.sizes?.[i],d)),more:each(P.more,p.more,pc),off:each(P.off,p.off,(v,d)=>Math.max(0,Math.min(90,pc(v,d)))),extras:each(P.extras,p.extras,pr)}};
// a TikTok or Instagram link turned into the player that goes on the site
const clip=u=>{let x;try{x=new URL(/^https?:/i.test(u)?u:'https://'+u)}catch{return null}const host=x.hostname.replace(/^(www|m)\./,'');let m;
 if(host==='tiktok.com'&&(m=/\/(?:video|v)\/(\d{8,25})/.exec(x.pathname)))return{site:'TikTok',src:`https://www.tiktok.com/player/v1/${m[1]}?rel=0`};
 if(host==='instagram.com'&&(m=/^\/(?!share\/)(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]{5,40})/.exec(x.pathname)))return{site:'Instagram',src:`https://www.instagram.com/${m[1]==='p'?'p':'reel'}/${m[2]}/embed/`};
 return null};
const VIDEO={title:'Greg lives in the oven. Follow along.',text:'He’s two years of pizza grease and he’s not leaving quietly. We post new episodes and cleaning tips on our socials. Move-out cleans include inside the oven, so sorry, Greg.'},VIDEO_PART=24e5,VIDEO_MAX=80e6;
const ACCESS={home:'Someone will be home',unsure:'Not sure yet if anyone will be home',open:'Nobody home, door left unlocked',key:'Nobody home, key left out',code:'Nobody home, door or garage code'};
const cleanExtras=(service,x)=>{const out={};for(const e of EXTRAS){const n=Math.min(e.per?40:1,Math.floor(+x?.[e.id]||0));if(n>0&&!(e.inc||[]).includes(service))out[e.id]=n}return out};
const extraName=(e,n)=>e.per?`${e.name}, ${n} ${n>1?e.many:e.per}`:e.name;
const tasks=(service,extras)=>{const x=cleanExtras(service,extras);return EXTRAS.filter(e=>x[e.id]).map(e=>e.task||extraName(e,x[e.id]))};
const quote=(p,{service,beds,baths,size,freq,extras})=>{const b=Math.max(1,Math.min(6,Math.ceil(+beds||1))),base=p.beds[b-1]+p.bath*Math.max(1,+baths||1)+(p.sizes[+size]||0),clean=Math.round(base*(1+(p.more[service]||0)/100)/5)*5,x=cleanExtras(service,extras),
 lines=EXTRAS.filter(e=>x[e.id]).map(e=>[extraName(e,x[e.id]),(p.extras[e.id]||0)*x[e.id]]),sum=lines.reduce((n,l)=>n+l[1],clean),pct=p.off[freq]||0,off=Math.round(sum*pct/100);
 return{clean,lines,pct,off,total:Math.round(sum-off)}};
const DEFAULTS={pricing:PRICING,sitePrices:false,phone:'(513) 643-9777',alertEmail:'',mailAddress:'',reviewLink:'',auto:{booked:true,quote:true,remind:true,review:true,again:true},owner:'Bek',open:'08:00',close:'21:00',days:[1,2,3,4,5],capacity:1,gap:30,leadHours:24,horizon:60,homes:'1,000+',years:'2+',referral:25,services:SERVICES,
 policy:['Cancel or move your clean free up to 24 hours before it starts.','Cancel with less than 24 hours’ notice and there’s no refund.','Your card is charged after the clean, not before.','Not happy with a spot? Tell us within 24 hours and we re-clean it free.','If we arrive and can’t get in, it counts as a late cancellation.','Tell us about pets, and put away cash and valuables before we arrive.']};
const HOLD=['new','quoted','booked','done'];
const overlap=(a,b,c,d)=>min(a)<min(d)&&min(c)<min(b);
// everything that stands in the way of this date and time. No answer means it's free.
const conflicts=({jobs,blocks=[],settings,team=[]},{id,date,start,end,cleaners=[]})=>{
 const out=[];if(!date||!start||!end)return out;
 const same=jobs.filter(j=>j.id!==id&&j.date===date&&HOLD.includes(j.status)&&j.start&&overlap(start,end,j.start,j.end));
 for(const b of blocks)if(b.date===date&&(!b.start||overlap(start,end,b.start,b.end)))out.push({hard:true,text:`Time off${b.note?': '+b.note:''}${b.start?`, ${nice(b.start)} to ${nice(b.end)}`:', all day'}`});
 let peak=0;for(const p of [start,...same.map(j=>j.start)].filter(t=>min(t)>=min(start)&&min(t)<min(end)))peak=Math.max(peak,same.filter(j=>min(j.start)<=min(p)&&min(j.end)>min(p)).length);
 if(peak>=settings.capacity)for(const j of same)out.push({hard:true,text:`${j.name||'Someone'} already has ${nice(j.start)} to ${nice(j.end)}`});
 else for(const j of same)for(const c of cleaners)if((j.cleaners||[]).includes(c))out.push({hard:true,text:`${team.find(t=>t.id===c)?.name||'That cleaner'} is already at ${j.name||'another job'} from ${nice(j.start)} to ${nice(j.end)}`});
 // not on top of each other, but too close to drive between
 if(settings.gap)for(const j of jobs)if(j.id!==id&&j.date===date&&HOLD.includes(j.status)&&j.start&&!same.includes(j)&&(settings.capacity<2||cleaners.some(c=>(j.cleaners||[]).includes(c)))){const g=Math.max(min(start)-min(j.end),min(j.start)-min(end));if(g<settings.gap)out.push({text:`Only ${g} minutes between this and ${j.name||'another job'}, ${nice(j.start)} to ${nice(j.end)}`})}
 if(!settings.days.includes(dow(date)))out.push({text:`You’re normally closed on ${DAYS[dow(date)]}s`});
 if(min(start)<min(settings.open)||min(end)>min(settings.close))out.push({text:`Outside your hours, ${nice(settings.open)} to ${nice(settings.close)}`});
 return out};
const hoursFor=(settings,service,beds,extras)=>{const x=cleanExtras(service,extras);return(settings.services.find(s=>s.id===service)?.hours||3)+(+beds>=4?1:0)+Math.ceil(EXTRAS.reduce((n,e)=>n+(x[e.id]||0)*e.mins,0)/30)/2};
const slots=(data,{service,beds,extras,from,count=31},now=Date.now())=>{const s=data.settings,today=local(now).date,soon=local(now+s.leadHours*36e5),dur=Math.min(hoursFor(s,service,beds,extras)*60,min(s.close)-min(s.open)),out={};
 for(let i=0;i<Math.min(count,45);i++){const date=addDays(from,i),day=[];if(date>=today&&date<=addDays(today,s.horizon)&&s.days.includes(dow(date)))for(let m=min(s.open);m+dur<=min(s.close);m+=60){const start=hhmm(m),end=hhmm(m+dur);day.push({start,end,ok:date+start>=soon.date+soon.time&&!conflicts(data,{date,start,end}).some(c=>c.hard)&&!conflicts({...data,blocks:[]},{date,start:hhmm(Math.max(0,m-(s.gap||0))),end:hhmm(Math.min(1439,m+dur+(s.gap||0)))}).some(c=>c.hard)})}out[date]=day}return out};

const publicSettings=s=>({phone:s.phone,owner:s.owner,homes:s.homes,years:s.years,referral:s.referral,policy:s.policy,days:s.days,open:s.open,close:s.close,horizon:s.horizon,pricing:s.sitePrices?s.pricing:null,video:s.video||null});
const seed=()=>({settings:{main:{...DEFAULTS}},
 cleaners:{bek:{name:'Bek',role:'Owner',about:'Reads every request himself and comes back with your price, usually within a couple of hours. Answers his own phone.',active:true,show:true,order:0}},
 reviews:Object.fromEntries([['King','Cincinnati','Cleaners are very nice and great, they pay attention on every small detail and took care of everything, one of the best companies I hired, would call them again 100%','Google'],['Nargiza Ruzimurodova','Cincinnati','Great service! My house has never looked this clean. Fast, professional, and worth every penny.','Google'],['Jagwinder Singh','Cincinnati','They were really respectful and did a phenomenal job in general. Definitely recommend giving them a shot.','Google'],['Julia','Mason','They did an amazing job with my move-in cleaning, everything was spotless, and they paid great attention to detail. Highly recommend them to anyone looking for a reliable and professional cleaning company.','']].map(([name,place,text,source],i)=>['r'+i,{name,place,text,source,stars:5,status:'posted',at:i}])),
 photos:Object.fromEntries([['kitchen','Kitchen clean',1.41,'There was a counter under there.'],['oven','Oven clean',.54,'Burnt-on grease, gone.'],['stove','Stove clean',.65,'Cooktop, door and inside.'],['bedroom','Bedroom clean',1.39,'Turns out it has a floor.'],['fridge','Fridge clean',.5,'Every shelf, every seal.'],['freezer','Freezer clean',.91,'Down to the bare drawer.'],['office','Office clean',1.25,'You can walk through it now.']].map(([k,title,shape,note],i)=>[k,{title,shape,note,before:`photos/${k}-before.webp`,after:`photos/${k}-after.webp`,at:i,show:true}]))});

// db: get(coll,id) list(coll,{from,to}) put(coll,id,data) del(coll,id)
// ctx: user {role,uid}|null, now, id(), hash(pw), verify(pw,hash), visitor (hash), ip
const PUBLIC=['site','avail','book','review','hit','login','setup','status'],READS=['site','avail','state','myjobs','status'];
const run=async(route,b={},db,ctx)=>{
 const now=ctx.now||Date.now(),today=local(now).date,me=ctx.user,err=(error,more)=>({error,...more}),settings=async()=>{const s={...DEFAULTS,...await db.get('settings','main')};if(!s.hours2&&s.close==='18:00')s.close='21:00';return{...s,pricing:fresh(s.pricing)}};
 const limit=async(key,max,mins)=>{const k=key.slice(0,120),d=await db.get('limits',k);if(d&&d.until>now){if(d.n>=max)return false;await db.put('limits',k,{...d,n:d.n+1})}else await db.put('limits',k,{n:1,until:now+mins*6e4});return true};
 const range=async(from,to)=>({jobs:await db.list('jobs',{from,to}),blocks:await db.list('blocks',{from,to}),settings:await settings()});
 if(!PUBLIC.includes(route)&&!me)return err('Please sign in.',{code:401});

 // the public website
 if(route==='site'){const s=await settings();return{settings:publicSettings(s),reviews:(await db.list('reviews')).filter(r=>r.status==='posted').sort((a,b)=>a.at-b.at).map(({name,place,text,source,stars})=>({name,place,text,source,stars})),
  team:(await db.list('cleaners')).filter(c=>c.active&&c.show).sort((a,b)=>(a.order??9)-(b.order??9)).map(({name,role,experience,best,languages,about,checked,photo})=>({name,role,experience,best,languages,about,checked,photo})),
  jobs:(await db.list('photos')).filter(p=>p.show).sort((a,b)=>a.at-b.at).map(({title,note,shape,before,after})=>({title,note,shape,before,after}))}}
 if(route==='avail'){const from=isDate(b.from)?b.from:today;return{slots:slots(await range(from,addDays(from,45)),{...b,from},now)}}
 if(route==='hit'){if(!ctx.visitor)return{ok:true};const k=today+ctx.visitor,d=await db.get('days',today)||{date:today,views:0,visitors:0},first=!await db.get('seen',k);if(first){await db.put('seen',k,{date:today});if(!d.visitors)for(const x of await db.list('seen',{to:addDays(today,-1)}))await db.del('seen',x.id)}await db.put('days',today,{date:today,views:d.views+1,visitors:d.visitors+(first?1:0)});return{ok:true}}
 if(route==='book'){const s=await settings(),svc=s.services.find(x=>x.id===b.category),phone=str(b.phone,30),email=str(b.email,120),name=(str(b.first_name,60)+' '+str(b.last_name,60)).trim();
  if(!svc)return err('Pick a type of clean.');if(!str(b.first_name))return err('Add your first name.');if(phone.replace(/\D/g,'').length<10&&!/^\S+@\S+\.\S+$/.test(email))return err('Add a phone number or an email so we can reach you.');if(b.policy!==true)return err('Please read and accept the booking policy.');
  let time={date:'',start:'',end:''};
  if(b.date){if(!isDate(b.date)||!isTime(b.start))return err('Pick a date and time.');const got=slots(await range(b.date,b.date),{service:svc.id,beds:b.bedrooms,extras:b.extras,from:b.date,count:1},now)[b.date].find(x=>x.start===b.start);if(!got?.ok)return err('Sorry, that time isn’t available anymore. Please pick another one.',{code:409,taken:true});time={date:b.date,start:got.start,end:got.end}}
  if(!await limit('book'+ctx.ip,8,60))return err('That’s a lot of bookings at once. Please call us instead.');
  if(time.date&&(!str(b.address1,200)||!str(b.city,80)))return err('Add your street address and city so we can find you.');
  const freq=Object.hasOwn(s.pricing.off,b.frequency)?b.frequency:'onetime',extras=cleanExtras(svc.id,b.extras),size=/^[0-6]$/.test(b.size)?String(b.size):'',price=quote(s.pricing,{service:svc.id,beds:b.bedrooms,baths:b.bathrooms,size,freq,extras}).total;
  const id=ctx.id();await db.put('jobs',id,{...time,status:'new',source:'site',service:svc.id,freq,extras,size,access:Object.hasOwn(ACCESS,b.access)?b.access:'',beds:str(b.bedrooms,5),baths:str(b.bathrooms,5),name,phone,email,address:str(b.address1,200),apt:str(b.apt,40),city:str(b.city,80),state:str(b.state,2).toUpperCase(),zip:str(b.zip,10),customerNote:str(b.notes,1000),sms:b.sms_consent===true,ref:str(b.ref,12),price,sitePrice:s.sitePrices?price:0,paid:false,cleaners:[],office:'',notes:'',entry:str(b.entry,500),checklist:[...svc.list,...tasks(svc.id,extras)].map(t=>({t,done:false})),policyAt:now,policyText:s.policy,created:now});const quiet=!await limit('msg'+(phone.replace(/\D/g,'').slice(-10)||'-'),4,1440)|!await limit('msg'+(email.toLowerCase()||'-'+ctx.ip),4,1440);return{ok:true,...time,...(s.sitePrices?{price}:{}),_booked:{id,quiet:!!quiet}}}
 if(route==='review'){if(!str(b.name)||str(b.text).length<5)return err('Add your name and a few words.');const stars=Math.round(+b.stars);if(!(stars>=1&&stars<=5))return err('Pick your stars.');if(!await limit('review'+ctx.ip,4,60))return err('Thanks, we already have your review.');await db.put('reviews',ctx.id(),{name:str(b.name,60),place:str(b.place,60),text:str(b.text,1200),stars,source:'',status:'new',at:now});return{ok:true}}

 // signing in
 if(route==='status')return{role:me?.role||null,needsSetup:!(await db.list('admins')).length};
 if(route==='setup'){if((await db.list('admins')).length)return err('Already set up. Sign in instead.');if(!await limit('setup'+ctx.ip,10,15))return err('Too many tries. Wait 15 minutes.');if(!ctx.setupCode||b.code!==ctx.setupCode)return err('That setup code isn’t right.');if(String(b.pass||'').length<10)return err('Use at least 10 characters for your password.');await db.put('admins','owner',{hash:await ctx.hash(b.pass)});return{session:{role:'admin',uid:'owner'}}}
 if(route==='login'){const user=str(b.user,60).toLowerCase(),key='login'+(b.role==='admin'?'admin':user)+ctx.ip;if(!await limit(key,8,15)||!await limit('loginip'+ctx.ip,40,15))return err('Too many tries. Wait 15 minutes and try again.');
  const who=b.role==='admin'?await db.get('admins','owner'):(await db.list('cleaners')).find(c=>c.login===user&&c.active&&c.hash);
  if(!await ctx.verify(String(b.pass||''),who?.hash))return err('That login didn’t match. Check it and try again.');await db.del('limits',key.slice(0,120));return{session:b.role==='admin'?{role:'admin',uid:'owner'}:{role:'team',uid:who.id}}}

 // the cleaner app: only their own jobs, never prices, phone numbers or office notes
 if(me.role==='team'){if(!['myjobs','clockin','clockout','tick','complete'].includes(route))return err('Not allowed.',{code:403});const c=await db.get('cleaners',me.uid);if(!c||!c.active)return err('This login is switched off.',{code:401});
  const mine=async()=>(await db.list('jobs',{from:addDays(today,-14),to:addDays(today,45)})).filter(j=>(j.cleaners||[]).includes(me.uid)&&['booked','done'].includes(j.status)),shifts=async()=>(await db.list('shifts')).filter(x=>x.cleaner===me.uid),open=(await shifts()).find(x=>!x.out);
  if(route==='myjobs'){const s=await settings(),sh=await shifts();return{me:{name:c.name,photo:c.photo},today,phone:s.phone,open:open||null,count:sh.length,shifts:sh.filter(x=>x.in>now-31*864e5).map(({id,job,in:i,out})=>({id,job,in:i,out})),
   jobs:(await mine()).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)).map(j=>({id:j.id,date:j.date,start:j.start,end:j.end,status:j.status,service:j.service,serviceName:s.services.find(x=>x.id===j.service)?.name||'Clean',beds:j.beds,baths:j.baths,name:(j.name||'').split(' ')[0],address:j.address,apt:j.apt||'',city:j.city||'',state:j.state||'',zip:j.zip,notes:j.notes,entry:j.entry,access:ACCESS[j.access]||'',checklist:j.checklist}))}}
  if(route==='clockout'){if(!open)return err('You’re not clocked in.');await db.put('shifts',open.id,{...open,out:now});return{ok:true,ms:now-open.in,count:(await shifts()).length}}
  const j=(await mine()).find(x=>x.id===b.job);if(!j)return err('That job isn’t on your list anymore.');
  if(route==='clockin'){if(open)return err('You’re already clocked in. Clock out first.');if(j.date!==today)return err('You can clock in on the day of the job.');if(j.status==='done')return err('This job is already complete.');await db.put('shifts',ctx.id(),{cleaner:me.uid,job:j.id,date:today,in:now,out:null});return{ok:true,count:(await shifts()).length}}
  if(route==='tick'){if(j.status==='done')return err('This job is already complete.');const l=j.checklist.map((x,i)=>i===b.i?{...x,done:b.done===true,by:c.name}:x);await db.put('jobs',j.id,{...j,checklist:l});return{ok:true}}
  if(route==='complete'){if(!open||open.job!==j.id)return err('Clock in to this job first.');await db.put('shifts',open.id,{...open,out:now});await db.put('jobs',j.id,{...j,status:'done',doneAt:now});return{ok:true,ms:now-open.in,count:(await shifts()).length}}
  }

 if(me.role!=='admin')return err('Not allowed.',{code:403});
 if(route==='state')return{today,now,jobs:await db.list('jobs'),cleaners:(await db.list('cleaners')).map(({hash,...c})=>({...c,hasLogin:!!hash})),shifts:await db.list('shifts'),reviews:await db.list('reviews'),photos:await db.list('photos'),blocks:await db.list('blocks'),days:await db.list('days'),settings:await settings()};
 if(route==='saveJob'){const old=b.id&&await db.get('jobs',b.id),s=await settings(),svc=s.services.find(x=>x.id===b.service);if(b.id&&!old)return err('That job was deleted.');if(!svc)return err('Pick a type of clean.');if(!str(b.name))return err('Add the customer’s name.');
  if(!['new','quoted','booked','done','cancelled','lost'].includes(b.status))return err('Pick a status.');const timed=!!b.date;
  if(timed&&(!isDate(b.date)||!isTime(b.start)||!isTime(b.end)||min(b.end)<=min(b.start)))return err('Check the date and times. The end has to be after the start.');if(!timed&&['booked','done'].includes(b.status))return err('Pick a date and time to book it.');
  if(b.status==='booked'&&!(old?.policyAt||b.policy===true))return err('Read the customer the booking policy first.',{policy:true});
  const j={...(old||{source:'admin',created:now,ref:'',customerNote:''}),date:timed?b.date:'',start:timed?b.start:'',end:timed?b.end:'',status:b.status,service:svc.id,freq:str(b.freq,20)||'onetime',beds:str(b.beds,5),baths:str(b.baths,5),name:str(b.name,120),phone:str(b.phone,30),email:str(b.email,120),address:str(b.address,200),apt:str(b.apt,40),city:str(b.city,80),state:str(b.state,2).toUpperCase(),zip:str(b.zip,10),price:num(b.price),ownPrice:b.ownPrice===true,paid:b.paid===true,cleaners:(Array.isArray(b.cleaners)?b.cleaners:[]).map(x=>str(x,40)).slice(0,12),office:str(b.office,2000),notes:str(b.notes,2000),entry:str(b.entry,500),extras:cleanExtras(svc.id,b.extras),size:/^[0-6]$/.test(b.size)?String(b.size):'',access:Object.hasOwn(ACCESS,b.access)?b.access:''};
  const lines=(Array.isArray(b.checklist)?b.checklist:svc.list).map(x=>str(x,160)).filter(Boolean).slice(0,40);j.checklist=lines.map(t=>old?.checklist?.find(x=>x.t===t)||{t,done:false});
  if(!old?.policyAt&&b.policy===true){j.policyAt=now;j.policyText=s.policy}if(b.status==='done'&&!j.doneAt)j.doneAt=now;if(b.status==='quoted'&&old?.status!=='quoted')j.quotedAt=now;
  if(timed&&HOLD.includes(j.status)&&b.force!==true){const r=await range(j.date,j.date),c=conflicts({...r,team:await db.list('cleaners')},{...j,id:b.id});if(c.length)return err('That time isn’t clear.',{code:409,conflicts:c})}
  const id=b.id||ctx.id();delete j.id;await db.put('jobs',id,j);
  // the customer hears about it when a coming job gets booked, or a booked one moves
  const tell=j.status==='booked'&&j.date>=today&&j.email&&(old?.status!=='booked'||['date','start','address','apt','city'].some(k=>(old[k]||'')!==j[k]));return{ok:true,id,...(tell?{_tell:id}:{})}}
 const del={delJob:'jobs',delShift:'shifts',delReview:'reviews',delPhoto:'photos',delBlock:'blocks'}[route];
 if(del){const d=await db.get(del,str(b.id,60));if(d&&del==='photos')for(const k of['before','after'])if(d[k]?.startsWith('/api/file'))await db.del('files',d[k].split('id=')[1]);await db.del(del,str(b.id,60));return{ok:true}}
 const image=async(v,old)=>{if(!v)return old||'';const m=/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(v);if(!m)return old||'';if(m[2].length>2e6)throw Object.assign(Error('That photo is too big.'),{show:true});const id=ctx.id()+ctx.id();await db.put('files',id,{type:m[1],b64:m[2]});if(old?.startsWith('/api/file'))await db.del('files',old.split('id=')[1]);return'/api/file?id='+id};
 if(route==='savePricing'){const s=await settings();await db.put('settings','main',{...s,pricing:priceList(s.pricing,b.pricing||{}),sitePrices:b.sitePrices===true});return{ok:true}}
 // a video comes in as parts, in order, because one request can't carry it all
 const dropVideo=async id=>{const v=id&&await db.get('files',id);if(!v)return;for(let i=0;i<v.parts;i++)await db.del('files',id+'-'+i);await db.del('files',id)};
 if(route==='videoPart'){let u=await db.get('private','upload');if(b.i===0){if(u)for(let i=0;i<u.n;i++)await db.del('files',u.vid+'-'+i);if(!['video/mp4','video/quicktime','video/webm'].includes(b.type))return err('That isn’t a video we can use. Try an MP4.');if(!(b.size>0&&b.size<=VIDEO_MAX))return err('That video is too long. Try a shorter one.');u={vid:ctx.id()+ctx.id(),n:0,size:Math.round(b.size),type:b.type==='video/webm'?b.type:'video/mp4'}}
  if(!u||(b.i!==0&&b.id!==u.vid)||b.i!==u.n)return err('The upload got interrupted. Please try again.');const total=Math.ceil(u.size/VIDEO_PART),want=u.n===total-1?u.size-VIDEO_PART*(total-1):VIDEO_PART,d=String(b.data||'');if(!/^[A-Za-z0-9+/]+=*$/.test(d)||Math.floor(d.replace(/=+$/,'').length*3/4)!==want)return err('The upload got interrupted. Please try again.');
  await db.put('files',u.vid+'-'+u.n,{b64:d});await db.put('private','upload',{...u,n:u.n+1});return{ok:true,id:u.vid}}
 if(route==='saveVideo'){const s=await settings(),old=s.video;if(b.mode==='original'){if(old){await dropVideo(old.file);if(old.poster)await db.del('files',old.poster.split('id=')[1])}await db.put('settings','main',{...s,video:null});return{ok:true}}
  const title=str(b.title,120),text=str(b.text,600);if(!title)return err('Add a headline to go next to the video.');let v={...(old||{}),title,text};
  if(b.mode==='upload'){const u=await db.get('private','upload');if(!u||u.vid!==b.id||u.n!==Math.ceil(u.size/VIDEO_PART))return err('The upload didn’t finish. Please try again.');await db.put('files',u.vid,{type:u.type,size:u.size,parts:u.n,chunk:VIDEO_PART});await db.del('private','upload');await dropVideo(old?.file);v={title,text,file:u.vid,src:'/api/file?id='+u.vid,poster:await image(b.poster,old?.poster)}}
  if(b.mode==='link'){const k=clip(str(b.link,500));if(!k)return err('That link didn’t work. Open the video on TikTok or Instagram, tap Share, then Copy link.');await dropVideo(old?.file);if(old?.poster)await db.del('files',old.poster.split('id=')[1]);v={title,text,site:k.site,embed:k.src,link:str(b.link,500)}}
  await db.put('settings','main',{...s,video:v});return{ok:true}}
 if(route==='saveCleaner'){const old=b.id&&await db.get('cleaners',b.id),login=str(b.login,60).toLowerCase();if(!str(b.name))return err('Add their name.');const all=await db.list('cleaners');
  if(login&&!/^[a-z0-9._-]{3,}$/.test(login))return err('The login name needs 3 or more letters or numbers, no spaces.');if(login&&all.some(c=>c.login===login&&c.id!==b.id))return err('Someone already has that login name.');if(b.pass&&String(b.pass).length<8)return err('Give them a password of at least 8 characters.');if(b.pass&&!login)return err('Add a login name to go with the password.');
  const id=b.id||ctx.id(),c={...(old||{order:all.length}),name:str(b.name,60),role:str(b.role,60)||'Cleaner',phone:str(b.phone,30),experience:str(b.experience,80),best:str(b.best,80),languages:str(b.languages,80),about:str(b.about,500),checked:b.checked===true,show:b.show===true,active:b.active!==false,rate:num(b.rate),login,photo:await image(b.photo,old?.photo)};
  delete c.id;if(b.pass)c.hash=await ctx.hash(String(b.pass));if(!login)delete c.hash;await db.put('cleaners',id,c);if(old&&(b.pass||!c.active||!login))for(const x of await db.list('sessions'))if(x.uid===id)await db.del('sessions',x.id);return{ok:true,id}}
 if(route==='saveShift'){const old=b.id&&await db.get('shifts',b.id);if(!b.cleaner||!(+b.in>0))return err('Pick a cleaner and a start time.');if(b.out&&+b.out<=+b.in)return err('Clock-out has to be after clock-in.');await db.put('shifts',b.id||ctx.id(),{...(old||{job:str(b.job,60)}),cleaner:str(b.cleaner,60),in:+b.in,out:b.out?+b.out:null,date:local(+b.in).date,edited:now});return{ok:true}}
 if(route==='saveReview'){const old=b.id&&await db.get('reviews',b.id),stars=Math.round(+b.stars);if(!str(b.name)||!str(b.text))return err('Add their name and what they said.');if(!(stars>=1&&stars<=5))return err('Pick 1 to 5 stars.');await db.put('reviews',b.id||ctx.id(),{at:now,...old,name:str(b.name,60),place:str(b.place,60),text:str(b.text,1200),source:str(b.source,40),stars,status:['posted','new','hidden'].includes(b.status)?b.status:'posted'});return{ok:true}}
 if(route==='savePhoto'){const old=b.id&&await db.get('photos',b.id);if(!str(b.title))return err('Give it a name, like Oven clean.');const before=await image(b.before,old?.before),after=await image(b.after,old?.after);if(!before||!after)return err('Add both photos, before and after.');await db.put('photos',b.id||ctx.id(),{at:now,...old,title:str(b.title,80),note:str(b.note,120),shape:Math.max(.45,Math.min(1.8,+b.shape||old?.shape||1.33)),before,after,show:b.show!==false});return{ok:true}}
 if(route==='saveBlock'){if(!isDate(b.date))return err('Pick a day.');const part=isTime(b.start)&&isTime(b.end)&&min(b.end)>min(b.start);await db.put('blocks',ctx.id(),{date:b.date,start:part?b.start:'',end:part?b.end:'',note:str(b.note,80)});return{ok:true}}
 if(route==='saveSettings'){const s=await settings();if(!isTime(b.open)||!isTime(b.close)||min(b.close)<=min(b.open))return err('Check your opening hours.');const days=(b.days||[]).map(Number).filter(d=>d>=0&&d<7);if(!days.length)return err('Pick at least one day you’re open.');const pricing=b.pricing?priceList(s.pricing,b.pricing):s.pricing;
  const alertEmail=b.alertEmail==null?s.alertEmail:str(b.alertEmail,120);if(alertEmail&&!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(alertEmail))return err('Check the email address for new request alerts.');
  const reviewLink=b.reviewLink==null?s.reviewLink:str(b.reviewLink,300);if(reviewLink&&!/^https:\/\/[^\s<>"]+$/.test(reviewLink))return err('The review link has to start with https://');
  const policy=(b.policy||[]).map(x=>str(x,240)).filter(Boolean).slice(0,15);if(!policy.length)return err('The policy needs at least one line.');
  await db.put('settings','main',{...s,hours2:true,pricing,sitePrices:b.sitePrices==null?s.sitePrices:b.sitePrices===true,phone:str(b.phone,30),alertEmail,reviewLink,mailAddress:b.mailAddress==null?s.mailAddress:str(b.mailAddress,200),auto:b.auto?Object.fromEntries(Object.keys(DEFAULTS.auto).map(k=>[k,b.auto[k]===true])):s.auto,open:b.open,close:b.close,days,capacity:Math.max(1,Math.min(20,Math.round(+b.capacity)||1)),gap:b.gap==null?s.gap:Math.min(180,Math.round(num(b.gap))),leadHours:Math.min(336,num(b.leadHours)),horizon:Math.max(7,Math.min(365,Math.round(+b.horizon)||60)),homes:str(b.homes,12),years:str(b.years,8),referral:num(b.referral),policy,services:s.services.map(x=>{const n=(b.services||[]).find(y=>y.id===x.id);return n?{...x,hours:Math.max(1,Math.min(10,+n.hours||x.hours)),list:(n.list||x.list).map(t=>str(t,160)).filter(Boolean).slice(0,40)}:x})});return{ok:true}}
 if(route==='password'){const a=await db.get('admins','owner');if(!await limit('pw'+ctx.ip,8,15))return err('Too many tries. Wait 15 minutes.');if(!await ctx.verify(String(b.old||''),a?.hash))return err('Your current password isn’t right.');if(String(b.pass||'').length<10)return err('Use at least 10 characters.');await db.put('admins','owner',{hash:await ctx.hash(b.pass)});for(const x of await db.list('sessions'))if(x.role==='admin'&&x.id!==ctx.session)await db.del('sessions',x.id);return{ok:true}}
 return err('Unknown request.',{code:404})};
return{clip,priceList,VIDEO,VIDEO_PART,VIDEO_MAX,quote,cleanExtras,tasks,extraName,EXTRAS,SIZES,ACCESS,PRICING,run,seed,conflicts,slots,hoursFor,local,addDays,dow,min,hhmm,nice,DAYS,DEFAULTS,READS,TZ}});
