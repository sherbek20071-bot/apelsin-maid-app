// The orange house: wipe it clean in the hero, then it turns to show its slices as you scroll the services.
{
const box=document.getElementById('scene'),stage=document.getElementById('stage'),wipe=document.getElementById('wipe');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){}
if(!renderer){box.remove();document.querySelectorAll('.slot').forEach(s=>s.style.display='none');wipe.remove()}else{
box.append(renderer.domElement);
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<900?1.75:2));
renderer.toneMapping=THREE.NoToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,60);cam.position.set(0,.35,7.5);cam.lookAt(0,0,0);
const V=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=THREE.MathUtils.lerp,smooth=THREE.MathUtils.smoothstep;

// soft studio reflections
{const s=new THREE.Scene();s.background=new THREE.Color('#9fd3b6');
 const lamp=(x,y,z,w,h,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 lamp(-4,5,4,4,3,'#fff');lamp(5,2,3,1.4,5,'#fff6e0');lamp(0,-5,0,9,9,'#1d5a35');
 scene.environment=new THREE.PMREMGenerator(renderer).fromScene(s,.04).texture}
scene.add(new THREE.HemisphereLight('#ffffff','#5fae7e',.9));
const sun=new THREE.DirectionalLight('#fff3dc',2.4);sun.position.set(-4,6,5);sun.castShadow=true;sun.shadow.mapSize.setScalar(innerWidth<900?1024:2048);sun.shadow.radius=6;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-4});scene.add(sun);
const fill=new THREE.DirectionalLight('#fff',.85);fill.position.set(5,3,6);scene.add(fill);
const back=new THREE.DirectionalLight('#fff',1.1);back.position.set(5,2,-3);scene.add(back);

const mat=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.5,envMapIntensity:.5,...o});
const mesh=(g,m,p,parent,shadow=true)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o};
const tex=(w,h,draw,color=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const R=(a,b)=>a+Math.random()*(b-a);

const root=new THREE.Group(),yard=new THREE.Group(),house=new THREE.Group();scene.add(root);root.add(yard,house);
const GREEN='#04401f',ORANGE='#ff6b00';

// peel
const bump=tex(2048,1024,(c,w,h)=>{c.fillStyle='#999';c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const y=R(0,h),r=R(3,6),x=R(0,w),s=1/Math.max(.25,Math.sin(y/h*Math.PI));const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#444');g.addColorStop(1,'#99999900');c.save();c.translate(x,y);c.scale(s,1);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()}},false);
mesh(new THREE.SphereGeometry(1,128,96,0,Math.PI,0,Math.PI),mat(ORANGE,{bumpMap:bump,bumpScale:1.6,roughness:.42,clearcoat:.5,clearcoatRoughness:.35}),null,house);

// cut face
mesh(new THREE.TorusGeometry(.965,.036,20,120),mat(ORANGE),null,house);
const face=mesh(new THREE.CircleGeometry(.96,96),mat('#fff6df',{roughness:.8}),[0,0,-.012],house);face.rotation.y=Math.PI;
const pulp=tex(512,1024,(c,w,h)=>{const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,'#ffc247');g.addColorStop(.45,'#ff9d12');g.addColorStop(1,'#ff7600');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<420;i++){const a=R(-.36,.36),r=R(.18,1)*h,x=w/2+Math.tan(a)*r*1.05,y=h-r,l=R(30,95);c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=R(.12,.4);c.fillStyle=Math.random()<.6?'#ffd873':'#f56200';c.beginPath();c.ellipse(0,0,R(5,12),l/2,0,0,7);c.fill();c.restore()}});
const wedgeGeo=(()=>{const s=new THREE.Shape(),h=.262,r=.83,k=.055;s.moveTo(0,.12);
 s.lineTo(Math.sin(h)*(r-k),Math.cos(h)*(r-k));s.quadraticCurveTo(Math.sin(h)*r,Math.cos(h)*r,Math.sin(h-k)*r,Math.cos(h-k)*r);
 s.absarc(0,0,r,Math.PI/2-h+k,Math.PI/2+h-k,false);
 s.quadraticCurveTo(-Math.sin(h)*r,Math.cos(h)*r,-Math.sin(h)*(r-k),Math.cos(h)*(r-k));s.lineTo(0,.12);
 const g=new THREE.ExtrudeGeometry(s,{depth:.13,bevelEnabled:true,bevelSize:.02,bevelThickness:.035,bevelSegments:6,curveSegments:24}),p=g.attributes.position,u=g.attributes.uv;
 for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/.52+.5,p.getY(i)/.86);
 g.translate(0,0,-.15);return g})();
