// Five cutaway rooms (one per service). Each has things that are always there, "bad" (before) and "good" (after).
// Also Ollie, the orange with the green cap from the Apelsin Maid videos.
window.buildRooms=({THREE,mat,mesh,tex,R,model})=>{
const GREEN='#04401f',LEAF='#17733f',ORANGE='#ff6b00',AMBER='#ffb02e',WOOD='#b9783f',WHITE='#ffffff';
const cache={},geo=(k,f)=>cache[k]||(cache[k]=f()),mats={};
const M=(c,o)=>c.isMaterial?c:o?mat(c,o):mats[c]||(mats[c]=mat(c,{roughness:.55}));
// rounded box, y is its underside
const rb=(w,h,d,c,[x,y,z],p,ry=0,o)=>{const g=geo(['b',w,h,d].join(),()=>{const r=Math.min(.05,w*.25,h*.25),b=Math.min(.025,d*.2,r*.6),s=new THREE.Shape(),W=w/2-b,H=h/2-b;
  s.moveTo(-W+r,-H);s.absarc(W-r,-H+r,r,-Math.PI/2,0);s.absarc(W-r,H-r,r,0,Math.PI/2);s.absarc(-W+r,H-r,r,Math.PI/2,Math.PI);s.absarc(-W+r,-H+r,r,Math.PI,Math.PI*1.5);
  const e=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4});e.translate(0,0,-(d-2*b)/2);return e});
 const m=mesh(g,M(c,o),[x,y+h/2,z],p);m.rotation.y=ry;return m};
const cyl=(r1,r2,h,c,[x,y,z],p,o)=>mesh(geo(['c',r1,r2,h].join(),()=>new THREE.CylinderGeometry(r1,r2,h,28)),M(c,o),[x,y+h/2,z],p);
const ball=(r,c,at,p,sx=1,sy=1,sz=1,o)=>{const m=mesh(geo('s'+r,()=>new THREE.SphereGeometry(r,24,18)),M(c,o),at,p);m.scale.set(sx,sy,sz);return m};
const plane=(w,h,t,at,p,wall)=>{const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),at,p,false);if(wall==='left')m.rotation.y=Math.PI/2;else if(!wall)m.rotation.x=-Math.PI/2;return m};
const grime=(cols,n,a=.5,specks=400)=>tex(768,768,(c,w,h)=>{for(let i=0;i<n;i++){const x=R(40,w-40),y=R(40,h-40),r=R(40,190),g=c.createRadialGradient(x,y,0,x,y,r),k=cols[i%cols.length];g.addColorStop(0,`rgba(${k},${a*R(.5,1)})`);g.addColorStop(.6,`rgba(${k},${a*.4})`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<specks;i++){c.fillStyle=`rgba(${cols[0]},${R(.4,.9)})`;c.beginPath();c.ellipse(R(20,w-20),R(20,h-20),R(1,6),R(1,4),R(0,3),0,7);c.fill()}});
const boards=(a,b)=>tex(1024,1024,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);for(let i=0;i<10;i++){const off=R(0,w);for(let k=-1;k<3;k++){c.fillStyle=k+i&1?a:b;c.fillRect(off+k*w*.45-w*.4,i*h/10,w*.45,h/10);c.fillStyle='rgba(60,25,0,.28)';c.fillRect(off+k*w*.45-w*.4,i*h/10,3,h/10)}
  c.fillStyle='rgba(60,25,0,.28)';c.fillRect(0,i*h/10,w,3);for(let k=0;k<14;k++){c.strokeStyle=`rgba(80,40,10,${R(.04,.14)})`;c.beginPath();const y=R(i,i+1)*h/10;c.moveTo(0,y);c.bezierCurveTo(w*.3,y+R(-8,8),w*.6,y+R(-8,8),w,y);c.stroke()}}});
