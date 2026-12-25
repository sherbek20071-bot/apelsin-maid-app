// Draws the cleaner badges, job photos and reviews. All of them are managed in /admin.
{
const $=(s,p=document)=>p.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const src=v=>v;
const face='<svg class="pic" viewBox="0 0 230 200" aria-hidden="true"><path fill="#ff7a14" d="M0 0h230v200H0z"/><circle cx="115" cy="118" r="66" fill="#fff6df"/><g fill="#ffb02e">'+[...Array(9)].map((_,i)=>`<path transform="translate(115 118) rotate(${i*40})" d="M0-8 15-48Q0-62-15-48Z"/>`).join('')+'</g><path fill="#03381b" d="M115 14 26 84l89-46 89 46z"/></svg>';
const badge=r=>{const b=el('article','badge');b.append(el('div','strap'),el('div','clip'));const c=el('div','card'),t=el('div','top'),l=el('img');l.src='logo-light.png';l.alt='';t.append(l);c.append(t);
 if(r.photo){const p=el('img','pic');p.src=src(r.photo);p.alt='Photo of '+r.name;c.append(p)}else c.insertAdjacentHTML('beforeend',face);
 const i=el('div','info');i.append(el('h3','',r.name),el('div','role',r.role||'Cleaner'));const dl=el('dl');for(const[k,n]of[['experience','Experience'],['best','Best at'],['languages','Speaks']])if(r[k])dl.append(el('dt','',n),el('dd','',r[k]));if(dl.children.length)i.append(dl);if(r.about)i.append(el('p','',r.about));
 if(r.checked){const o=el('div','ok');o.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1 3 5v6c0 5.500 3.800 10.700 9 12 5.200-1.300 9-6.500 9-12V5zm-1.500 16L6 12.500l2-2 2.500 2.500L16 7.500l2 2z"/></svg>';o.append('ID and background checked');i.append(o)}
 c.append(i);b.append(c);
 if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){b.onpointermove=e=>{const q=b.getBoundingClientRect();c.style.transform=`rotateY(${((e.clientX-q.left)/q.width-.5)*26}deg) rotateX(${(.5-(e.clientY-q.top)/q.height)*12}deg)`};b.onpointerleave=()=>c.style.transform=''}
 return b};
// A photo cut into upright strips. Each strip has the before on its front and the after on its back, and turns as the slider passes.
const seen=new Map(),calm=matchMedia('(prefers-reduced-motion:reduce)');let loop=0;
const io=new IntersectionObserver(es=>{for(const e of es){const j=seen.get(e.target);if(j)j.on=e.isIntersecting}if(!loop&&!calm.matches)loop=requestAnimationFrame(tick)},{rootMargin:'80px'});
const tick=t=>{loop=0;let any=false;for(const[p,j]of seen){if(!p.isConnected){io.unobserve(p);seen.delete(p);continue}if(!j.on)continue;any=true;if(!j.user)j.want=.5+.62*Math.sin(t/1500+j.k*1.3);j.s+=(Math.max(0,Math.min(1,j.want))-j.s)*(j.user?.3:.12);j.set(j.s)}if(any)loop=requestAnimationFrame(tick)};
let nth=0;
const job=r=>{const j=el('article','job'),p=el('div','ph'),ar=+r.shape||1.33,n=ar>1?14:ar>.8?10:7;j.style.setProperty('--ar',ar);const sl=el('div','slats'),st=[];
 for(let i=0;i<n;i++){const d=el('div');for(const k of['before','after']){const f=el('span'),m=el('img');m.src=src(r[k]);m.decoding='async';m.alt=i?'':(k==='before'?'Before: ':'After: ')+r.title;m.style.cssText=`width:calc(${n*100}% );left:${-i*100}%`;m.draggable=false;f.append(m);d.append(f)}st.push(d);sl.append(d)}
 const s=el('div','room'),g=el('input');g.type='range';g.min=0;g.max=100;g.value=50;g.setAttribute('aria-label',r.title+': slide to compare before and after');
 const o={k:nth++,on:false,user:false,want:.5,s:.5,set(v){s.style.setProperty('--s',v*100+'%');const w=2.6,x=v*(n+w)-w/2;st.forEach((d,i)=>{const a=Math.max(0,Math.min(1,(i+.5-x)/w+.5));d.style.transform=`rotateY(${a*a*(3-2*a)*180}deg)`})}};
 g.oninput=()=>{o.user=true;o.want=g.value/100;if(calm.matches)o.set(o.want)};o.set(.5);
 s.append(g,el('i'),el('b','','Before'),el('b','','After'));p.append(sl,s);seen.set(p,o);io.observe(p);
 if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){j.onpointermove=e=>{const q=j.getBoundingClientRect();p.style.transform=`rotateY(${((e.clientX-q.left)/q.width-.5)*12}deg) rotateX(${(.5-(e.clientY-q.top)/q.height)*8}deg)`};j.onpointerleave=()=>p.style.transform=''}
 j.append(p,el('h3','',r.title));for(const k of['note','area'])if(r[k])j.append(el('p','',r[k]));return j};