const slices=new THREE.Group();house.add(slices);
const wedges=[...Array(10)].map((_,i)=>{const a=(i*36+18)*Math.PI/180;const m=mesh(wedgeGeo,mat('#fff',{map:pulp,roughness:.22,clearcoat:1,clearcoatRoughness:.12,emissive:'#ff7a00',emissiveIntensity:.12}),null,slices);m.rotation.z=a-Math.PI/2;return Object.assign(m,{a,pop:0})});

// roof and chimney, from the logo
const roof=new THREE.Group();house.add(roof);
{const s=new THREE.Shape();s.moveTo(-1.36,.36);s.lineTo(0,1.42);s.lineTo(1.36,.36);s.lineTo(0,1.13);s.closePath();
 const g=new THREE.ExtrudeGeometry(s,{depth:.86,bevelEnabled:true,bevelSize:.018,bevelThickness:.02,bevelSegments:4});g.translate(0,0,-.16);
 mesh(g,mat(GREEN,{roughness:.45,clearcoat:.4}),null,roof);
 mesh(new THREE.BoxGeometry(.25,.6,.25),mat(GREEN),[.66,1.12,.2],roof);
 mesh(new THREE.BoxGeometry(.33,.08,.33),mat('#fff'),[.66,1.44,.2],roof)}

// door and four-pane window
const front=new THREE.Group();front.name='front';house.add(front);
{const arch=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w,0);s.lineTo(-w,h-w);s.absarc(0,h-w,w,Math.PI,0,true);s.lineTo(w,0);s.closePath();return s};
 const ex=(s,d)=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:24});
 mesh(ex(arch(.25,.72),.5),mat('#fff'),[-.24,-.95,.52],front);
 mesh(ex(arch(.185,.63),.05),mat(GREEN,{clearcoat:.6}),[-.24,-.95,1.02],front);
 mesh(new THREE.SphereGeometry(.026,20,16),mat('#ffb02e',{metalness:.5,roughness:.25}),[-.12,-.68,1.1],front);
 mesh(new THREE.BoxGeometry(.7,.08,.32),mat('#fff'),[-.24,-.94,1.14],front);
 const w=new THREE.Group(),d=V(.36,.2,.9).normalize();w.position.copy(d).multiplyScalar(.95);w.lookAt(d.multiplyScalar(3));front.add(w);
 mesh(new THREE.BoxGeometry(.56,.56,.16),mat('#fff'),[0,0,0],w);
 for(const x of[-1,1])for(const y of[-1,1])mesh(new THREE.BoxGeometry(.205,.205,.03),mat('#ffa31a',{emissive:'#ff8a00',emissiveIntensity:.35,roughness:.12,clearcoat:1}),[x*.118,y*.118,.08],w,false)}

// yard
{const g=mat('#2f9a57',{roughness:.95});
 mesh(new THREE.SphereGeometry(9,96,64),g,[0,-9.93,0],yard,false);
 mesh(new THREE.SphereGeometry(6,64,48),mat('#63bd84',{roughness:1}),[-5.5,-6.7,-5],yard,false);
 mesh(new THREE.SphereGeometry(7,64,48),mat('#7fcc9b',{roughness:1}),[5.5,-7.6,-7],yard,false);
 [[-.24,1.62],[-.34,2.02],[-.2,2.42]].forEach(([x,z])=>{const s=mesh(new THREE.CylinderGeometry(.21,.23,.05,32),mat('#fff'),[x,Math.sqrt(81-x*x-z*z)-9.93,z],yard);s.rotation.x=z/9;s.scale.z=.7});
 for(const[x,z,k]of[[-1.62,-.1,1],[1.6,.35,.8],[2.15,-.6,1.15]]){const t=new THREE.Group();t.position.set(x,Math.sqrt(81-x*x-z*z)-9.95,z);t.scale.setScalar(k);yard.add(t);
  mesh(new THREE.CylinderGeometry(.05,.07,.5,16),mat('#8a5a33'),[0,.22,0],t);
  const leaf=mat('#12733c',{roughness:.85});for(const[a,b,c,r]of[[0,.72,0,.34],[-.2,.58,.06,.23],[.21,.6,.04,.24]])mesh(new THREE.SphereGeometry(r,32,24),leaf,[a,b,c],t);
  for(const[a,b,c]of[[.02,.66,.34],[-.24,.66,.26],[.25,.72,.24],[.12,.9,.24],[-.12,.86,.27]])mesh(new THREE.SphereGeometry(.052,20,16),mat(ORANGE),[a,b,c],t,false)}}

