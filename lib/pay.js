// Cards and payments, through Stripe. Card numbers never touch this site: people type them on Stripe's own page.
// Off until STRIPE_SECRET_KEY is set. Before any charge we ask Stripe what this job already paid, so nobody pays twice.
const crypto=require('crypto'),N=require('./notify');
const flat=(o,p='',out=new URLSearchParams())=>{for(const[k,v]of Object.entries(o||{})){if(v===undefined||v===null||v==='')continue;const n=p?`${p}[${k}]`:k;if(typeof v==='object')flat(v,n,out);else out.append(n,String(v))}return out};
const WHY={insufficient_funds:'There isn’t enough money on the card.',expired_card:'The card has expired.',incorrect_cvc:'The security code is wrong.',incorrect_number:'The card number is wrong.',lost_card:'The bank said no to this card.',stolen_card:'The bank said no to this card.',authentication_required:'Their bank wants them to approve it. Send them the link so they can pay it themselves.',card_velocity_exceeded:'The card is over its limit.'};
const cents=j=>Math.round((+j?.price||0)*100),CARD=/^(sk|rk)_(live|test)_\w{8,}$/;
// the only place that talks to Stripe. {ok,d} worked, {no,why} Stripe said no, {lost} we can't tell what happened
const stripe=(env=process.env,go=fetch,base='https://api.stripe.com')=>{const key=String(env.STRIPE_SECRET_KEY||'').trim(),on=CARD.test(key),live=/_live_/.test(key);
 const call=async(method,path,params,idem)=>{try{const q=flat(params).toString(),r=await go(`${base}/v1/${path}${method==='GET'&&q?'?'+q:''}`,{method,signal:AbortSignal.timeout(20000),headers:{authorization:'Bearer '+key,'stripe-version':'2024-06-20',...(method==='POST'?{'content-type':'application/x-www-form-urlencoded'}:{}),...(idem?{'idempotency-key':idem}:{})},...(method==='POST'?{body:q}:{})}),d=await r.json();
   if(r.ok)return{ok:true,d};const e=d.error||{};console.error('stripe refused',path.split('/')[0],r.status,e.code||e.type||'');if(r.status>=500||r.status===409||r.status===429)return{lost:true};return{no:true,status:r.status,code:e.decline_code||e.code||'',why:WHY[e.decline_code]||WHY[e.code]||(e.type==='card_error'?'The bank said no to this card.':'Stripe didn’t accept that.')}}catch(e){console.error('stripe',e.name);return{lost:true}}};
 return{on,live,bad:!!key&&!on,
  account:()=>call('GET','account'),
  customer:j=>call('POST','customers',{name:j.name,email:N.okMail(j.email)?j.email:'',phone:j.phone}),
  open:(id,j,cus,kind,due,ok,back,note)=>call('POST','checkout/sessions',{mode:kind==='pay'?'payment':'setup',customer:cus,payment_method_types:['card'],success_url:ok,cancel_url:back,client_reference_id:id,metadata:{job:id},custom_text:{submit:{message:note}},...(kind==='pay'?{line_items:[{quantity:1,price_data:{currency:'usd',unit_amount:due,product_data:{name:'House cleaning'}}}],payment_intent_data:{metadata:{job:id},receipt_email:N.okMail(j.email)?j.email:'',description:'House cleaning by Apelsin Maid'}}:{setup_intent_data:{metadata:{job:id}}})}),
  // for the card boxes inside the admin. The numbers go from the browser straight to Stripe
  begin:(cus,id)=>call('POST','setup_intents',{customer:cus,payment_method_types:['card'],usage:'off_session',metadata:{office:'1',job:id}}),
  begun:id=>call('GET','setup_intents/'+id,{expand:['payment_method']}),
  session:id=>call('GET','checkout/sessions/'+id,{expand:['setup_intent.payment_method']}),
  close:id=>call('POST',`checkout/sessions/${id}/expire`),
  all:cus=>call('GET','payment_intents',{customer:cus,limit:100}),
  take:(id,j,due,hold,idem)=>call('POST','payment_intents',{amount:due,currency:'usd',customer:j.card.cus,payment_method:j.card.pm,payment_method_types:['card'],off_session:true,confirm:true,capture_method:hold?'manual':'automatic',receipt_email:N.okMail(j.email)?j.email:'',description:'House cleaning by Apelsin Maid',metadata:{job:id}},idem),
  capture:(pi,n,idem)=>call('POST',`payment_intents/${pi}/capture`,{amount_to_capture:n},idem),
  cancel:pi=>call('POST',`payment_intents/${pi}/cancel`),
  forget:pm=>call('POST',`payment_methods/${pm}/detach`)}};