const draw=()=>{const A=window.APELSIN;$('#badges').replaceChildren(...A.team.map(badge));const n=el('div','next','Your place could be next.'),a=el('a','btn deep','Get a free quote');a.href='#book';n.append(a);$('#jobs').replaceChildren(...A.jobs.map(job),n)};
draw();
const big=b=>{const d=el('div'),n=b.dataset.n;for(let i=0;i<11;i++){const s=el('span','',n);s.style.transform=`translateZ(${(i-10)*2.2}px)`;if(i<10)s.setAttribute('aria-hidden','true');d.append(s)}if(n.length>6)d.style.fontSize=6/n.length+'em';b.replaceChildren(d)};document.querySelectorAll('.big').forEach(big);
// what's set in the admin replaces what the page came with
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),shown={};
// asked again whenever someone comes back to the page, and every minute while it's open, so admin changes show without a reload
let last='',asked=0;const told=()=>{for(const e of[$('.brag'),$('#got')])e.classList.add('ok')};
const load=async()=>{asked=Date.now();const d=await API('site');if(d.error||!d.settings)return told();const j=JSON.stringify(d);if(j===last)return;last=j;show(d)};
const show=d=>{const A=window.APELSIN,s=d.settings;window.SITE=d;if(s.club&&!same(s.club,shown.club)){shown.club=s.club;clubCard(s.club);try{localStorage.setItem('am_club',JSON.stringify(s.club))}catch{}}dispatchEvent(new Event('site-ready'));
 if(s.video&&!shown.video){shown.video=s.video;const v=s.video,p=$('#social .phone'),o=$('video',p);$('#social h2').textContent=v.title;$('#social p').textContent=v.text;if(v.embed){const f=el('iframe');f.src=v.embed;f.title=v.site+' video';f.loading='lazy';f.allow='fullscreen; encrypted-media';f.allowFullscreen=true;o.replaceWith(f)}else if(v.src){o.poster=v.poster||'';o.src=v.src;if(!v.poster)o.preload='metadata';o.setAttribute('aria-label',v.title)}}
 {const n=[...s.days].map(d=>(d+6)%7).sort((a,b)=>a-b),N=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],run=n.length>2&&n.at(-1)-n[0]===n.length-1;$('#open-hours').textContent=`${n.length===7?'Every day':run?`${N[n[0]]} to ${N[n.at(-1)]}`:n.map(x=>N[x]).join(', ')}, ${Core.nice(s.open)} to ${Core.nice(s.close)}.`}
 if(!same(A.team,d.team)||!same(A.jobs,d.jobs)){A.team=d.team;A.jobs=d.jobs;draw()}
 const B=[...document.querySelectorAll('.big')];[s.homes,s.years,'$'+s.referral].forEach((v,i)=>{if(B[i]&&v&&B[i].dataset.n!==v){B[i].dataset.n=v;big(B[i])}});B[2].parentNode.hidden=!+s.referral;$('.brag').textContent=`${s.homes} homes cleaned. ${s.years} year${s.years==='1'?'':'s'} in business.`;$('#got').textContent=`That’s how we got ${/\+/.test(s.homes)?'past':'to'} ${s.homes.replace('+','')} homes in ${s.years} year${s.years==='1'?'':'s'}.`;told();
 if(s.phone)document.querySelectorAll('a[href^="tel:"]').forEach(a=>{const t=s.phone.replace(/\D/g,'');a.href='tel:+'+(t.length===10?'1':'')+t;if(/\d{3}/.test(a.textContent)&&!a.children.length)a.textContent=s.phone});
 if(d.reviews.length){$('#avg').textContent=(d.reviews.reduce((n,r)=>n+r.stars,0)/d.reviews.length).toFixed(1);$('#many').textContent=d.reviews.length;$('.stars.slot').setAttribute('aria-label',$('#avg').textContent+' out of five stars');
  $('.quotes').replaceChildren(...d.reviews.map(r=>{const f=el('figure'),c=el('figcaption'),t=el('span','st','★'.repeat(r.stars)+'☆'.repeat(5-r.stars));t.setAttribute('aria-label',r.stars+' out of 5');c.append(t,el('b','',r.name),[r.place,r.source&&'via '+r.source].filter(Boolean).join(', '));f.append(el('blockquote','',r.text),c);return f}));window.tiltQuotes?.()}};
