// The booking view (#book). Free times and the final booking come from the server.
{
const Q={"beds": ["1", "2", "3", "4", "5", "6"], "baths": ["1", "1.5", "2", "2.5", "3", "3.5", "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5"], "recurring": ["standard", "airbnb"], "zips": {"45208": "Hyde Park", "45209": "Oakley", "45226": "Mt. Lookout", "45227": "Madisonville", "45243": "Madeira", "45236": "Kenwood", "45242": "Blue Ash", "45249": "Montgomery", "45241": "Sharonville", "45246": "Springdale", "45215": "Wyoming", "45217": "St. Bernard", "45212": "Norwood", "45220": "Clifton", "45219": "Corryville", "45202": "Downtown", "45206": "Walnut Hills", "45230": "Anderson Twp", "45244": "Anderson Twp", "45255": "Anderson Twp", "45245": "Batavia", "45150": "Milford", "45140": "Loveland", "45040": "Mason", "45069": "West Chester", "45011": "Hamilton", "45014": "Fairfield", "45044": "Middletown", "45036": "Lebanon", "45039": "Maineville", "45152": "Morrow", "45211": "Westwood", "45238": "Delhi", "45239": "White Oak", "45247": "Bridgetown", "45248": "Green Twp", "45231": "Finneytown", "45224": "College Hill", "45213": "Pleasant Ridge"}};
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const live=!window.DEMO,box=$('#book'),f=$('#f-book'),steps=$$('fieldset',f),names=['home','type','often','when','you'];
const B=window.BOOK={open:false,progress:0,done:0,party:null};
let at=0,back=0,sent=false;
const radio=(name,v,t,sub,on)=>`<label class="opt"><input type="radio" id="b-${name}-${v}" name="${name}" value="${v}"${on?' checked':''}><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span></label>`;
$('#b-beds').innerHTML=Q.beds.map(x=>radio('bedrooms',x,x,'',x==='3')).join('');
$('#b-baths').innerHTML=Q.baths.map(x=>radio('bathrooms',x,x,'',x==='2')).join('');
$('#b-type').innerHTML=[['standard','Standard','Regular upkeep'],['deep','Deep clean','Full reset'],['moveout','Move in or out','Empty home'],['construction','Construction','After a build'],['airbnb','Airbnb turnover','Between guests']].map(([v,t,s],i)=>radio('category',v,t,s,!i)).join('');
$('#b-freq').innerHTML=[['onetime','Just once'],['monthly','Monthly'],['biweekly','Every other week'],['weekly','Weekly']].map(([v,t],i)=>radio('frequency',v,t,'',i===2)).join('');
const val=n=>{const e=f.elements[n];return(e?.value??'').trim()},repeats=()=>Q.recurring.includes(val('category'));
const path=()=>names.filter(n=>n!=='often'||repeats());
const say=(t,s=at)=>{$('.msg',steps[names.indexOf(path()[s])]).textContent=t};
const show=(focus=true)=>{const p=path();at=Math.min(at,p.length-1);steps.forEach((s,i)=>s.hidden=names[i]!==p[at]);
 B.progress=at/p.length;const pc=Math.round(B.progress*100);$('#b-line').textContent=at?`Your house is ${pc}% back to life`:'This house needs you. Wake it up.';$('#b-bar').style.width=Math.max(4,pc)+'%';
 if(p[at]==='when')times();if(p[at]==='you')place();$('#b-back').hidden=!at;$('#b-next').textContent=at===p.length-1?(val('day')?'Book it':'Send my details'):'Next';if(focus)$('legend',steps[names.indexOf(p[at])]).focus({preventScroll:true});B.poke?.()};
const check=()=>{const n=path()[at];if(n==='home'&&!/^\d{5}$/.test(val('zip'))){say('Enter your 5-digit zip code.');$('#b-zip').focus();return false}
 if(n==='when'&&!f.querySelector('[name=day]:checked')){say('Pick a day, or tell us you’re not sure yet.');return false}if(n==='when'&&val('day')&&!val('time')){say('Pick a time for that day.');return false}
 if(n==='you'){if(!val('first_name')){say('Add your first name.');$('#b-first').focus();return false}
  const ph=val('phone').replace(/\D/g,''),em=val('email');if(!ph&&!em){say('Add a phone number or an email so we can reach you.');$('#b-phone').focus();return false}
  if(ph&&ph.length<10){say('That phone number looks short.');$('#b-phone').focus();return false}if(em&&!/^\S+@\S+\.\S+$/.test(em)){say('Check the email address.');$('#b-email').focus();return false}
  if(val('day')&&!val('address1')){say('Add your street address so we can find you.');$('#b-addr').focus();return false}if(val('day')&&!val('city')){say('Add your city.');$('#b-city').focus();return false}
  if(!/^\d{5}$/.test(val('zip'))){say('Enter your 5-digit zip code.');$('#b-zip2').focus();return false}}
 say('');return true};
$('#b-zip').oninput=e=>{const v=e.target.value.replace(/\D/g,'').slice(0,5);if(v!==e.target.value)e.target.value=v;const c=Q.zips[v];$('#b-area').textContent=v.length<5?'':c?`Yes, we clean in ${c}.`:'That’s outside our usual map. Send it anyway and we’ll let you know.'};
const ref=()=>{const r=(new URLSearchParams(location.search).get('ref')||'').trim().toUpperCase();return/^[A-Z0-9]{4,12}$/.test(r)?r:''};
// the zip typed at the start fills in the city and state; people can still change them
let guess='';const place=()=>{const z=val('zip'),c=$('#b-city');$('#b-zip2').value=z;$$('.maybe',f).forEach(e=>e.hidden=!!val('day'));if(c.value===guess){guess=/^452/.test(z)?'Cincinnati':Q.zips[z]||'';c.value=guess;$('#b-state').value=/^4[12]/.test(z)?'KY':/^4[67]/.test(z)?'IN':'OH'}};
$('#b-zip2').oninput=e=>{$('#b-zip').value=e.target.value;$('#b-zip').oninput({target:$('#b-zip')});e.target.value=val('zip')};
const D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],when=d=>{const x=new Date(d+'T12:00:00Z');return[D[x.getUTCDay()],M[x.getUTCMonth()],x.getUTCDate()]},nice=t=>{const[h,m]=t.split(':').map(Number);return(h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?' AM':' PM')};
let had='',open={};
const hours=()=>{const d=val('day'),l=open[d]||[],keep=val('time');$('#b-times').innerHTML=l.map(s=>`<label class="opt"><input type="radio" id="b-t-${s.start.replace(':','')}" name="time" value="${s.start}"${s.ok?'':' disabled'}${s.ok&&s.start===keep?' checked':''}><span><b>${nice(s.start)}</b><small>${s.ok?'until '+nice(s.end):'Not available'}</small></span></label>`).join('')};
const times=async(force)=>{const key=val('category')+val('bedrooms');if(key===had&&!force)return;had=key;const keep=val('day');$('#b-days').innerHTML='<p style="padding:14px 4px">Finding open times…</p>';$('#b-times').innerHTML='';const r=await API('avail',{service:val('category'),beds:val('bedrooms'),count:45});if(key!==had)return;
 if(r.error){had='';$('#b-days').innerHTML='';say('We couldn’t load open times. Choose “I’m not sure yet” and we’ll set the time with you.');return}
 open=Object.fromEntries(Object.entries(r.slots).filter(([,s])=>s.length));const first=Object.keys(open).find(d=>open[d].some(s=>s.ok));for(const d of Object.keys(open))if(d<first)delete open[d];
 $('#b-days').innerHTML=Object.entries(open).map(([d,s])=>{const[a,m,n]=when(d),ok=s.some(x=>x.ok);return`<label class="opt"><input type="radio" id="b-day-${d}" name="day" value="${d}"${ok?'':' disabled'}${ok&&d===keep?' checked':''}><span><small>${a}</small><b>${n}</b><small>${ok?m:'Full'}</small></span></label>`}).join('');hours()};