// dust you can wipe off
const DW=1024,DH=1024;let dctx;
const dustTex=tex(DW,DH,(c,w,h)=>{dctx=c;c.fillStyle='rgba(150,140,124,.66)';c.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){const r=R(12,70),x=R(0,w),y=R(0,h),g=c.createRadialGradient(x,y,0,x,y,r),k=Math.random()<.5?'104,94,80':'196,188,172';g.addColorStop(0,`rgba(${k},${R(.1,.4)})`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<2600;i++){c.fillStyle=`rgba(84,74,62,${R(.15,.55)})`;c.beginPath();c.arc(R(0,w),R(0,h),R(.8,3),0,7);c.fill()}});
const dust=mesh(new THREE.SphereGeometry(1.006,96,64,0,Math.PI,0,Math.PI),new THREE.MeshStandardMaterial({map:dustTex,transparent:true,roughness:1,envMapIntensity:.3,depthWrite:false}),null,house,false);
const cells=new Set();let clean=false,fade=1;

// models for the sections further down: each one sits in its .slot box on the page
const models={};
const model=(name,w,h,build)=>{const g=new THREE.Group(),b=new THREE.Group();g.add(b);build(b);scene.add(g);g.visible=false;models[name]={g,b,w,h}};
const lathe=(pts,m,p,g)=>mesh(new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),64),m,p,g);
const ball=(r,m,p,g)=>mesh(new THREE.SphereGeometry(r,40,30),m,p,g);
const slab=(w,h,d,m,p,g,rz=0)=>{const s=new THREE.Shape(),r=Math.min(w,h)*.3;s.moveTo(-w/2+r,-h/2);s.absarc(w/2-r,-h/2+r,r,-Math.PI/2,0);s.absarc(w/2-r,h/2-r,r,0,Math.PI/2);s.absarc(-w/2+r,h/2-r,r,Math.PI/2,Math.PI);s.absarc(-w/2+r,-h/2+r,r,Math.PI,Math.PI*1.5);
 const e=mesh(new THREE.ExtrudeGeometry(s,{depth:d-.06,bevelEnabled:true,bevelSize:.02,bevelThickness:.03,bevelSegments:4}),m,p,g);e.geometry.translate(0,0,-d/2+.03);e.rotation.z=rz;return e};
model('bottle',2,3.1,g=>{const o=mat(ORANGE,{clearcoat:1,roughness:.3}),w=mat('#ffffff',{roughness:.4,clearcoat:.6}),l=mat('#17733f',{clearcoat:.8});
 lathe([[0,-1.4],[.56,-1.4],[.64,-1.32],[.64,-.2],[.6,.02],[.42,.3],[.25,.5],[.22,.66],[0,.66]],o,null,g);
 const lt=tex(2048,512,(c,W,Hh)=>{c.fillStyle='#fff';c.fillRect(0,0,W,Hh);c.fillStyle='#03381b';c.textAlign='center';c.font='900 130px Figtree,Arial,sans-serif';for(const x of[W*.25,W*.75]){c.fillText('No mess,',x,225);c.fillText('no stress',x,365)}});
 mesh(new THREE.CylinderGeometry(.652,.652,.72,64,1,true),mat('#fff',{map:lt,roughness:.5}),[0,-.78,0],g).rotation.y=-Math.PI/2;
 lathe([[0,.6],[.3,.6],[.3,.82],[.24,.88],[0,.88]],l,null,g);
 slab(.36,.4,.34,w,[0,1.02,0],g);slab(1.02,.32,.36,l,[-.14,1.3,0],g);slab(.2,.2,.22,w,[-.72,1.3,0],g);
 slab(.13,.6,.2,w,[-.4,.98,0],g,-.42)});
model('stars',10.6,2,g=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.46:.94;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}s.closePath();
 const e=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.07,bevelThickness:.14,bevelSegments:6});e.translate(0,0,-.08);
 for(let i=0;i<5;i++)mesh(e,mat('#ffffff',{roughness:.2,clearcoat:1}),[(i-2)*2.1,0,0],g,false)});