API('hit');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 1.500 3.200 6.800 7.300 1-5.300 5.200 1.300 7.400L12 18.300l-6.500 3.600 1.300-7.400L1.500 9.300l7.300-1z"/></svg>';
$('#r-stars').innerHTML=[5,4,3,2,1].map(n=>`<label><input type="radio" id="r-s${n}" name="stars" value="${n}" aria-label="${n} star${n>1?'s':''}">${STAR}</label>`).join('');
const rf=$('#f-review'),rm=$('.msg',rf);$('#r-open').onclick=()=>{rm.textContent='';$('#dlg-review').showModal()};
rf.onsubmit=async e=>{e.preventDefault();const b=$('[type=submit]',rf);if(b.disabled)return;b.disabled=true;const r=await API('review',{name:$('#r-name').value,place:$('#r-place').value,text:$('#r-text').value,stars:rf.elements.stars.value});b.disabled=false;rm.textContent=r.error||'Thank you! We read every one before it goes up.';if(!r.error)rf.reset()};
// the big card on the home page stamps itself when you reach it, then throws oranges at the free clean. Tap it to play again
const stamper={run:0,seen:false,R:null};
const liveCard=R=>{stamper.R=R;if(stamper.seen)playCard()};
const playCard=async()=>{const me=++stamper.run,R=stamper.R,box=$('#oc-live'),dots=[...box.querySelectorAll('i')],now=$('#oc-now'),wait=t=>new Promise(r=>setTimeout(r,t));if(calm.matches)return;dots.forEach((d,i)=>{const w=R.find(r=>r.at===i+1);d.className=w?'r':'';if(!w)d.textContent=i+1});now.textContent='';await wait(350);
 for(let i=0;i<dots.length;i++){if(me!==stamper.run)return;const w=R.find(r=>r.at===i+1),d=dots[i];now.textContent='Clean '+(i+1);if(w){d.className='r hit';if(w.kind==='free')burst(box);await wait(900)}else{d.className='s';d.textContent='';await wait(230)}}};
const burst=box=>{for(let i=0;i<18;i++){const b=el('span','ocbit'),a=i/18*6.283,d=150+Math.random()*190;$('.tilt',box).append(b);b.animate([{transform:'translateZ(60px) scale(.2)'},{transform:`translate3d(${Math.cos(a)*d}px,${Math.sin(a)*d*.8-60}px,${80+Math.random()*180}px) rotate(${Math.random()*500}deg)`,offset:.55},{transform:`translate3d(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+260}px,60px) rotate(800deg)`,opacity:0}],{duration:1500,easing:'cubic-bezier(.2,.7,.5,1)'}).onfinish=()=>b.remove()}};
{const box=$('#oc-live');new IntersectionObserver((es,o)=>{if(es.some(e=>e.isIntersecting)){o.disconnect();stamper.seen=true;playCard()}},{threshold:.55}).observe(box);box.onclick=playCard;
 if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){box.onpointermove=e=>{const q=box.getBoundingClientRect();$('.tilt',box).style.transform=`rotateY(${((e.clientX-q.left)/q.width-.5)*30}deg) rotateX(${(.5-(e.clientY-q.top)/q.height)*22}deg)`};box.onpointerleave=()=>$('.tilt',box).style.transform=''}}
// the Orange Card, drawn from the rewards Bek picked
const clubCard=R=>{const Z=R.at(-1).at,free=R.find(r=>r.kind==='free');for(const e of document.querySelectorAll('.oc-dots')){e.style.setProperty('--c',Core.cols(Z));e.parentNode.classList.toggle('many',Z>10);e.replaceChildren(...[...Array(Z)].map((_,i)=>{const r=R.find(r=>r.at===i+1),d=document.createElement('i');d.className=i<Math.min(2,Z-1)&&!r?'s':r?'r':'';d.textContent=d.className==='s'?'':!r?i+1:r.kind==='free'?'Free':r.kind==='gift'?'Gift':r.text.replace(' ','\n');d.style.whiteSpace='pre';return d}))}
 const nm=r=>r.kind==='free'?'Free':r.text;$('#oc-h').textContent=free?'Ever had a cleaner say “this one’s free”?':'Ever had a cleaner reward you for coming back?';$('#oc-l').textContent=(free?`We say it on your ${Core.ord(free.at)} clean.`:'We do.')+' It’s called the Orange Card, and it’s free to join.';$('#oc-pill').textContent=free?`Your ${Core.ord(free.at)} clean is free`:'Get rewarded for every clean';
 $('#oc-w').replaceChildren(...R.map(r=>{const l=el('li',r.kind==='gift'?'gift':'');l.append(el('b','',nm(r)),`your ${Core.ord(r.at)} clean`);return l}));liveCard(R);$('#b-ct').textContent=free?`Want your ${Core.ord(free.at)} clean free?`:'Want rewards for your cleans?';$('#b-perk').classList.toggle('rows',R.length>3||R.some(r=>r.kind==='gift'));$('#b-perk').replaceChildren(...R.map(r=>{const l=document.createElement('li'),b=document.createElement('b');b.textContent=Core.ord(r.at)+' clean';l.append(b,r.kind==='free'?'Free':r.text);return l}))};{let c;try{c=JSON.parse(localStorage.getItem('am_club'))}catch{}if(Array.isArray(c)&&c.length)clubCard(c)}
load();addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-asked>4000)load()});setInterval(()=>{if(!document.hidden)load()},60000);
// light up the menu for the part you're looking at
const links=[...document.querySelectorAll('header nav a[href^="#"]')],marks=links.map(a=>$(a.hash));
const mark=()=>{let k=-1;if(!window.BOOK?.open)marks.forEach((m,i)=>{if(m.getBoundingClientRect().top<innerHeight*.45)k=i});links.forEach((a,i)=>{a.classList.toggle('on',i===k);i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})};addEventListener('scroll',mark,{passive:true});addEventListener('hashchange',()=>setTimeout(mark));mark();
}