const tiles=(base,line,n,dirty)=>tex(1024,1024,(c,w,h)=>{c.fillStyle=line;c.fillRect(0,0,w,h);const s=w/n,g=dirty?7:5;for(let i=0;i<n;i++)for(let k=0;k<n;k++){c.fillStyle=base;c.globalAlpha=R(.88,1);c.beginPath();c.roundRect(i*s+g,k*s+g,s-2*g,s-2*g,8);c.fill();c.globalAlpha=1;if(!dirty){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(i*s+s*.18,k*s+s*.16,s*.3,s*.06)}}
 if(dirty)for(let i=0;i<60;i++){const x=R(0,w),y=h-R(0,1)**1.8*h,r=R(20,110),q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${i%2?'84,96,40':'112,84,44'},.6)`);q.addColorStop(1,'rgba(90,90,40,0)');c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}});

const S=1.65,HT=2.15;
const shell=(g,floor,wallL,wallB,trim=WHITE)=>{
 const f=mesh(new THREE.BoxGeometry(2*S+.12,.14,2*S+.12),[0,0,1,0,0,0].map(t=>t?mat('#fff',{map:floor,roughness:.38,clearcoat:.3}):M('#8a5a33')),[-.06,-.07,-.06],g);
 mesh(new THREE.BoxGeometry(.12,HT,2*S+.12),M(wallL),[-S-.06,HT/2,-.06],g);mesh(new THREE.BoxGeometry(2*S,HT,.12),M(wallB),[0,HT/2,-S-.06],g);
 rb(.04,.14,2*S,trim,[-S+.02,0,0],g);rb(2*S,.14,.04,trim,[0,0,-S+.02],g);return f};
const sky=tex(256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#58c4ee');g.addColorStop(1,'#dff6ff');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fff';for(const[x,y,r]of[[70,90,24],[100,80,32],[132,94,22],[190,150,18],[210,146,24]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}c.fillStyle='#4aa86d';c.beginPath();c.arc(60,320,120,0,7);c.arc(210,340,130,0,7);c.fill()});
const win=(p,at,w,h,left)=>{const g=new THREE.Group();g.position.set(...at);if(left)g.rotation.y=Math.PI/2;p.add(g);rb(w+.14,h+.14,.07,WHITE,[0,-h/2-.07,0],g);
 const q=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:sky}),[0,0,.04],g,false);q.receiveShadow=false;rb(.04,h,.03,WHITE,[0,-h/2,.045],g);rb(w,.04,.03,WHITE,[0,-.02,.045],g);rb(w+.24,.05,.16,WHITE,[0,-h/2-.1,.06],g);return g};
const slice=tex(512,512,(c,w)=>{const o=w/2;c.fillStyle=ORANGE;c.beginPath();c.arc(o,o,o,0,7);c.fill();c.fillStyle='#fff6df';c.beginPath();c.arc(o,o,o*.88,0,7);c.fill();for(let i=0;i<9;i++){const a=i*Math.PI*2/9;c.save();c.translate(o,o);c.rotate(a);const g=c.createLinearGradient(0,0,0,-o*.8);g.addColorStop(0,'#ffc04a');g.addColorStop(1,'#ff8a0a');c.fillStyle=g;c.beginPath();c.moveTo(0,-18);c.lineTo(o*.24,-o*.72);c.quadraticCurveTo(0,-o*.9,-o*.24,-o*.72);c.closePath();c.fill();c.restore()}});
const art=(p,at,s,left)=>{const g=new THREE.Group();g.position.set(...at);if(left)g.rotation.y=Math.PI/2;p.add(g);rb(s,s,.05,GREEN,[0,-s/2,0],g);rb(s*.86,s*.86,.03,'#fff6df',[0,-s*.43,.02],g);const m=mesh(new THREE.CircleGeometry(s*.33,40),mat('#fff',{map:slice}),[0,0,.045],g,false);return g};
const plant=(p,at,k=1)=>{const g=new THREE.Group();g.position.set(...at);g.scale.setScalar(k);p.add(g);cyl(.15,.11,.26,WHITE,[0,0,0],g);for(let i=0;i<9;i++){const a=i*2.4,m=ball(.17,i%2?LEAF:'#2f9a57',[Math.sin(a)*.13,.42+i*.045,Math.cos(a)*.13],g,.38,1.25,.16);m.rotation.set(Math.cos(a)*.6,0,-Math.sin(a)*.6)}return g};
const lump=(p,c,[x,y,z],s=1)=>{for(let i=0;i<4;i++)ball(.13,c,[x+R(-.1,.1)*s,y+.04*s,z+R(-.1,.1)*s],p,s*R(.8,1.3),s*R(.3,.5),s*R(.7,1.2))};
const cup=(p,c,at,tip)=>{const m=cyl(.05,.038,.13,c,at,p);if(tip){m.rotation.z=1.5;m.position.y=at[1]+.05}return m};
const critter=(p,c,at,s,ry=0)=>{const g=new THREE.Group();g.position.set(...at);g.scale.setScalar(s);g.rotation.y=ry;p.add(g);ball(.5,c,[0,.42,0],g,.92,1.05,.8,{roughness:.4,clearcoat:.5});for(const[x,z,r]of[[-.36,.1,.2],[.34,.12,.22],[0,.3,.2],[-.2,.26,.17],[.2,-.1,.2]])ball(r,c,[x,r*.7,z],g);ball(.2,c,[.1,.92,0],g);ball(.17,c,[-.14,.9,.02],g);
 for(const x of[-1,1]){ball(.14,WHITE,[x*.17,.6,.33],g,1,1,1,{roughness:.2,clearcoat:1});ball(.068,'#15100a',[x*.155,.6,.44],g);const b=rb(.2,.05,.05,'#15100a',[x*.18,.76,.38],g);b.rotation.z=x*-.3;const a=mesh(geo('arm',()=>new THREE.CapsuleGeometry(.065,.28,6,14)),M(c),[x*.52,.5,.06],g);a.rotation.z=x*-.9}
 const m=mesh(geo('mth',()=>new THREE.TorusGeometry(.1,.022,8,24,Math.PI)),M('#15100a'),[0,.42,.41],g);m.rotation.z=Math.PI;return g};
const twinkleG=(()=>{const s=new THREE.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.022:.12;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();return new THREE.ShapeGeometry(s)})();
const room=(i,build)=>model('room'+i,4.9,4.35,b=>{const g=new THREE.Group(),both=new THREE.Group(),bad=new THREE.Group(),good=new THREE.Group();g.rotation.y=-Math.PI/4;g.position.y=-.62;g.add(both,bad,good);b.add(g);build(both,bad,good);
 const tw=[...Array(9)].map(()=>{const m=new THREE.Mesh(twinkleG,new THREE.MeshBasicMaterial({color:'#fff',side:2,transparent:true}));m.position.set(R(-1.3,1.4),R(.2,1.9),R(-1.3,1.4));m.rotation.y=Math.PI/4;m.userData.p=R(0,6);good.add(m);return m});
 const o=ollie();o.scale.setScalar(.62);b.add(o);b.userData={bad,good,tw,ollie:o}});

// Ollie, standing on y=0, facing +z
const ollie=()=>{const g=new THREE.Group(),w=mat(WHITE,{roughness:.2,clearcoat:1});
 const body=new THREE.Group();body.position.y=.86;g.add(body);g.userData.body=body;
 const disc=mesh(geo('od',()=>{const c=new THREE.CylinderGeometry(.5,.5,.24,56);c.rotateX(Math.PI/2);return c}),M(ORANGE),null,body);mesh(geo('ot',()=>new THREE.TorusGeometry(.5,.12,16,56)),mat(ORANGE,{clearcoat:.6}),null,body);
 for(const z of[-1,1]){const f=mesh(geo('of',()=>new THREE.CircleGeometry(.5,48)),mat('#fff',{map:slice,roughness:.35,clearcoat:.6}),[0,0,z*.125],body);if(z<0)f.rotation.y=Math.PI}
 for(const x of[-1,1]){ball(.13,w,[x*.17,.1,.14],body,1,1.1,.7);ball(.06,'#15100a',[x*.155,.09,.225],body);const b=rb(.17,.045,.04,GREEN,[x*.18,.27,.17],body);b.rotation.z=x*.18;
  const l=mesh(geo('leg',()=>new THREE.CapsuleGeometry(.055,.2,6,14)),M(GREEN),[x*.18,.22,0],g);rb(.17,.12,.28,GREEN,[x*.18,0,.05],g);
  const arm=new THREE.Group();arm.position.set(x*.56,-.02,.04);body.add(arm);const a=mesh(geo('oa',()=>new THREE.CapsuleGeometry(.05,.26,6,14)),M(ORANGE),[x*.12,.09,.05],arm);a.rotation.z=x*-.95;ball(.1,'#ffd83a',[x*.27,.2,.07],arm,1,1,1,{roughness:.4,clearcoat:.5});body.userData[x<0?'L':'R']=arm}
 const sm=mesh(geo('om',()=>new THREE.TorusGeometry(.13,.028,10,28,Math.PI)),M('#15100a'),[0,-.1,.15],body);sm.rotation.z=Math.PI;
 const hat=mesh(geo('oh',()=>new THREE.SphereGeometry(.34,32,18,0,6.284,0,Math.PI/2)),M(GREEN),[0,.46,0],body);hat.scale.set(1,.85,.9);cyl(.36,.36,.06,GREEN,[0,.43,0],body);const v=ball(.26,GREEN,[0,.45,.24],body,1,.12,.8);mesh(geo('ob',()=>new THREE.CircleGeometry(.09,28)),mat('#fff',{map:slice}),[0,.6,.27],body).rotation.x=-.45;
 const s=new THREE.Group();s.position.set(-.3,.3,.12);s.rotation.y=.35;body.userData.L.add(s);cyl(.07,.08,.22,'#bfeccf',[0,-.1,0],s,{clearcoat:1,roughness:.2});rb(.09,.07,.09,WHITE,[0,.12,0],s);rb(.22,.08,.09,ORANGE,[-.04,.18,0],s);
 return g};
model('ollie',2.1,2.1,b=>{const o=ollie();o.position.y=-.95;b.add(o);b.userData={ollie:o}});

// 1 Standard: living room
room(0,(a,bad,good)=>{shell(a,boards('#d79a5b','#cf8f4e'),'#ffe2bd','#ffcf96');win(a,[.55,1.25,-S+.02],.95,.85);art(a,[-S+.03,1.4,-.35],.62,true);
 const rug=cyl(1.02,1.02,.03,WHITE,[.25,0,.25],a);mesh(new THREE.TorusGeometry(.9,.035,8,60),M(ORANGE),[.25,.03,.25],a).rotation.x=Math.PI/2;
 rb(1.7,.34,.72,LEAF,[.2,.12,-1.12],a);rb(1.7,.55,.24,LEAF,[.2,.4,-1.4],a);for(const x of[-.72,1.12])rb(.24,.58,.78,LEAF,[x,.08,-1.12],a);for(const x of[-.18,.58])rb(.73,.16,.6,'#1f8a4d',[x,.44,-1.02],a);for(const x of[-.6,1])cyl(.03,.02,.12,WOOD,[x,0,-.85],a);
 cyl(.42,.42,.06,WOOD,[.3,.34,.3],a);for(let i=0;i<3;i++)cyl(.025,.02,.34,WOOD,[.3+Math.sin(i*2.1)*.27,0,.3+Math.cos(i*2.1)*.27],a);
 rb(.36,.75,1.05,WOOD,[-1.4,0,-.35],a);for(const y of[.1,.4])rb(.02,.24,.94,'#8d5627',[-1.21,y,-.35],a);
 cyl(.16,.18,.04,GREEN,[1.38,0,-1.35],a);cyl(.015,.015,1.35,GREEN,[1.38,0,-1.35],a);cyl(.14,.24,.28,AMBER,[1.38,1.25,-1.35],a,{emissive:'#ff9a1a',emissiveIntensity:.45});plant(a,[-1.3,0,1.2],1.15);
 // before
 plane(3.2,3.2,grime(['92,72,48','130,110,80'],34,.55,900),[0,.035,0],bad);plane(3,1.9,grime(['120,100,70'],10,.28,60),[0,1.05,-S+.012],bad,'back');
 const pz=rb(.44,.05,.44,'#d8b48a',[.32,.4,.28],bad,.5);const lid=rb(.44,.44,.03,'#e6c69f',[.48,.42,.04],bad,.5);cyl(.17,.17,.02,'#f2b13c',[.32,.45,.28],bad);for(const[x,z]of[[.27,.3],[.38,.24],[.33,.38]])cyl(.03,.03,.012,'#c5371d',[x,.468,z],bad);
 lump(bad,'#6f7fd8',[-.35,.62,-1],1.3);lump(bad,'#e2574c',[.75,.62,-.95],1.2);lump(bad,'#f3f0e6',[-.55,.03,.55],1.5);lump(bad,'#6f7fd8',[1.05,.03,.85],1.4);lump(bad,'#c94f8a',[.1,.03,1.25],1.2);
 cup(bad,'#e2574c',[.05,.4,.2]);cup(bad,WHITE,[.9,.03,.2],1);cup(bad,'#e2574c',[-.6,.03,1.15],1);for(const[x,z,r]of[[.95,-.3,.4],[-.9,.4,1.3]]){const c=rb(.34,.34,.14,ORANGE,[x,.03,z],bad,r);c.rotation.x=1.2}
 for(let i=0;i<3;i++)rb(.24,.05,.32,['#e2574c',AMBER,'#6f7fd8'][i],[-1.38,.75+i*.05,-.5+i*.03],bad,i*.5);critter(bad,'#8b8172',[-.95,.02,.95],.34,.7);
 // after
 for(const[x,r]of[[-.42,.18],[.86,-.18]]){const c=rb(.36,.36,.13,ORANGE,[x,.6,-1.12],good,r);c.rotation.x=-.22}rb(.3,.05,.22,GREEN,[.22,.4,.34],good,.3);cyl(.06,.05,.13,WHITE,[.5,.4,.2],good);for(let i=0;i<3;i++)ball(.055,ORANGE,[.47+i*.035,.56,.2-i%2*.05],good);for(let i=0;i<4;i++)rb(.05,.24+i%2*.04,.2,[GREEN,ORANGE,AMBER,LEAF][i],[-1.42,.75,-.72+i*.07],good,Math.PI/2)});

// 2 Deep clean: bathroom, with the Grout Gang
room(1,(a,bad,good)=>{const t=tiles('#ffffff','#bfe6cf',9);shell(a,tiles('#1f8a4d','#d8f3e2',8),WHITE,WHITE);
 const wall=(m,p)=>{const x=mesh(new THREE.PlaneGeometry(2*S,HT-.14),new THREE.MeshStandardMaterial({map:m,roughness:.25,envMapIntensity:.5}),[0,HT/2+.07,-S+.006],p,false);const y=mesh(x.geometry,x.material,[-S+.006,HT/2+.07,0],p,false);y.rotation.y=Math.PI/2};wall(t,good);wall(tiles('#e4e2cf','#6d6a42',9,true),bad);
 const w={roughness:.15,clearcoat:1};rb(1.75,.56,.82,WHITE,[-.68,.06,-1.18],a,0,w);for(const[x,z]of[[-1.4,-.85],[.04,-.85]])ball(.07,AMBER,[x,.05,z],a);
 cyl(.02,.02,.5,AMBER,[-1.5,.62,-1.18],a);rb(.3,.05,.05,AMBER,[-1.4,1.08,-1.18],a);const rod=cyl(.018,.018,1.8,AMBER,[-.68,1.05,-.74],a);rod.rotation.z=Math.PI/2;rod.position.y=1.95;for(let i=0;i<5;i++)cyl(.055,.07,1.42,i%2?ORANGE:'#ff8a2a',[.02+i*.045,.53,-.74+(i%2)*.04],a);
 rb(.44,.5,.2,WHITE,[.85,.42,-1.5],a,0,w);rb(.36,.3,.44,WHITE,[.85,.04,-1.22],a,0,w);ball(.26,WHITE,[.85,.38,-1.14],a,.86,.35,1.05,w);
 cyl(.09,.13,.62,WHITE,[-1.32,0,.5],a);ball(.34,WHITE,[-1.3,.72,.5],a,.75,.35,1,w);cyl(.022,.022,.2,AMBER,[-1.5,.8,.5],a);rb(.12,.035,.035,AMBER,[-1.45,.97,.5],a);
 const mr=cyl(.36,.36,.04,AMBER,[0,0,0],a);mr.rotation.z=Math.PI/2;mr.position.set(-S+.04,1.42,.5);const gl=mesh(new THREE.CircleGeometry(.32,40),new THREE.MeshBasicMaterial({color:'#d8f3ff'}),[-S+.068,1.42,.5],good,false);gl.rotation.y=Math.PI/2;const gd=mesh(gl.geometry,M('#a9a88c'),[-S+.068,1.42,.5],bad,false);gd.rotation.y=Math.PI/2;
 plane(3.2,3.2,grime(['70,66,34','104,82,44'],40,.6,500),[0,.012,0],bad);const wat=(c,p)=>rb(1.5,.03,.58,c,[-.68,.6,-1.18],p);wat('#7c7440',bad);wat('#8fdcf5',good);
 plane(1.6,.5,grime(['110,90,40'],12,.7,80),[-.68,.32,-.765],bad,'back');critter(bad,'#5f8f55',[.1,.02,.35],.72,.75);critter(bad,'#4c7a47',[-.55,.02,.85],.52,1);critter(bad,'#74a266',[.95,.02,-.15],.5,.6);lump(bad,'#c9c2a4',[.4,.02,1.2],1.6);for(let i=0;i<3;i++)cyl(.05,.05,.22,[ORANGE,'#6f7fd8','#c94f8a'][i],[-1.35+i*.16,.63,-.86],bad).rotation.z=i-1;
 for(let i=0;i<16;i++)ball(.09,WHITE,[-1.35+R(0,1.25),.64,-1.18+R(-.22,.22)],good,1,.8,1,{roughness:.2,clearcoat:1});const dk=ball(.1,'#ffd83a',[-.4,.76,-1.05],good,1.2,.8,.9);ball(.065,'#ffd83a',[-.31,.87,-1.02],good);ball(.03,ORANGE,[-.24,.86,-1],good);
 rb(.95,.03,.62,ORANGE,[.05,0,.3],good,0);for(let i=0;i<3;i++)rb(.36,.08,.26,[WHITE,AMBER,WHITE][i],[.85,.9+i*.08,-1.5],good);plant(good,[1.35,0,-1.3],.9)});

// 3 Move out: kitchen, with Greg in the oven
room(2,(a,bad,good)=>{shell(a,tiles('#fff3df','#e2c9a4',6),'#bfe8d0','#d6f3e2');win(a,[.95,1.5,-S+.02],.8,.62);
 for(const x of[-.42,1.12]){rb(.86,.86,.6,LEAF,[x+.02,.04,-1.32],a);for(const k of[-.2,.24]){rb(.38,.68,.03,'#1f8a4d',[x+k,.12,-1.01],a);rb(.03,.16,.03,AMBER,[x+k+.13,.52,-.98],a)}}
 rb(3.2,.07,.68,WHITE,[.0,.9,-1.3],a,0,{roughness:.2,clearcoat:.8});
 // oven: hollow box in the middle
 const st='#e9edf0';rb(.72,.12,.6,st,[.36,.04,-1.32],a);for(const x of[.03,.69])rb(.06,.62,.6,st,[x,.14,-1.32],a);rb(.72,.16,.6,st,[.36,.74,-1.32],a);rb(.62,.6,.04,'#2a2420',[.36,.15,-1.58],a);rb(.62,.04,.5,'#39312b',[.36,.15,-1.32],a);for(let i=0;i<4;i++){const k=cyl(.04,.04,.04,ORANGE,[.14+i*.145,.8,-1],a);k.rotation.x=Math.PI/2;k.position.y=.82;k.position.z=-1}for(const[x,z]of[[.2,-1.45],[.52,-1.45],[.2,-1.17],[.52,-1.17]])cyl(.1,.1,.02,'#2a2420',[x,.97,z],a);
 for(const x of[-1.12,-.5]){rb(.56,.62,.34,'#1f8a4d',[x,1.42,-1.46],a);rb(.03,.14,.03,AMBER,[x+.2,1.48,-1.27],a)}rb(.6,.24,.42,st,[.36,1.6,-1.42],a);
 rb(.66,1.6,.7,st,[-1.28,.03,.05],a,0,{roughness:.25,clearcoat:.7});rb(.03,.5,.04,'#9aa6ad',[-.93,.95,.3],a);rb(.02,.02,.66,'#9aa6ad',[-.945,.62,.05],a);
 const door=new THREE.Group();door.position.set(.36,.18,-1);a.add(door);door.rotation.x=1.35;rb(.64,.56,.05,st,[0,0,0],door);rb(.44,.3,.02,'#3a3029',[0,.13,-.03],door);
 plane(3.2,3.2,grime(['96,64,24','60,42,20'],36,.6,700),[0,.012,0],bad);plane(1.3,1.1,grime(['120,80,20'],16,.75,200),[.4,1.35,-S+.012],bad,'back');plane(.6,1.2,grime(['120,90,40'],9,.55,80),[-.94,.85,.05],bad,'left');critter(bad,'#80602a',[.36,.2,-1.14],.6,0);
 for(const[x,z,s,r]of[[1.05,.35,.52,.3],[.95,.98,.44,-.2],[-.7,1.15,.48,.5]]){rb(s,s*.75,s,'#c99a62',[x,.01,z],bad,r);rb(s*.16,s*.755,s*1.01,'#e6c69f',[x,.012,z],bad,r)}rb(.36,.28,.34,'#c99a62',[1.04,.4,.36],bad,.7);
 for(let i=0;i<4;i++)cyl(.14-.01*i,.1,.03,[WHITE,AMBER][i%2],[-.55,.97+i*.03,-1.2],bad).rotation.z=R(-.12,.12);cup(bad,'#e2574c',[-.2,.97,-1.12],1);cyl(.13,.12,.14,'#6b6f73',[.2,.99,-1.17],bad);ball(.12,'#a7b04a',[.2,1.12,-1.17],bad,1,.5,1);lump(bad,'#5a4326',[.36,.01,-.4],1.2);lump(bad,WHITE,[-.2,.01,.45],1.1);
 for(let i=0;i<3;i++){const r=rb(.56,.012,.4,'#cfd6da',[.36,.3+i*.14,-1.28],good);r.material=M('#cfd6da')}cyl(.17,.1,.1,WHITE,[1.1,.97,-1.28],good);for(const[x,y,z]of[[1.04,1.1,-1.24],[1.17,1.1,-1.3],[1.1,1.18,-1.27]])ball(.07,ORANGE,[x,y,z],good);
 const ky=mesh(new THREE.TorusGeometry(.055,.014,8,24),M(AMBER),[-.45,.985,-1.15],good);ky.rotation.x=Math.PI/2;rb(.16,.02,.03,AMBER,[-.32,.97,-1.15],good);plant(good,[1.35,0,.2],1)});

// 4 Construction
room(3,(a,bad,good)=>{const wood=boards('#e0ab6c','#d6a05f');shell(a,wood,'#ffffff','#f3fbf6');win(a,[.1,1.18,-S+.02],1.7,1.2);
 cyl(.008,.008,.5,GREEN,[.5,1.95,.3],good);cyl(.06,.26,.22,ORANGE,[.5,1.74,.3],good,{clearcoat:.8});ball(.08,'#fff3c4',[.5,1.74,.3],good,1,1,1,{emissive:'#ffd36b',emissiveIntensity:1});
 plane(3.25,3.25,grime(['236,232,222','214,206,190'],60,.95,200),[0,.012,0],bad);plane(3.25,3.25,grime(['150,140,122'],14,.5,1200),[0,.016,0],bad);plane(3.2,2,grime(['210,200,180'],18,.6,150),[-S+.012,1.05,0],bad,'left');
 const film=mesh(new THREE.PlaneGeometry(1.86,1.36),new THREE.MeshPhysicalMaterial({color:'#5cb8ea',transparent:true,opacity:.62,roughness:.25,clearcoat:1,side:2}),[.1,1.18,-S+.12],bad,false);for(const[x,y]of[[-.8,1.84],[1,1.84],[-.8,.52],[1,.52]]){const t=rb(.24,.07,.02,'#3f7fe0',[x,y,-S+.13],bad);t.rotation.z=x*y>0?-.7:.7}
 const lad=new THREE.Group();lad.position.set(-1.05,0,-.55);lad.rotation.y=.9;bad.add(lad);for(const k of[-1,1]){const s=new THREE.Group();s.rotation.x=k*.2;s.position.z=k*-.0;lad.add(s);for(const x of[-.22,.22])rb(.05,1.65,.05,AMBER,[x,-.02,k*.3],s);for(let i=0;i<5;i++)rb(.44,.04,.07,k>0?'#e9edf0':AMBER,[0,.22+i*.3,k*.3],s)}
 for(const[x,z,c]of[[.75,.55,ORANGE],[1.12,.25,LEAF]]){cyl(.17,.15,.3,'#e9edf0',[x,.01,z],bad);cyl(.15,.15,.02,c,[x,.3,z],bad);ball(.06,c,[x+.14,.2,z+.08],bad,1,2,.6)}const br=rb(.05,.3,.03,WOOD,[.75,.33,.55],bad);br.rotation.z=.5;
 for(let i=0;i<4;i++){const s=rb(.95,1.15,.05,i%2?'#e8e4d8':'#d9d4c6',[1.1,.02,-1.28+i*.06],bad,.12);s.rotation.x=-.2}for(let i=0;i<20;i++){const m=rb(.1,.07,.13,i%3?'#e8e4d8':'#b9783f',[R(-1.2,1.3),.01,R(-.1,1.45)],bad,R(0,3));m.scale.setScalar(R(.5,1.7))}for(let i=0;i<3;i++)rb(1.1,.04,.12,WOOD,[-.55,.02+i*.04,1.1+i*.05],bad,.25+i*.2);ball(.4,'#efeadd',[.1,-.02,.95],bad,1,.35,.8);ball(.3,'#efeadd',[-.35,-.02,.35],bad,1,.3,1);critter(bad,'#d9d2c0',[.1,.08,.92],.42,.75);
 const cone=new THREE.Group();cone.position.set(1.3,0,1.15);bad.add(cone);rb(.3,.03,.3,ORANGE,[0,0,0],cone);cyl(.03,.12,.36,ORANGE,[0,.03,0],cone);cyl(.07,.09,.08,WHITE,[0,.16,0],cone);
 plant(good,[-1.25,0,-1.2],1.5);rb(.9,.36,.5,LEAF,[-1.05,.08,.55],good,Math.PI/2);rb(.9,.46,.16,LEAF,[-1.36,.3,.55],good,Math.PI/2);cyl(.75,.75,.025,WHITE,[.45,0,.35],good);art(good,[-S+.03,1.4,.5],.6,true);cyl(.3,.3,.05,WOOD,[.45,.3,.35],good);cyl(.04,.12,.3,GREEN,[.45,0,.35],good);ball(.07,ORANGE,[.42,.42,.35],good);ball(.07,ORANGE,[.52,.42,.4],good)});

// 5 Airbnb: bedroom
room(4,(a,bad,good)=>{shell(a,boards('#c98a4c','#bf7f42'),'#ffb877','#ffa75a');win(a,[-S+.02,1.3,.75],.85,.8,true);
 cyl(1.15,1.15,.025,'#fff6df',[.35,0,.35],a);rb(1.5,.95,.12,GREEN,[.1,.1,-1.55],a);rb(1.42,.24,1.9,WOOD,[.1,.1,-.58],a);rb(1.36,.2,1.84,WHITE,[.1,.33,-.58],a);
 for(const x of[-.95,1.15]){rb(.42,.46,.4,WOOD,[x,.04,-1.38],a);rb(.34,.16,.02,'#8d5627',[x,.26,-1.17],a);cyl(.05,.08,.16,WHITE,[x,.5,-1.4],a);cyl(.1,.16,.18,AMBER,[x,.66,-1.4],a,{emissive:'#ff9a1a',emissiveIntensity:.5})}art(a,[.1,1.6,-S+.03],.6);
 plane(3.2,3.2,grime(['80,52,30','110,84,54'],26,.5,700),[0,.03,0],bad);lump(bad,WHITE,[-.25,.55,-1.2],1.7);lump(bad,WHITE,[.6,.55,-1.05],1.5);
 for(let i=0;i<17;i++)ball(.2,i%3?'#ff8a3a':'#ff7a1f',[.1+R(-.55,.6),.55+R(0,.08),-.55+R(-.5,.75)],bad,R(.8,1.5),R(.45,.9),R(.7,1.3));for(let i=0;i<6;i++)ball(.18,'#ff8a3a',[.9+R(-.05,.2),.1+i*.07,-.1+R(-.25,.3)],bad,R(.8,1.2),R(.5,.9),R(.8,1.4));
 lump(bad,WHITE,[-1,.03,.4],1.7);lump(bad,'#8fdcf5',[.55,.03,1.05],1.6);for(const[x,z,t]of[[-.55,1.05,0],[-.4,1.2,1],[1.25,.75,1]]){const c=new THREE.Group();c.position.set(x,.03,z);if(t){c.rotation.z=1.55;c.position.y=.09}bad.add(c);cyl(.055,.055,.22,'#2f7d4a',[0,0,0],c);cyl(.02,.045,.09,'#2f7d4a',[0,.22,0],c)}const bag=rb(.26,.32,.1,'#e2574c',[.05,.03,.95],bad,.5);bag.rotation.x=1.2;for(let i=0;i<9;i++)cyl(.04,.04,.01,AMBER,[.1+R(-.25,.3),.035,1.2+R(-.2,.2)],bad);rb(.62,.42,.24,'#6f7fd8',[1.15,.03,.05],bad,.4);critter(bad,'#a08a72',[-.95,.02,1.15],.36,.8);
 rb(1.44,.16,1.32,ORANGE,[.1,.46,-.3],good);rb(1.46,.17,.26,WHITE,[.1,.462,-.92],good);for(const x of[-.24,.44]){const p=rb(.6,.36,.16,WHITE,[x,.55,-1.34],good);p.rotation.x=-.4}const cu=rb(.4,.26,.12,GREEN,[.1,.56,-1.12],good);cu.rotation.x=-.4;
 for(let i=0;i<3;i++)rb(.46,.07,.3,[WHITE,AMBER,WHITE][i],[.1,.62+i*.07,-.12],good);ball(.08,ORANGE,[.1,.9,-.12],good);rb(.7,.3,.34,LEAF,[.1,.05,.72],good);const cd=rb(.24,.17,.015,WHITE,[1.1,.52,-1.22],good);cd.rotation.x=-.2;plant(good,[1.38,0,.95],1.05)});
return{ollie,slice,cyl,ball,rb,plant};
};
