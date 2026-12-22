const assert=require('assert'),Core=require('./lib/core');
(async()=>{const{server,db,port}=await require('./dev')(0);let n=0;const ok=(c,m)=>{assert(c,m);n++};
const cl=area=>{let ck='';return async(r,b={},h={})=>{const q=await fetch(`http://localhost:${port}/api/${r}?as=${area}`,{method:'POST',headers:{'content-type':'application/json',cookie:ck,'user-agent':'Mozilla',...h},body:JSON.stringify(b)});const s=q.headers.get('set-cookie');if(s)ck=s.split(';')[0];return{code:q.status,...await q.json()}}};
const pub=cl('x'),adm=cl('admin'),mia=cl('team'),leo=cl('team');
const today=Core.local().date;let day=Core.addDays(today,3);while([0,6].includes(Core.dow(day)))day=Core.addDays(day,1);
ok((await adm('state')).code===401,'state locked');ok((await adm('setup',{code:'nope',pass:'longenough1'})).error,'bad code');ok((await adm('setup',{code:'orange',pass:'short'})).error,'short pw');ok((await adm('setup',{code:'orange',pass:'longenough1'})).ok,'setup');ok((await cl('admin')('setup',{code:'orange',pass:'longenough1'})).error,'setup once');
ok((await cl('admin')('login',{pass:'wrong'})).error,'wrong pw');const a2=cl('admin');ok((await a2('login',{pass:'longenough1'})).ok,'login');
const base={category:'deep',bedrooms:'3',bathrooms:'2',first_name:'Dana',last_name:'Kim',phone:'5135550100',zip:'45208',address1:'1 Main St',apt:'2B',city:'Cincinnati',state:'oh',date:day,start:'13:00'};
ok((await pub('book',base)).error.includes('policy'),'policy needed');const one=await pub('book',{...base,policy:true});ok(one.ok&&one.end==='18:00','book');ok((await pub('book',{...base,policy:true,start:'12:00'})).taken,'overlap refused');
{const q=await cl('x')('book',{...base,category:'standard',date:'',start:'',policy:true,frequency:'biweekly',size:'1',extras:{oven:1,windows:4,bogus:9},access:'key',entry:'Under the mat',price:1});ok(q.ok&&q.price===undefined&&(await pub('site')).settings.pricing===null,'customers never see a price');
 const j=(await adm('state')).jobs.find(x=>x.entry);ok(j.price===Math.round((260+35+32)*.85)&&!j.sitePrice&&j.access==='key'&&j.checklist.some(x=>x.t==='Inside the oven')&&!j.extras.bogus,'extras saved');
 const d=await cl('x')('book',{...base,date:'',start:'',policy:true,frequency:'weekly',extras:{baseboards:1}});const at=async()=>(await adm('state')).jobs.sort((a,b)=>b.created-a.created)[0].price;ok(d.ok&&await at()===272,'included extras are free, weekly deep is 20% off');
 const e=await cl('x')('book',{...base,category:'standard',date:'',start:'',policy:true,frequency:'constructor',size:'length',access:'toString'});ok(e.ok&&await at()===235,'junk choices ignored');
 const s0=(await adm('state')).settings,set={...s0,sitePrices:true,pricing:{...s0.pricing,bath:'30',extras:{...s0.pricing.extras,oven:'-5'}}};ok((await adm('saveSettings',set)).ok,'save prices');const s1=(await adm('state')).settings;ok(s1.pricing.bath===30&&s1.pricing.extras.oven===35&&(await pub('site')).settings.pricing.bath===30,'prices change, shown only when switched on');await adm('saveSettings',s0);
 for(const x of (await adm('state')).jobs.filter(x=>!x.date))await adm('delJob',{id:x.id});
 const h=(await pub('avail',{service:'standard',beds:'2',extras:{oven:1,fridge:1},from:Core.addDays(day,7),count:1})).slots;ok(Object.values(h)[0].find(x=>x.start==='08:00')?.end==='12:00','extras take longer')}
{const P=Core.PRICING;for(const v of Core.DEFAULTS.services){const t=['onetime','monthly','biweekly','weekly'].map(f=>Core.quote(P,{service:v.id,beds:3,baths:2,freq:f}).total);ok(t[0]>t[1]&&t[1]>t[2]&&t[2]>t[3],v.id+' gets cheaper the more often')}}
const race=await Promise.all([1,2,3].map(()=>cl('x')('book',{...base,category:'standard',policy:true,start:'08:00'})));ok(race.filter(r=>r.ok).length===1,'only one wins a race');
const av=(await pub('avail',{service:'standard',beds:'2',from:day,count:1})).slots[day];ok(av.length&&!av.find(s=>s.start==='14:00')?.ok&&!av.find(s=>s.start==='09:00').ok,'taken shown');
{const l=(await pub('avail',{service:'standard',beds:'2',from:Core.addDays(day,14),count:1})).slots[Core.addDays(day,14)];ok(l[0].start==='08:00'&&l.at(-1).start==='18:00'&&l.at(-1).end==='21:00','open 8 to 9');
 const left=av.filter(s=>s.ok).map(s=>s.start).join();ok(left==='','no room left with the drive time: '+left);
 const d2=Core.addDays(day,14),mk2=(start,end,o={})=>adm('saveJob',{name:'Gap',service:'standard',date:d2,start,end,status:'booked',policy:true,...o}),free=async()=>(await pub('avail',{service:'standard',beds:'2',from:d2,count:1})).slots[d2].filter(s=>s.ok).map(s=>s.start);
 const g=await mk2('09:00','14:00');ok(g.ok&&(await free()).join()==='15:00,16:00,17:00,18:00','30 minute gap after a job');
 const w=await mk2('14:00','17:00');ok(w.conflicts?.length===1&&!w.conflicts[0].hard&&w.conflicts[0].text.includes('Only 0 minutes'),'admin gets a heads up');ok((await mk2('14:30','17:00',{status:'new'})).ok,'30 minutes is enough');
 const s0=(await adm('state')).settings;for(const x of (await adm('state')).jobs.filter(x=>x.name==='Gap'&&x.start==='14:30'))await adm('delJob',{id:x.id});await adm('saveSettings',{...s0,gap:0});ok((await free())[0]==='14:00','gap can be switched off');await adm('saveSettings',s0);await adm('delJob',{id:g.id})}
const far=(await pub('avail',{service:'standard',from:today,count:1})).slots[today];ok(far.every(s=>!s.ok),'24h notice');
ok((await pub('review',{name:'Al',text:'Great job',stars:4})).ok,'review');ok((await pub('site')).reviews.length===4,'review waits');
let st=await adm('state');const rv=st.reviews.find(r=>r.status==='new');await adm('saveReview',{...rv,status:'posted'});ok((await pub('site')).reviews.length===5,'review posted');
const mk=async(name,login)=>(await adm('saveCleaner',{name,login,pass:'cleanpass1',rate:20,active:true,show:false,phone:'1'})).id,m=await mk('Mia','mia'),l=await mk('Leo','leo');
ok((await mia('login',{user:'Mia',pass:'cleanpass1'})).ok&&(await leo('login',{user:'leo',pass:'cleanpass1'})).ok,'team login');
const j={name:'Dana Kim',service:'standard',date:today,start:'09:00',end:'12:00',status:'booked',price:200,cleaners:[m],office:'SECRET',phone:'5135550100',notes:'Dog named Bo'};
ok((await adm('saveJob',{...j,force:true})).policy,'policy on admin booking');const jb=await adm('saveJob',{...j,policy:true,force:true});ok(jb.ok,'admin book');
const c=await adm('saveJob',{...j,policy:true,start:'11:00',end:'13:00'});ok(c.conflicts?.some(x=>x.hard),'admin warned');ok((await adm('saveJob',{...j,policy:true,start:'11:00',end:'13:00',force:true})).ok,'book anyway');
const mj=await mia('myjobs'),t=JSON.stringify(mj);ok(mj.jobs.length===2&&t.includes('Dog named Bo'),'mia jobs');ok(!/SECRET|5135550100|"price"|Kim/.test(t),'nothing private leaks');ok((await leo('myjobs')).jobs.length===0,'leo sees none');
ok((await leo('clockin',{job:jb.id})).error,'leo cannot clock in');ok((await mia('state')).code===403&&(await mia('saveJob',j)).code===403,'team cannot admin');
ok((await mia('complete',{job:jb.id})).error,'complete needs clock in');ok((await mia('clockin',{job:jb.id})).ok,'in');ok((await mia('clockin',{job:jb.id})).error,'no double in');ok((await mia('tick',{job:jb.id,i:0,done:true})).ok,'tick');ok((await mia('complete',{job:jb.id})).ok,'done');
st=await adm('state');const dj=st.jobs.find(x=>x.id===jb.id);ok(dj.status==='done'&&dj.checklist[0].done&&st.shifts[0].out,'tracked');ok(!JSON.stringify(st).includes('"hash"'),'no hashes out');
await adm('saveCleaner',{...st.cleaners.find(x=>x.id===m),active:false});ok((await mia('myjobs')).code===401,'switched off');
const px='data:image/png;base64,iVBORw0KGgo=';ok((await adm('savePhoto',{title:'Sink',before:px,after:px,shape:1})).ok,'photo');const ph=(await pub('site')).jobs.at(-1);ok((await fetch(`http://localhost:${port}${ph.before}`)).headers.get('content-type')==='image/png','file');
await pub('hit');await pub('hit');await cl('x')('hit',{},{'user-agent':'Other'});await cl('x')('hit',{},{'user-agent':'Googlebot'});const d=(await adm('state')).days[0];ok(d.views===3&&d.visitors===2,'visits');
ok((await adm('saveBlock',{date:day,note:'Trip'})).ok&&(await pub('avail',{service:'standard',from:day,count:1})).slots[day].every(s=>!s.ok),'time off');
ok((await adm('saveJob',{...j,policy:true},{origin:'https://evil.com'})).code===403,'other sites blocked');
const bad=cl('admin');let last;for(let i=0;i<10;i++)last=await bad('login',{pass:'x'});ok(/Too many/.test(last.error),'login limit');
ok((await adm('password',{old:'longenough1',pass:'evenlonger22'})).ok&&(await a2('state')).code===401&&(await adm('state')).jobs,'password change signs others out');
await adm('logout');ok((await adm('state')).code===401,'logout');
{const old=async keep=>db.query("update docs set data=(data-'hours2')||$1::jsonb where coll='settings'",[JSON.stringify({close:'18:00',...(keep?{hours2:true}:{})})]);await old(false);ok((await pub('site')).settings.close==='21:00','old hours move to 9 PM');await old(true);ok((await pub('site')).settings.close==='18:00','hours Bek picks later stick')}
console.log(n+' checks passed');server.close();await db.close();process.exit(0)})().catch(e=>{console.error('FAILED:',e.message,e.stack.split('\n')[1]);process.exit(1)});
