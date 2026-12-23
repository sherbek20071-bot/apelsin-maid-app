// Short sounds made on the spot, so there is nothing to download. Phones only allow sound after a tap, so the first tap wakes it up.
const Sound=(()=>{let c;
 const wake=()=>{try{c=c||new(window.AudioContext||window.webkitAudioContext)();if(c.state!=='running')c.resume().catch(()=>{})}catch{}return c};
 for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,wake,{capture:true,passive:true});
 // one ringing note: a frequency, when, how loud, how long, and its overtones as [times, share]
 const ring=(x,out,f,t,v,d,parts=[[1,1],[2,.25]],type='sine')=>{for(const[k,s]of parts){const o=x.createOscillator(),g=x.createGain();o.type=type;o.frequency.value=f*k;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*s,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d/Math.sqrt(k));o.connect(g).connect(out);o.start(t);o.stop(t+d+.05)}};
 // a click or a rattle: filtered noise
 const tick=(x,out,t,f,v,d)=>{const n=Math.ceil(x.sampleRate*d),b=x.createBuffer(1,n,x.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**2;const s=x.createBufferSource(),q=x.createBiquadFilter(),g=x.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;q.Q.value=.9;g.gain.value=v;s.connect(q).connect(g).connect(out);s.start(t)};
 const BELL=[[1,1],[1.51,.45],[2.76,.4],[4.07,.2],[5.4,.12]];
 const tunes={
  // cha-ching: the lever, the drawer, then the bell and a few coins
  cash:(x,o,t)=>{tick(x,o,t,1700,.9,.05);tick(x,o,t+.075,2600,.8,.06);tick(x,o,t+.11,650,.7,.09);ring(x,o,1865,t+.17,.3,1.3,BELL);ring(x,o,2490,t+.255,.32,1.6,BELL);[.4,.47,.56,.63].forEach((d,i)=>ring(x,o,[4200,5100,4600,5600][i],t+d,.05,.22,[[1,1],[1.5,.5]]))},
  // it's confirmed: three rising notes and a shimmer
  yay:(x,o,t)=>{[[523.25,0],[659.25,.12],[783.99,.24],[1046.5,.38]].forEach(([f,d],i)=>ring(x,o,f,t+d,i===3?.32:.24,i===3?1.6:.6,[[1,1],[2,.3],[3,.12]]));[1568,2093,2637].forEach((f,i)=>ring(x,o,f,t+.55+i*.07,.07,.9))},
  // job complete: a little fanfare that lands on a big chord
  win:(x,o,t)=>{[[392,0,.16],[523.25,.13,.16],[659.25,.26,.16],[783.99,.39,.3],[659.25,.56,.16]].forEach(([f,d,l])=>ring(x,o,f,t+d,.2,l+.18,[[1,1],[2,.5],[3,.3],[4,.12]]));[523.25,659.25,783.99,1046.5].forEach(f=>ring(x,o,f,t+.7,.17,1.7,[[1,1],[2,.45],[3,.2]]));[1568,2093,2637,3136].forEach((f,i)=>ring(x,o,f,t+.85+i*.08,.06,.8))}};
 const put=(x,name,t)=>{const g=x.createGain(),k=x.createDynamicsCompressor();g.gain.value=.7;g.connect(k).connect(x.destination);tunes[name](x,g,t)};
 return{put,play:name=>{const x=wake();if(!x)return;const go=()=>{try{put(x,name,x.currentTime+.03)}catch{}};document.documentElement.dataset.sound=name;if(x.state==='running')go();else x.resume().then(go).catch(()=>{})}}})();