// everything the site does with money. db(): a store, locked(f): one at a time, alert(kind,job,info): tells Bek
const desk=({S,db,locked,alert,nap=ms=>new Promise(r=>setTimeout(r,ms))})=>{
 const has=j=>!!j?.card?.pm&&j.card.live===S.live,get=id=>db().get('jobs',id);
 const patch=(id,bill,more)=>locked(async d=>{const j=await d.get('jobs',id);if(!j)return null;const x={...j,...more,bill:{...j.bill,...bill}};if(x.card===null)delete x.card;await d.put('jobs',id,x);return{...x,id}});
 const known=(j,cus)=>[...new Set([...(j.bill?.live===S.live?j.bill?.cus||[]:[]),cus].filter(Boolean))];
 const cardOf=(d,pm)=>({cus:d.customer?.id||d.customer,pm:pm.id,brand:pm.card?.brand||'card',last4:pm.card?.last4||'',exp:pm.card?`${pm.card.exp_month}/${String(pm.card.exp_year).slice(-2)}`:'',at:Date.now(),live:S.live});
 // Bek types a card in the admin: begin gives the browser a one-time pass, attach puts the saved card on the job
 const begin=async(j,id='')=>{let cus=has(j)?j.card.cus:known(j)[0];if(!cus){const r=await S.customer(j);if(!r.ok)return{error:r.lost?'Stripe didn’t answer. Try again.':r.why};cus=r.d.id}const r=await S.begin(cus,id);return r.ok?{ok:true,seti:r.d.id,secret:r.d.client_secret}:{error:r.lost?'Stripe didn’t answer. Try again.':r.why}};
 const attach=async(id,seti)=>{const NO='The booking is saved, but the card isn’t on it yet. Open the job and add the card again.';if(!/^seti_\w{3,80}$/.test(String(seti||'')))return{error:NO};let r=await S.begun(seti);if(r.lost)r=await S.begun(seti);const pm=r.d?.payment_method;if(!r.ok||r.d.status!=='succeeded'||!pm?.id||r.d.metadata?.office!=='1')return{error:NO};const j=await get(id);if(!j)return{error:'That job was deleted.'};const card=cardOf(r.d,pm);if(j.bill?.sess&&j.bill.live===S.live)await S.close(j.bill.sess);await patch(id,{cus:known(j,card.cus),live:S.live,error:'',tries:(j.bill?.tries||0)+1},{card});return{ok:true}};
 // only one money job at a time for each clean
 const claim=async(id,f)=>{const mine=crypto.randomUUID();for(let i=0;;i++){const r=await locked(async d=>{const j=await d.get('jobs',id);if(!j)return'gone';if(j.bill?.work&&j.bill.workAt>Date.now()-9e4)return'busy';await d.put('jobs',id,{...j,bill:{...j.bill,work:mine,workAt:Date.now()}});return'ok'});if(r==='gone')return{error:'That job was deleted.'};if(r==='ok')break;if(i>=6)return{error:'Another payment step is still running for this job. Try again in a minute.'};await nap(900)}
  try{return await f()}finally{await locked(async d=>{const j=await d.get('jobs',id);if(j?.bill?.work===mine){const{work,workAt,...b}=j.bill;await d.put('jobs',id,{...j,bill:b})}})}};
 // asks Stripe what is true about this job, and writes it down
 const sync=async id=>{let j=await get(id);if(!j)return{error:'That job was deleted.'};let b=j.bill||{},card;const other=b.live!==undefined&&b.live!==S.live;
  if(b.sess&&!other){const r=await S.session(b.sess);if(r.lost)return{lost:true};if(r.ok&&r.d.status==='complete'){const pm=r.d.setup_intent?.payment_method;if(pm?.id)card=cardOf(r.d,pm)}
   if(r.no||r.d?.status!=='open')j=await patch(id,{sess:'',...(card?{error:'',tries:(b.tries||0)+1}:{})},card?{card}:{});b=j.bill}
  let got=0,held=0,hold='',pi='',wait=false;for(const c of known(j)){const r=await S.all(c);if(r.lost)return{lost:true};for(const x of r.d?.data||[]){if(x.metadata?.job!==id)continue;if(x.status==='succeeded'){got+=x.amount_received;pi||=x.id}else if(x.status==='requires_capture'){hold=x.id;held=x.amount_capturable||x.amount}else if(x.status==='processing')wait=true}}
  j=await patch(id,{got:got/100,held:held/100,hold,...(pi?{pi}:{}),live:S.live},got&&got>=cents(j)?{paid:true}:{});return{j,got,held,hold,wait,fresh:!!card}};
 const LOST='Stripe didn’t answer, so I’m not sure it went through. Press it again in a minute. They won’t be charged twice.';
 const drop=async hold=>S.cancel(hold);
 // the clean is done: use the hold, then charge whatever is left
 const collect=id=>claim(id,async()=>{let j=await get(id);if(j.paid)return{error:'This job is already paid.'};if(j.bill?.sess&&j.bill.live===S.live){const r=await S.close(j.bill.sess);if(r.lost)return{error:LOST}}
  let s=await sync(id);if(s.lost)return{error:LOST};if(s.wait)return{error:'A payment for this job is still going through. Check again in a few minutes.'};j=s.j;let due=cents(j)-s.got;
  const done=async()=>{const x=await patch(id,{error:'',at:Date.now(),held:0,hold:''},{paid:true});await alert('paid',x,{got:x.bill.got});return{ok:true,got:x.bill.got,last4:x.card?.last4||'',brand:x.card?.brand||''}},fail=async why=>{const x=await patch(id,{error:why,errorAt:Date.now(),tries:(j.bill.tries||0)+1});await alert('failed',x,{why});return{error:why}};
  if(due<=0){if(s.hold)await drop(s.hold);return cents(j)?done():{error:'There’s no price on this job.'}}
  if(s.hold){const n=Math.min(due,s.held),r=await S.capture(s.hold,n,`cap-${s.hold}-${n}`);if(r.lost)return{error:LOST};if(!r.ok)await drop(s.hold);s=await sync(id);if(s.lost)return{error:LOST};j=s.j;due=cents(j)-s.got;if(due<=0)return done()}
  if(due<50)return done();if(!has(j))return fail('There’s no card saved for this job.');
  const r=await S.take(id,j,due,false,`pay-${id}-${s.got}-${due}-${j.card.pm}-${j.bill.tries||0}`);if(r.lost)return{error:LOST};if(!r.ok)return fail(r.why);if(r.d.status!=='succeeded')return r.d.status==='processing'?{error:'The payment is still going through. Check again in a few minutes.'}:fail(WHY.authentication_required);
  const all=s.got+due;s=await sync(id);if(s.lost||s.got<all)await patch(id,{got:all/100,pi:r.d.id});return done()});
 // sets the price aside on the card. Nothing is taken yet
 const reserve=id=>claim(id,async()=>{let j=await get(id);if(j.paid||j.status!=='booked'||!has(j)||cents(j)<50)return{};const s=await sync(id);if(s.lost)return{error:LOST};if(s.hold||s.wait||s.j.paid)return{ok:true};j=s.j;const due=cents(j)-s.got;if(due<50)return{ok:true};
  const r=await S.take(id,j,due,true,`hold-${id}-${j.date}-${due}-${j.card.pm}-${j.bill.tries||0}`);if(r.lost)return{error:LOST};if(!r.ok||r.d.status!=='requires_capture'){const why=r.why||WHY.authentication_required;if(r.ok)await drop(r.d.id);const x=await patch(id,{error:why,errorAt:Date.now(),tries:(j.bill.tries||0)+1});await alert('nohold',x,{why});return{error:why}}
  await patch(id,{hold:r.d.id,held:due/100,error:'',heldAt:Date.now()});return{ok:true,held:due/100}});
 const release=id=>claim(id,async()=>{const s=await sync(id);if(s.lost)return{error:LOST};if(!s.hold)return{ok:true};const r=await drop(s.hold);if(!r.ok)return{error:LOST};await patch(id,{hold:'',held:0,tries:(s.j.bill.tries||0)+1});return{ok:true}});
 // opens Stripe's page: to save a card, or to pay for a clean that's done
 const start=(id,ok,back)=>claim(id,async()=>{let j=await get(id);if(['cancelled','lost'].includes(j.status))return{error:'This clean was cancelled.'};if(j.bill?.sess&&j.bill.live===S.live)await S.close(j.bill.sess);const s=await sync(id);if(s.lost)return{error:'Stripe didn’t answer. Try again in a minute.'};j=s.j;if(j.paid)return{error:'This clean is already paid. Thank you!'};if(s.wait)return{error:'A payment is still going through. Try again in a few minutes.'};
  const kind=j.status==='done'?'pay':'card',due=cents(j)-s.got;if(kind==='pay'&&due<50)return{error:'There’s nothing to pay for this clean.'};
  let cus=has(j)?j.card.cus:known(j)[0];if(!cus){const r=await S.customer(j);if(!r.ok)return{error:r.lost?'Stripe didn’t answer. Try again in a minute.':r.why};cus=r.d.id}
  const r=await S.open(id,j,cus,kind,due,ok,back,kind==='pay'?'This pays for your finished clean.':'Nothing is charged now. You agree that Apelsin Maid can save this card, set the price aside shortly before your clean, and charge it when the clean is done.');if(!r.ok)return{error:r.lost?'Stripe didn’t answer. Try again in a minute.':r.why};
  await patch(id,{sess:r.d.id,cus:known(j,cus),live:S.live});return{ok:true,url:r.d.url}});
 // a card this customer saved for an earlier clean, matched by phone or email
 const ten=p=>String(p||'').replace(/\D/g,'').slice(-10),onFile=(j,jobs)=>jobs.filter(x=>x.id!==j.id&&has(x)&&(ten(j.phone).length===10&&ten(x.phone)===ten(j.phone)||j.email&&N.lk(x.email)===N.lk(j.email))).sort((a,b)=>b.card.at-a.card.at)[0]?.card||null;
 const use=async id=>{const j=await get(id);if(!j)return{error:'That job was deleted.'};const c=onFile(j,await db().list('jobs'));if(!c)return{error:'There’s no saved card for this customer.'};await patch(id,{cus:known(j,c.cus),live:S.live,error:''},{card:{...c,at:Date.now()}});return{ok:true}};
 const forget=async id=>{const j=await get(id);if(!j?.card)return{ok:true};if(j.bill?.hold)return{error:'There’s money on hold on this card. Cancel the job or finish it first.'};const r=await S.forget(j.card.pm);if(r.lost)return{error:'Stripe didn’t answer. Try again.'};for(const x of await db().list('jobs'))if(x.card?.pm===j.card.pm)await patch(x.id,{},{card:null});return{ok:true}};
 return{has,begin,attach,sync:id=>claim(id,()=>sync(id)),collect,reserve,release,start,use,forget,cents,cancelHold:drop}};
module.exports={stripe,desk,cents};
