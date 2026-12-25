// The booking view (#book). Free times and the final booking come from the server.
{
const Q={"beds": ["1", "2", "3", "4", "5", "6"], "baths": ["1", "1.5", "2", "2.5", "3", "3.5", "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5"], "zips": {"45208": "Hyde Park", "45209": "Oakley", "45226": "Mt. Lookout", "45227": "Madisonville", "45243": "Madeira", "45236": "Kenwood", "45242": "Blue Ash", "45249": "Montgomery", "45241": "Sharonville", "45246": "Springdale", "45215": "Wyoming", "45217": "St. Bernard", "45212": "Norwood", "45220": "Clifton", "45219": "Corryville", "45202": "Downtown", "45206": "Walnut Hills", "45230": "Anderson Twp", "45244": "Anderson Twp", "45255": "Anderson Twp", "45245": "Batavia", "45150": "Milford", "45140": "Loveland", "45040": "Mason", "45069": "West Chester", "45011": "Hamilton", "45014": "Fairfield", "45044": "Middletown", "45036": "Lebanon", "45039": "Maineville", "45152": "Morrow", "45211": "Westwood", "45238": "Delhi", "45239": "White Oak", "45247": "Bridgetown", "45248": "Green Twp", "45231": "Finneytown", "45224": "College Hill", "45213": "Pleasant Ridge"}};
const $=(s,p=document)=>p.querySelector(s),$$=(s,p=document)=>[...p.querySelectorAll(s)];
const live=!window.DEMO,box=$('#book'),f=$('#f-book'),steps=$$('fieldset',f),names=['home','type','often','more','when','access','card','you'];
const B=window.BOOK={open:false,progress:0,done:0,party:null};
let at=0,back=0,sent=false,wants=false,member=false;
const radio=(name,v,t,sub,on)=>`<label class="opt"><input type="radio" id="b-${name}-${v}" name="${name}" value="${v}"${on?' checked':''}><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span></label>`;
$('#b-beds').innerHTML=Q.beds.map(x=>radio('bedrooms',x,x,'',x==='3')).join('');
$('#b-baths').innerHTML=Q.baths.map(x=>radio('bathrooms',x,x,'',x==='2')).join('');
$('#b-type').innerHTML=[['standard','Standard','Regular upkeep'],['deep','Deep clean','Full reset'],['moveout','Move in or out','Empty home'],['construction','Construction','After a build'],['airbnb','Airbnb turnover','Between guests']].map(([v,t,s],i)=>radio('category',v,t,s,!i)).join('');
$('#b-freq').innerHTML=[['onetime','Just once'],['monthly','Monthly'],['biweekly','Every other week'],['weekly','Weekly']].map(([v,t],i)=>radio('frequency',v,t,' ',!i)).join('');
$('#b-size').innerHTML='<option value="">Not sure</option>'+Core.SIZES.map((x,i)=>`<option value="${i}">${x}</option>`).join('');
$('#b-access').innerHTML=[['home','Yes, someone will be'],['unsure','Not sure yet'],['open','No, the door will be open'],['key','No, I’ll leave a key'],['code','No, there’s a code','Door, garage or lockbox']].map(([v,t,s])=>radio('access',v,t,s)).join('');
$('#b-extras').innerHTML=Core.EXTRAS.map(e=>`<label class="opt"><input type="checkbox" id="b-x-${e.id}"><span><b>${e.name}</b><small></small></span></label>`).join('');
$('#b-many').innerHTML=Core.EXTRAS.filter(e=>e.per).map(e=>`<label hidden>How many ${e.many}?<select id="b-n-${e.id}">${[...Array(e.id==='windows'||e.id==='blinds'?40:6)].map((_,i)=>`<option>${i+1}</option>`).join('')}</select></label>`).join('');
const val=n=>{const e=f.elements[n];return(e?.value??'').trim()};
// the price, worked out live from the same rules the server uses
const cash=n=>'$'+n.toLocaleString('en-US',{maximumFractionDigits:2}),prices=()=>window.SITE?.settings.pricing;
const extras=()=>Core.cleanExtras(val('category'),Object.fromEntries(Core.EXTRAS.map(e=>[e.id,$('#b-x-'+e.id).checked?+($('#b-n-'+e.id)?.value||1):0])));
const pick=o=>({service:val('category'),beds:val('bedrooms'),baths:val('bathrooms'),size:val('size'),freq:val('frequency'),extras:extras(),...o});
const price=()=>{const P=prices(),v=pick(),page=path()[at];$('#b-price').hidden=!P||page==='home';for(const k of['onetime','weekly','biweekly','monthly'])if(!P)$('#b-frequency-'+k).nextElementSibling.lastChild.textContent='';
 for(const e of Core.EXTRAS){const inc=(e.inc||[]).includes(v.service),b=$('#b-x-'+e.id),n=$('#b-n-'+e.id);b.disabled=inc;if(inc)b.checked=false;b.nextElementSibling.lastChild.textContent=inc?'Already included':P?`+${cash(P.extras[e.id])}${e.per?' per '+e.per:''}`:'';if(n)n.parentNode.hidden=!b.checked}
 if(!P)return;const q=Core.quote(P,v);for(const k of['onetime','weekly','biweekly','monthly'])$('#b-frequency-'+k).nextElementSibling.lastChild.textContent=cash(Core.quote(P,pick({freq:k})).total)+(k==='onetime'?'':` a visit, save ${P.off[k]}%`);
 $('#b-total').textContent=cash(q.total);$('#b-pt').innerHTML=`Your price${v.freq==='onetime'?'':' per visit'}<small>See what’s in it</small>`;
 const names={standard:'Standard clean',deep:'Deep clean',moveout:'Move in or out',construction:'Construction clean',airbnb:'Airbnb turnover'};$('#b-lines').replaceChildren(...[[`${names[v.service]}, ${v.beds} bed, ${v.baths} bath`,q.clean],...q.lines,...(q.off?[[`Repeat savings, ${q.pct}%`,-q.off]]:[])].map(([t,n])=>{const d=document.createElement('div'),a=document.createElement('span'),b=document.createElement('b');a.textContent=t;b.textContent=n<0?'−'+cash(-n):cash(n);d.append(a,b);return d}),Object.assign(document.createElement('small'),{textContent:'Bek checks every booking himself. If anything about the price has to change, he talks to you first.',style:'padding-top:10px'}))};
const path=()=>names.filter(n=>n!=='card'||!member);
const say=(t,s=at)=>{$('.msg',steps[names.indexOf(path()[s])]).textContent=t};
const show=(focus=true)=>{const p=path();at=Math.min(at,p.length-1);steps.forEach((s,i)=>s.hidden=names[i]!==p[at]);
 B.progress=at/p.length;const pc=Math.round(B.progress*100);$('#b-line').textContent=at?`Your house is ${pc}% back to life`:'This house needs you. Wake it up.';$('#b-bar').style.width=Math.max(4,pc)+'%';
 if(p[at]==='when')times();if(p[at]==='you')place();price();$('#b-back').hidden=!at;$('#b-next').hidden=p[at]==='card';box.classList.toggle('oncard',p[at]==='card');$('#b-cardnote').hidden=!wants;$('#b-next').textContent=at===p.length-1?(val('day')?'Book it':'Send my details'):'Next';if(focus)$('legend',steps[names.indexOf(p[at])]).focus({preventScroll:true});B.poke?.()};
const check=()=>{const n=path()[at];if(n==='access'&&!val('access')){say('Pick one so we know how to get in.');return false}
 if(n==='home'&&!/^\d{5}$/.test(val('zip'))){say('Enter your 5-digit zip code.');$('#b-zip').focus();return false}
 if(n==='when'&&!f.querySelector('[name=day]:checked')){say('Pick a day, or tell us you’re not sure yet.');return false}if(n==='when'&&val('day')&&!val('time')){say('Pick a time for that day.');return false}
 if(n==='you'){if(!val('first_name')){say('Add your first name.');$('#b-first').focus();return false}
  const ph=val('phone').replace(/\D/g,''),em=val('email');if(!ph&&!em){say('Add a phone number or an email so we can reach you.');$('#b-phone').focus();return false}
  if(ph&&ph.length<10){say('That phone number looks short.');$('#b-phone').focus();return false}if(em&&!/^\S+@\S+\.\S+$/.test(em)){say('Check the email address.');$('#b-email').focus();return false}
  if(val('day')&&!val('address1')){say('Add your street address so we can find you.');$('#b-addr').focus();return false}if(val('day')&&!val('city')){say('Add your city.');$('#b-city').focus();return false}
  if(wants&&!em){say('Add your email so we can send your Orange Card. Changed your mind? Tap Back and pick No thanks.');$('#b-email').focus();return false}
  if(!/^\d{5}$/.test(val('zip'))){say('Enter your 5-digit zip code.');$('#b-zip2').focus();return false}}
 say('');return true};
$('#b-zip').oninput=e=>{const v=e.target.value.replace(/\D/g,'').slice(0,5);if(v!==e.target.value)e.target.value=v;const c=Q.zips[v];$('#b-area').textContent=v.length<5?'':c?`Yes, we clean in ${c}.`:'That’s outside our usual map. Send it anyway and we’ll let you know.'};
const ref=()=>{const r=(new URLSearchParams(location.search).get('ref')||'').trim().toUpperCase();return/^[A-Z0-9]{4,12}$/.test(r)?r:''};
// the zip typed at the start fills in the city and state; people can still change them
let guess='';const place=()=>{const z=val('zip'),c=$('#b-city');$('#b-zip2').value=z;$$('.maybe',f).forEach(e=>e.hidden=!!val('day'));if(c.value===guess){guess=/^452/.test(z)?'Cincinnati':Q.zips[z]||'';c.value=guess;$('#b-state').value=/^4[12]/.test(z)?'KY':/^4[67]/.test(z)?'IN':'OH'}};
$('#b-zip2').oninput=e=>{$('#b-zip').value=e.target.value;$('#b-zip').oninput({target:$('#b-zip')});e.target.value=val('zip')};
const D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],when=d=>{const x=new Date(d+'T12:00:00Z');return[D[x.getUTCDay()],M[x.getUTCMonth()],x.getUTCDate()]},nice=t=>{const[h,m]=t.split(':').map(Number);return(h%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(h<12?' AM':' PM')};
let had='',open={};
const hours=()=>{const d=val('day'),l=(open[d]||[]).filter(s=>s.ok),keep=val('time');$('#b-times').innerHTML=l.map(s=>`<label class="opt"><input type="radio" id="b-t-${s.start.replace(':','')}" name="time" value="${s.start}"${s.start===keep?' checked':''}><span><b>${nice(s.start)}</b></span></label>`).join('')};
const times=async(force)=>{const key=val('category')+[val('bedrooms'),val('bathrooms'),val('size')]+JSON.stringify(extras());if(key===had&&!force)return;had=key;const keep=val('day');$('#b-days').innerHTML='<p style="padding:14px 4px">Finding open times…</p>';$('#b-times').innerHTML='';const r=await API('avail',{service:val('category'),beds:val('bedrooms'),baths:val('bathrooms'),size:val('size'),extras:extras(),count:45});if(key!==had)return;
 if(r.error){had='';$('#b-days').innerHTML='';say('We couldn’t load open times. Choose “I’m not sure yet” and we’ll set the time with you.');return}
 open=Object.fromEntries(Object.entries(r.slots).filter(([,s])=>s.length));const first=Object.keys(open).find(d=>open[d].some(s=>s.ok));for(const d of Object.keys(open))if(d<first)delete open[d];
 $('#b-days').innerHTML=Object.entries(open).map(([d,s])=>{const[a,m,n]=when(d),ok=s.some(x=>x.ok);return`<label class="opt"><input type="radio" id="b-day-${d}" name="day" value="${d}"${ok?'':' disabled'}${ok&&d===keep?' checked':''}><span><small>${a}</small><b>${n}</b><small>${ok?m:'Full'}</small></span></label>`}).join('');hours()};
f.addEventListener('change',e=>{if(e.target.name==='day')hours();if(e.target.name==='access')$('#b-entry-l').hidden=!/key|code/.test(val('access'));price()});addEventListener('site-ready',price);
const send=async()=>{const phone=val('phone'),day=val('day');const r=await API('book',{zip:val('zip'),category:val('category'),frequency:val('frequency'),bedrooms:val('bedrooms'),bathrooms:val('bathrooms'),first_name:val('first_name'),last_name:val('last_name'),email:val('email'),phone,address1:val('address1'),apt:val('apt'),city:val('city'),state:val('state'),notes:val('notes'),size:val('size'),extras:extras(),access:val('access'),entry:/key|code/.test(val('access'))?val('entry'):'',sms_consent:$('#b-sms').checked,card:wants&&!member,ref:ref(),date:day,start:day?val('time'):'',policy:true});
 if(r.taken){at=path().indexOf('when');show();await times(true)}if(r.error)throw Error(r.error);return r};
const RULES=['Cancel or move your clean free up to 24 hours before it starts.','Cancel with less than 24 hours’ notice and there’s no refund.','Your card is charged after the clean, not before.','Not happy with a spot? Tell us within 24 hours and we re-clean it free.','If we arrive and can’t get in, it counts as a late cancellation.','Tell us about pets, and put away cash and valuables before we arrive.'];
const agree=()=>new Promise(ok=>{const d=$('#dlg-policy');$('#p-list').replaceChildren(...(window.SITE?.settings.policy||RULES).map(t=>Object.assign(document.createElement('li'),{textContent:t})));$('#p-yes').textContent=val('day')?'I agree, book it':'I agree, send it';let yes=false;$('#p-yes').onclick=()=>{yes=true;d.close()};d.onclose=()=>ok(yes);d.showModal()});
f.onsubmit=async e=>{e.preventDefault();if(!check())return;const p=path();if(at<p.length-1){at++;show();scrollTo(0,0);return}
 const n=$('#b-next');if(n.disabled||!await agree())return;n.disabled=true;n.textContent='Sending…';
 try{const got=await send(),bt=$('#b-time');Sound.play('yay');bt.hidden=!got.date;if(got.date){const[a,m,x]=when(got.date);bt.textContent=`${a}, ${m} ${x}, ${nice(got.start)} is saved for you.`}$('#b-said').textContent=got.price?`Your price is ${cash(got.price)}${val('frequency')!=='onetime'?' a visit':''}. Bek looks over every booking himself${got.date?'':' and will set the time with you'}.`:'Bek is looking at your details and will come back with a price, usually within a couple of hours.';if(got.emailed||got.texted)$('#b-said').textContent+=` We just sent you ${got.emailed&&got.texted?'an email and a text':got.emailed?'an email':'a text'} with the details.`;$('#b-who').textContent=val('first_name');$('#b-reach').textContent=val('phone')||val('email');$('#b-demo').hidden=live;$('#b-club').hidden=!got.card;sent=true;had='';guess='';f.reset();$('#b-entry-l').hidden=true;$('#b-area').textContent='';
  f.hidden=true;$('#b-done').hidden=false;box.classList.add('party');B.progress=1;B.done=performance.now();$('#b-line').textContent='Your house is 100% alive';$('#b-bar').style.width='100%';scrollTo({top:0,behavior:'instant'});B.party?.();$('#b-done h2').focus({preventScroll:true})}
 catch(x){say((x.message||'That didn’t go through.')+' You can also call or text (513) 613-4780.')}
 n.disabled=false;if(!sent)n.textContent=path()[at]==='you'?(val('day')?'Book it':'Send my details'):'Next'};
$('#b-back').onclick=()=>{at=Math.max(0,at-1);show();scrollTo(0,0)};
f.addEventListener('input',()=>$$('.msg',f).forEach(m=>m.textContent=''));
$('#b-again').onclick=()=>B.party?.();
for(const[k,v]of[['yes',true],['no',false]])$('#b-card-'+k).onclick=()=>{wants=v;at++;show();scrollTo(0,0)};
const fresh=()=>{sent=false;wants=false;at=0;f.hidden=false;$('#b-done').hidden=true;box.classList.remove('party');B.done=0};
document.addEventListener('click',e=>{const a=e.target.closest('a[href="#book"]');if(!a)return;back=B.open?back:scrollY;const s=a.dataset.type;if(s)$('#b-category-'+s).checked=true});
let skip='';
// someone signed in to their Orange Card doesn't have to type their name and email again
const known=()=>{let m=null;try{m=JSON.parse(sessionStorage.getItem('am_card'))}catch{}member=!!m;if(!m)return;const[a,...b]=m.name.split(' ');for(const[k,v]of[['#b-first',a],['#b-last',b.join(' ')],['#b-email',m.email]])if(!$(k).value)$(k).value=v||''};
const route=()=>{const on=location.hash==='#book';if(on===B.open)return;B.open=on;document.documentElement.classList.toggle('booking',on);
 if(on){if(sent)fresh();known();show(false);scrollTo({top:0,behavior:'instant'})}
 else{const t=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(t&&t.id!=='top')t.scrollIntoView({behavior:'instant'});else scrollTo({top:back,behavior:'instant'})}B.poke?.()};
addEventListener('hashchange',route);
// keep a half-filled form when the page reloads itself after an update
const h=window.claude?.hot;h?.snapshot?.(()=>({b:{at,sent,v:$$('input,textarea,select',f).map(e=>[e.id,/radio|checkbox/.test(e.type)?e.checked:e.value])}}));
const start=d=>{if(d?.b&&!d.b.sent){for(const[i,v]of d.b.v||[]){const e=document.getElementById(i);if(e)typeof v==='boolean'?e.checked=v:e.value=v}at=d.b.at|0}show(false);route()};
h?.ready?h.ready(start):start({});
}