f.addEventListener('change',e=>{if(e.target.name==='day')hours()});
const send=async()=>{const phone=val('phone'),day=val('day');const r=await API('book',{zip:val('zip'),category:val('category'),frequency:repeats()?val('frequency'):'onetime',bedrooms:val('bedrooms'),bathrooms:val('bathrooms'),first_name:val('first_name'),last_name:val('last_name'),email:val('email'),phone,address1:val('address1'),apt:val('apt'),city:val('city'),state:val('state'),notes:val('notes'),sms_consent:$('#b-sms').checked,ref:ref(),date:day,start:day?val('time'):'',policy:true});
 if(r.taken){at=path().indexOf('when');show();await times(true)}if(r.error)throw Error(r.error);return r};
const RULES=['Cancel or move your clean free up to 24 hours before it starts.','Cancel with less than 24 hours’ notice and there’s no refund.','Your card is charged after the clean, not before.','Not happy with a spot? Tell us within 24 hours and we re-clean it free.','If we arrive and can’t get in, it counts as a late cancellation.','Tell us about pets, and put away cash and valuables before we arrive.'];
const agree=()=>new Promise(ok=>{const d=$('#dlg-policy');$('#p-list').replaceChildren(...(window.SITE?.settings.policy||RULES).map(t=>Object.assign(document.createElement('li'),{textContent:t})));$('#p-yes').textContent=val('day')?'I agree, book it':'I agree, send it';let yes=false;$('#p-yes').onclick=()=>{yes=true;d.close()};d.onclose=()=>ok(yes);d.showModal()});
f.onsubmit=async e=>{e.preventDefault();if(!check())return;const p=path();if(at<p.length-1){at++;show();scrollTo(0,0);return}
 const n=$('#b-next');if(n.disabled||!await agree())return;n.disabled=true;n.textContent='Sending…';
 try{const got=await send(),bt=$('#b-time');bt.hidden=!got.date;if(got.date){const[a,m,x]=when(got.date);bt.textContent=`${a}, ${m} ${x}, ${nice(got.start)} to ${nice(got.end)} is saved for you.`}$('#b-who').textContent=val('first_name');$('#b-reach').textContent=val('phone')||val('email');$('#b-demo').hidden=live;sent=true;had='';guess='';f.reset();$('#b-area').textContent='';
  f.hidden=true;$('#b-done').hidden=false;box.classList.add('party');B.progress=1;B.done=performance.now();$('#b-line').textContent='Your house is 100% alive';$('#b-bar').style.width='100%';scrollTo({top:0,behavior:'instant'});B.party?.();$('#b-done h2').focus({preventScroll:true})}
 catch(x){say((x.message||'That didn’t go through.')+' You can also call or text (513) 643-9777.')}
 n.disabled=false;if(!sent)n.textContent=path()[at]==='you'?(val('day')?'Book it':'Send my details'):'Next'};