model('greg',2.5,2.5,g=>{const c=mat('#80602a',{roughness:.45,clearcoat:.5}),dk=mat('#584016',{roughness:.6}),w=mat('#fff',{roughness:.2,clearcoat:1}),k=mat('#15100a',{roughness:.15,clearcoat:1});
 lathe([[0,-1.2],[.86,-1.2],[.93,-1],[.86,-.5],[.8,0],[.7,.45],[.5,.8],[.24,.98],[0,1.02]],c,null,g);
 for(const[x,y,z,r]of[[.3,.88,0,.26],[-.3,.82,.05,.24],[0,1,.02,.28],[-.8,-.95,.2,.26],[.78,-1,.2,.3],[.3,-1.05,.72,.3],[-.35,-1.08,.7,.26]])ball(r,c,[x,y,z],g);
 for(const[x,y,z,r]of[[.55,-.25,.58,.13],[-.58,-.4,.56,.16],[.2,-.62,.84,.1],[-.42,.62,.4,.09],[.5,.5,.36,.08]]){const s=ball(r,dk,[x,y,z],g);s.scale.z=.45}
 for(const x of[-1,1]){ball(.23,w,[x*.27,.32,.62],g);ball(.11,k,[x*.25,.32,.79],g);const b=slab(.34,.08,.1,k,[x*.28,.65,.68],g,x*-.28);
  const a=mesh(new THREE.CapsuleGeometry(.11,.5,10,24),c,[x*.98,.12,.15],g);a.rotation.z=x*-.85;ball(.16,c,[x*1.2,.32,.18],g)}
 const m=mesh(new THREE.TorusGeometry(.2,.035,12,40,Math.PI),k,[0,.03,.86],g);m.rotation.z=Math.PI});
model('town',4.1,3.3,g=>{
 lathe([[0,-1.1],[.5,-1],[1.1,-.62],[1.75,-.24],[1.9,-.12]],mat('#8a5a33',{roughness:.9}),null,g);lathe([[1.88,-.14],[1.92,-.06],[1.86,0],[0,.02]],mat('#2f9a57',{roughness:.95,side:2}),null,g);
 const gable=new THREE.Shape();gable.moveTo(-.2,0);gable.lineTo(0,.17);gable.lineTo(.2,0);gable.closePath();const rg=new THREE.ExtrudeGeometry(gable,{depth:.34,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2});rg.translate(0,0,-.17);
 const bg=new THREE.BoxGeometry(.3,.24,.27),wg=new THREE.BoxGeometry(.07,.07,.02),dg=new THREE.BoxGeometry(.07,.14,.02),rm=mat(GREEN),wm=mat('#fff'),om=mat(ORANGE),am=mat('#ffa31a',{emissive:'#ff8a00',emissiveIntensity:.4}),tm=mat('#12733c',{roughness:.85}),tk=mat('#8a5a33');
 const put=(r,n,off,f)=>{for(let i=0;i<n;i++){const a=i/n*6.283+off,o=new THREE.Group();o.position.set(Math.sin(a)*r,.01,Math.cos(a)*r);o.rotation.y=a;g.add(o);f(o,i)}};
 const hut=(o,i)=>{mesh(bg,i%3?wm:om,[0,.12,0],o);mesh(rg,rm,[0,.24,0],o);mesh(dg,rm,[-.07,.07,.14],o);mesh(wg,i%3?am:wm,[.07,.13,.14],o)};
 put(1.5,13,0,hut);put(.98,8,.2,hut);
 const tree=(o,i)=>{o.scale.setScalar(.8+i%3*.15);mesh(new THREE.CylinderGeometry(.02,.03,.16,10),tk,[0,.08,0],o);ball(.12,tm,[0,.24,0],o);for(const[x,y,z]of[[.05,.26,.1],[-.07,.21,.09],[.02,.33,.07]])ball(.022,om,[x,y,z],o)};
 put(1.74,13,.24,tree);put(1.24,8,.6,tree);
 const big=house.clone();big.remove(big.children[big.children.indexOf(big.children.find(c=>c.material===dust.material))]);big.scale.setScalar(.5);big.position.y=.5;g.add(big)});
model('home',4,2.75,g=>{const c=house.clone();c.remove(c.children.find(o=>o.material===dust.material));c.position.y=-.2;g.add(c)});
buildRooms({THREE,mat,mesh,tex,R,model});
// the booking house: asleep and dusty at first, wakes up as the form gets filled in
model('alive',3.6,3.5,g=>{const h=house.clone();h.remove(h.children.find(o=>o.material===dust.material),h.children.find(o=>o.name==='front'));const body=new THREE.Group();body.position.y=-.1;g.add(body);h.position.set(0,0,0);body.add(h);
 const c=document.createElement('canvas');c.width=DW;c.height=DH;c.getContext('2d').drawImage(dustTex.image,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const dm=dust.material.clone();dm.map=t;mesh(dust.geometry,dm,null,body,false);
 const w=mat('#fff',{roughness:.25,clearcoat:1}),k=mat('#15100a',{roughness:.15,clearcoat:1}),lids=[],pupils=[];
 for(const x of[-1,1]){const e=new THREE.Group();e.position.set(x*.33,.24,.86);e.rotation.y=x*.36;e.rotation.x=-.16;body.add(e);mesh(new THREE.BoxGeometry(.5,.56,.14),mat('#fff'),[0,0,0],e);mesh(new THREE.BoxGeometry(.4,.46,.02),mat('#ffd98a',{emissive:'#ffa51f',emissiveIntensity:.5}),[0,0,.07],e,false);
  const p=mesh(new THREE.SphereGeometry(.12,28,20),k,[0,-.04,.085],e,false);p.scale.z=.4;ball(.035,w,[.04,.02,.14],e);pupils.push(p);const l=mesh(new THREE.BoxGeometry(.42,.48,.05),mat(GREEN),[0,0,.17],e);lids.push(l);mesh(new THREE.BoxGeometry(.56,.05,.12),mat(GREEN),[0,.3,.06],e)}
 const smile=mesh(new THREE.TorusGeometry(.17,.035,12,40,Math.PI),k,[0,-.17,.985],body);smile.rotation.z=Math.PI;const blush=mat('#ff9a7a',{transparent:true,opacity:0});for(const x of[-1,1]){const b=ball(.12,blush,[x*.56,-.2,.79],body);b.scale.z=.25;b.rotation.y=x*.6}
 const front2=house.children.find(o=>o.name==='front').children.slice(0,4).map(m=>{const n=m.clone();n.position.x+=.24;n.scale.multiplyScalar(.82);n.position.y=-.95+(m.position.y+.95)*.82;body.add(n);return n});
 const grass=mat('#a69a6a',{roughness:.95});lathe([[0,-1.5],[1.1,-1.42],[1.72,-1.15],[1.78,-1.04],[1.7,-.98],[0,-.95]],grass,null,g);
 const trees=[[-1.32,.35,.8],[1.35,.2,.9],[-1.05,-.85,.7],[1.1,.95,.5]].map(([x,z,q])=>{const t=new THREE.Group();t.position.set(x,-1,z);t.userData.q=q;g.add(t);mesh(new THREE.CylinderGeometry(.04,.06,.4,14),mat('#8a5a33'),[0,.2,0],t);for(const[a,b,c,r]of[[0,.62,0,.28],[-.16,.5,.05,.2],[.17,.52,.03,.2]])ball(r,mat('#12733c',{roughness:.85}),[a,b,c],t);for(const[a,b,c]of[[.02,.58,.28],[-.2,.56,.22],[.2,.62,.2],[.08,.76,.2]])ball(.045,mat(ORANGE),[a,b,c],t);return t});
 g.userData={body,dm,lids,pupils,smile,blush,grass,trees}});
// fireworks
const FN=620,sparks=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial({color:'#fff'}),FN);sparks.frustumCulled=false;sparks.visible=false;scene.add(sparks);
const fs=[...Array(FN)].map(()=>({p:V(0,0,0),v:V(0,0,0),life:0,max:1,r:.03}));let fi=0,shots=[],alive=0;const fc=new THREE.Color(),COL=['#ff7a14','#ffb02e','#ffffff','#7fe3a4','#ffd83a','#ff9a7a'];
const boom=(x,y)=>{const n=54,c=COL[R(0,6)|0],c2=COL[R(0,6)|0],k=R(1.3,2.3);for(let i=0;i<n;i++){const s=fs[fi=(fi+1)%FN],a=Math.acos(1-2*(i+.5)/n),b=i*2.39996;s.p.set(x,y,.8);s.v.set(Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)*.5).multiplyScalar(k*R(.85,1.1));s.life=s.max=R(1,1.7);s.r=R(.022,.045);sparks.setColorAt(fi,fc.set(i%3?c:c2))}sparks.instanceColor.needsUpdate=true};
if(window.BOOK){BOOK.poke=()=>{size();draw()};BOOK.party=()=>{if(still){draw();return}for(let i=0;i<22;i++)shots.push(time+i*.36+R(0,.2))}}
const slots=[...document.querySelectorAll('.slot')].map(el=>({el,...models[el.dataset.o],n:el.dataset.o,cut:.5,want:.5,user:false}));
const rooms=slots.filter(s=>s.n.startsWith('room'));
for(const s of rooms){const i=s.el.querySelector('input');i.oninput=()=>{s.user=true;s.want=i.value/100;if(still)draw()}}