$('#b-back').onclick=()=>{at=Math.max(0,at-1);show();scrollTo(0,0)};
f.addEventListener('input',()=>$$('.msg',f).forEach(m=>m.textContent=''));
$('#b-again').onclick=()=>B.party?.();
const fresh=()=>{sent=false;at=0;f.hidden=false;$('#b-done').hidden=true;box.classList.remove('party');B.done=0};
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#book"]');if(!a)return;back=B.open?back:scrollY;const s=a.dataset.type;if(s)$('#b-category-'+s).checked=true});
let skip='';
const route=()=>{const on=location.hash==='#book';if(on===B.open)return;B.open=on;document.documentElement.classList.toggle('booking',on);
 if(on){if(sent)fresh();show(false);scrollTo({top:0,behavior:'instant'})}
 else{const t=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(t&&t.id!=='top')t.scrollIntoView({behavior:'instant'});else scrollTo({top:back,behavior:'instant'})}B.poke?.()};
addEventListener('hashchange',route);
// keep a half-filled form when the page reloads itself after an update
const h=window.claude?.hot;h?.snapshot?.(()=>({b:{at,sent,v:$$('input,textarea,select',f).map(e=>[e.id,/radio|checkbox/.test(e.type)?e.checked:e.value])}}));
const start=d=>{if(d?.b&&!d.b.sent){for(const[i,v]of d.b.v||[]){const e=document.getElementById(i);if(e)typeof v==='boolean'?e.checked=v:e.value=v}at=d.b.at|0}show(false);route()};
h?.ready?h.ready(start):start({});
}