// soap bubbles
const bubbleMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-max(dot(normalize(n),v),0.),2.2);vec3 t=.5+.5*cos(6.28*(f*.9+n.y*.35+vec3(0.,.33,.67)));float s=smoothstep(.965,.985,dot(normalize(n),normalize(vec3(-.5,.6,.65))));gl_FragColor=vec4(mix(vec3(1.),t,.35),f*.75+.07+s*.9);}'});
const N=70,bubbles=new THREE.InstancedMesh(new THREE.SphereGeometry(1,24,18),bubbleMat,N),dummy=new THREE.Object3D();bubbles.frustumCulled=false;scene.add(bubbles);
const bs=[...Array(N)].map(()=>({p:V(0,0,0),v:V(0,0,0),r:0,life:0}));let next=0,puff=0;
const blow=(p,r,spread)=>{const b=bs[next=(next+1)%N];b.p.copy(p);b.v.set(R(-spread,spread),R(.15,.5),R(-spread,spread)+.1);b.r=r;b.life=b.max=R(2.5,5)};

const finish=()=>{if(clean)return;clean=true;wipe.classList.add('done');wipe.firstElementChild.textContent='Spotless. Now imagine your kitchen.';
 if(!still){const c=house.getWorldPosition(V(0,0,0));for(let i=0;i<34;i++){const a=R(0,6.28);blow(V(c.x+Math.cos(a)*R(.6,1.2),c.y+R(-.6,.9),1),R(.03,.13),.7)}}draw()};
wipe.querySelector('button').onclick=finish;
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2(),look=new THREE.Vector2();let last=null;
addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);if(e.pointerType==='mouse')look.copy(ptr);
 if(clean||turn>.15)return;ray.setFromCamera(ptr,cam);const h=ray.intersectObject(dust)[0];if(!h){last=null;return}
 const x=h.uv.x*DW,y=(1-h.uv.y)*DH;dctx.globalCompositeOperation='destination-out';dctx.lineCap='round';
 for(const[w,a]of[[190,.35],[130,1]]){dctx.lineWidth=w;dctx.strokeStyle=`rgba(0,0,0,${a})`;dctx.beginPath();dctx.moveTo(...(last||[x-1,y]));dctx.lineTo(x,y);dctx.stroke()}
 last=[x,y];dustTex.needsUpdate=true;
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=Math.round(x/64)+i,b=Math.round(y/64)+j;if(a>2&&a<14&&b>4&&b<13)cells.add(a*99+b)}
 if(!still&&Math.random()<.35)blow(h.point.add(V(0,0,.1)),R(.025,.08),.3);
 if(cells.size>55)finish();if(still)draw()},{passive:true});

// layout and scroll
const picks=[...document.querySelectorAll('.pick a')],header=document.querySelector('header');let hold=-1,hh=72;
picks.forEach((a,i)=>{a.onpointerenter=a.onfocus=()=>{hold=i};a.onpointerleave=a.onblur=()=>{hold=-1}});
let W=1,H=1,wide=true,turn=0,active=0,spin=0,sway=0,seen=true;
const size=()=>{hh=header.offsetHeight;W=box.clientWidth;H=box.clientHeight;wide=W>900;renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(still)draw()};
const read=()=>{const r=stage.getBoundingClientRect(),top=hh-r.top;const t=smooth(top/H,.12,.85);
 active=hold>=0?hold:still?0:Math.floor(time/1.8)%5;picks.forEach((p,i)=>p.classList.toggle('on',i===active));
 seen=r.bottom>0;return t};
let time=0,lastY=scrollY;
const frame=dt=>{time+=dt;const k=still?1:1-Math.exp(-dt*7),t=read();turn=lerp(turn,t,k);
 const vh=2*7.5*Math.tan(Math.PI*16/180),vw=vh*W/H,on=smooth(turn,.75,1);
 const s0=wide?Math.min(1.12,vw*.155):Math.min(.82,vw*.33),s1=wide?Math.min(1.3,vw*.17):Math.min(.78,vw*.36);
 root.position.set(wide?vw*.235:0,lerp(wide?-.3:-vh*.2,wide?0:vh*.24,turn),0);root.scale.setScalar(lerp(s0,s1,turn));
 const u=vh/H,sb=stage.getBoundingClientRect().bottom-hh;root.visible=sb>0&&!window.BOOK?.open;if(sb<H)root.position.y+=(H-sb)*u;
 const dy=(scrollY-lastY)*u;lastY=scrollY;if(Math.abs(dy)<vh)for(const b of bs)b.p.y+=turn>.02&&sb>H?0:dy;
 for(const s of slots){const r=s.el.getBoundingClientRect(),cy=r.top+r.height/2-hh;s.g.visible=r.bottom>40&&r.top<innerHeight+40;if(!s.g.visible)continue;
  const q=(cy/H-.5)*2,z=Math.min(r.width/s.w,r.height/s.h)*u,i=still?0:1;s.g.position.set((r.left+r.width/2-W/2)*u,(H/2-cy)*u,0);s.g.scale.setScalar(z);const b=s.b;
  if(s.n.startsWith('room')){const d=b.userData,o=d.ollie,B=o.userData.body;if(!s.user&&!still)s.want=.5+.36*Math.sin(time*.55+1);s.cut=lerp(s.cut,s.want,still?1:Math.min(1,dt*10));
   s.el.style.setProperty('--s',s.cut*100+'%');const t=(s.cut-.5)*r.width/z*u*.98;b.rotation.set(.5,sway*.1,0);b.position.y=.1;const m=Math.max(-2,Math.min(2,t));
   o.position.set(m,-.62+Math.abs(Math.sin(time*5))*.05*i,2.2-Math.abs(m)*.98-.38);const go=(s.want-s.cut)*6;o.rotation.y=lerp(o.rotation.y,Math.max(-1.1,Math.min(1.1,go))-.25,.1);B.rotation.z=Math.sin(time*5)*.07*i;B.userData.R.rotation.z=Math.sin(time*9)*.35*i+.2;B.userData.L.rotation.z=Math.sin(time*2.4)*.12*i;
   for(const k of d.tw){const e=Math.max(0,Math.sin(time*2.2+k.userData.p));k.scale.setScalar(.2+e*1.1);k.rotation.z=time*.7;k.material.opacity=still?1:e}
   if(i&&Math.random()<dt*2.5)blow(b.localToWorld(V(m+R(.2,1.4),R(-.2,1.2),1)),R(.02,.07),.15)}
  else if(s.n==='alive'){const d=b.userData,g=window.BOOK?.progress||0;alive=lerp(alive,g,still?1:1-Math.exp(-dt*2.2));const a=alive,party=!!window.BOOK?.done;
   d.dm.opacity=Math.max(0,1-a*1.05);d.lids.forEach(l=>{const blink=i&&a>.9&&Math.sin(time*1.3)>.985?1:0,q=Math.max(.02,Math.min(1,1.02-a*1.15),blink);l.scale.y=q;l.position.y=.24*(1-q)});d.pupils.forEach(p=>{p.position.x=look.x*.07;p.position.y=-.04+look.y*.05});
   d.smile.scale.set(.55+a*.65,Math.max(.08,a*1.15),1);d.blush.opacity=a*.85;d.grass.color.set('#a69a6a').lerp(fc.set('#2f9a57'),a);d.trees.forEach((t,k)=>t.scale.setScalar(t.userData.q*Math.max(.001,Math.min(1,a*4.4-k*.8))));
   const hop=party?Math.abs(Math.sin(time*4)):0;d.body.position.y=-.1+hop*.22*i;const sq=1+(party?(hop-.5)*.09:Math.sin(time*1.6)*.012)*i;d.body.scale.set(1/sq,sq,1/sq);b.rotation.set(.12,sway*.35+Math.sin(time*.6)*.12*i,0);d.body.rotation.z=(party?Math.sin(time*4)*.05:(1-a)*-.06)*i}
  else if(s.n==='ollie'){const o=b.userData.ollie,B=o.userData.body;o.rotation.y=-.15+sway*.8+Math.sin(time*.7)*.15*i;B.rotation.z=Math.sin(time*2.2)*.06*i;B.userData.R.rotation.z=.75+Math.sin(time*7)*.3*i;b.position.y=Math.abs(Math.sin(time*2.2))*.07*i}
  else if(s.n==='bottle'){b.rotation.set(.08,-.25-q*1.5+sway*.4,-.1+Math.sin(time*1.4)*.05*i);b.position.y=Math.sin(time*1.2)*.06*i;
   if(i&&Math.random()<dt*7){const p=b.localToWorld(V(-.95,1.3,0));blow(p,R(.02,.09),.12);const e=bs[next];e.v.copy(b.localToWorld(V(-2.1,1.45,0)).sub(p)).multiplyScalar(R(.7,1.3))}}
  else if(s.n==='stars')b.children.forEach((m,k)=>{m.rotation.y=q*2.6+Math.sin(time*1.3+k*.7)*.35*i+sway*.3;m.position.y=Math.sin(time*2+k*.9)*.1*i});
  else if(s.n==='greg'){b.rotation.set(.04,sway*.7+Math.sin(time*.8)*.18*i,Math.sin(time*1.7)*.06*i);b.position.y=.1+Math.sin(time*1.7)*.07*i;const k=1+Math.sin(time*3.4)*.018*i;b.scale.set(1/k,k,1/k)}
  else if(s.n==='town'){b.rotation.set(.42,time*.16-q*1.1,0);b.position.y=-.05+Math.sin(time)*.05*i}
  else{b.rotation.y=-.2+q*.9+sway*.5+Math.sin(time*.7)*.12*i;b.position.y=Math.sin(time*1.1)*.05*i;if(i&&Math.random()<dt*3)blow(b.localToWorld(V(.66,1.4,.2)),R(.02,.07),.14)}}
 yard.position.y=-4.5*turn*turn-(turn>.98?9:0);yard.visible=turn<.98;
 sway=lerp(sway,look.x,k*.5);
 house.rotation.y=(wide?-.32:-.12)+sway*.16*(1-turn)+turn*(Math.PI+(wide?.5:.12))+(still?0:Math.sin(time*.6)*.05*turn);
 house.rotation.x=turn*(wide?-.06:.05);house.position.y=still?0:Math.sin(time*1.1)*.03*turn;
 roof.position.y=on*.12;
 let want=(wide?0:-Math.PI/2)-(active*72+36)*Math.PI/180;while(want-spin>Math.PI)want-=2*Math.PI;while(want-spin<-Math.PI)want+=2*Math.PI;spin=lerp(spin,want,k*.7);slices.rotation.z=spin;
 wedges.forEach((w,i)=>{const hit=(i/2|0)===active;w.pop=lerp(w.pop,hit?on:0,k*.8);const d=w.pop*.34+on*.012;w.position.set(Math.cos(w.a)*d,Math.sin(w.a)*d,-w.pop*.34);w.scale.setScalar(1+w.pop*.14);w.material.emissiveIntensity=.12+w.pop*.16});
 if(clean||turn>.3)fade=Math.max(0,still?0:fade-dt*1.6);dust.material.opacity=fade;dust.visible=fade>0;
 puff-=dt;if(!still&&puff<0&&root.visible){puff=.45;const p=V(.66,1.55,.2);house.localToWorld(p);blow(p,R(.03,.1),.14)}
 bs.forEach((b,i)=>{b.life-=dt;if(b.life>0){b.v.multiplyScalar(1-dt*.5);b.v.y+=dt*.12;b.p.addScaledVector(b.v,dt);b.p.x+=Math.sin(time*2+i)*dt*.06}
  const e=b.life>0?Math.min(1,(b.max-b.life)*5)*Math.min(1,b.life*6):0;dummy.position.copy(b.p);dummy.scale.setScalar(Math.max(1e-5,b.r*e));dummy.updateMatrix();bubbles.setMatrixAt(i,dummy.matrix)});bubbles.instanceMatrix.needsUpdate=true;
 if(shots.length||sparks.visible){while(shots.length&&shots[0]<time){shots.shift();boom(R(-.44,.44)*vw,R(-.05,.42)*vh)}let on=shots.length>0;fs.forEach((s,i)=>{s.life-=dt;if(s.life>0){on=true;s.v.multiplyScalar(1-dt*1.5);s.v.y-=dt*.7;s.p.addScaledVector(s.v,dt)}dummy.position.copy(s.p);dummy.scale.setScalar(s.life>0?s.r*Math.min(1,s.life/s.max*1.6):1e-5);dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix)});sparks.instanceMatrix.needsUpdate=true;sparks.visible=on}
 // before: everything. after: the same view again, only right of each divider
 const live=rooms.filter(s=>s.g.visible);for(const s of rooms){s.b.userData.bad.visible=true;s.b.userData.good.visible=false}
 renderer.setScissorTest(false);renderer.render(scene,cam);
 for(const s of live){const r=s.el.getBoundingClientRect(),x=r.left+r.width*s.cut;s.b.userData.bad.visible=false;s.b.userData.good.visible=true;
  renderer.setScissorTest(true);renderer.setScissor(x,H-(r.bottom-hh)-20,Math.max(0,r.right+30-x),r.height+40);renderer.render(scene,cam);s.b.userData.bad.visible=true;s.b.userData.good.visible=false}
 renderer.setScissorTest(false)};
const draw=()=>{if(still)frame(1)};
new ResizeObserver(size).observe(box);new ResizeObserver(size).observe(header);size();
if(still){addEventListener('scroll',draw,{passive:true});draw()}
else{let prev=0;const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.05,(n-prev)/1000);prev=n;frame(dt)};requestAnimationFrame(loop)}
}
}
