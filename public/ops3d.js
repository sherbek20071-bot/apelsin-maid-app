// 3D for the admin and the cleaner app. One canvas that moves to whichever box needs it.
{
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let S=null,cur=null;
const make=()=>{let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){return null}
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=THREE.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.domElement.setAttribute('aria-hidden','true');
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,60),flat=new THREE.OrthographicCamera(-1,1,1,-1,.1,60);
 {const s=new THREE.Scene();s.background=new THREE.Color('#9fd3b6');const lamp=(x,y,z,w,h,c)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};lamp(-4,5,4,4,3,'#fff');lamp(5,2,3,1.4,5,'#fff6e0');lamp(0,-5,0,9,9,'#1d5a35');scene.environment=new THREE.PMREMGenerator(r).fromScene(s,.04).texture}
 scene.add(new THREE.HemisphereLight('#fff','#5fae7e',.9));const sun=new THREE.DirectionalLight('#fff3dc',2.4);sun.position.set(-4,6,5);sun.castShadow=true;sun.shadow.mapSize.setScalar(1024);sun.shadow.radius=6;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5});scene.add(sun);const f=new THREE.DirectionalLight('#fff',.85);f.position.set(5,3,6);scene.add(f);
 const mat=(c,o={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:.5,envMapIntensity:.5,...o}),mesh=(g,m,p,parent,shadow=true)=>{const o=new THREE.Mesh(g,m);if(p)o.position.set(...p);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o};
 const tex=(w,h,draw,color=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(color)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t},R=(a,b)=>a+Math.random()*(b-a);
 const reg={},kit=buildRooms({THREE,mat,mesh,tex,R,model:(n,w,h,b)=>reg[n]=b});
 const N=520,sp=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),new THREE.MeshBasicMaterial({color:'#fff'}),N);sp.frustumCulled=false;scene.add(sp);
 const fs=[...Array(N)].map(()=>({p:new THREE.Vector3(),v:new THREE.Vector3(),l:0,m:1,r:.03}));
 return{r,scene,cam,flat,mat,mesh,tex,R,reg,kit,sp,fs,fi:0,rooms:{},root:null}};
const boom=(x,y)=>{const COL=['#ff7a14','#ffb02e','#ffffff','#7fe3a4','#ffd83a'],c=new THREE.Color(),k=S.R(1.3,2.4),a1=COL[S.R(0,5)|0],a2=COL[S.R(0,5)|0];for(let i=0;i<52;i++){const s=S.fs[S.fi=(S.fi+1)%S.fs.length],a=Math.acos(1-2*(i+.5)/52),b=i*2.39996;s.p.set(x,y,-1);s.v.set(Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)*.5).multiplyScalar(k*S.R(.85,1.1));s.l=s.m=S.R(1,1.7);s.r=S.R(.022,.05);S.sp.setColorAt(S.fi,c.set(i%3?a1:a2))}S.sp.instanceColor.needsUpdate=true};
const KINDS={
 ollie(o){const g=S.kit.ollie(),root=new THREE.Group();root.add(g);S.cam.position.set(0,.75,6.4);S.cam.lookAt(0,.78,0);let next=0;const B=g.userData.body;
  return{root,fit:[2.5,2.5],tick(t,dt){const m=o.mood||'hi',i=still?0:1;
   if(m==='hi'){g.rotation.y=-.12+Math.sin(t*.8)*.2*i;B.rotation.z=Math.sin(t*2.2)*.06*i;B.userData.R.rotation.z=.75+Math.sin(t*7)*.32*i;g.position.y=Math.abs(Math.sin(t*2.2))*.06*i}
   else{const h=Math.abs(Math.sin(t*4.4))*i;g.position.y=h*.32;g.scale.set(1+(.5-h)*.08*i,1-(.5-h)*.08*i,1);B.userData.R.rotation.z=.9+Math.sin(t*12)*.2*i;B.userData.L.rotation.z=-.5-Math.sin(t*12)*.2*i;g.rotation.y=m==='party'?Math.sin(t*2.2)*.7*i:Math.sin(t*2)*.2*i;
    if(i&&t>next){next=t+(m==='party'?.33:.8);boom(S.R(-.5,.5)*S.vw,S.R(0,.42)*S.vh+.75)}}}}},
 room(o){const k='room'+o.i;let b=S.rooms[k];if(!b){b=S.rooms[k]=new THREE.Group();S.reg[k](b)}const d=b.userData,root=new THREE.Group();root.add(b);S.cam.position.set(0,.35,9.4);S.cam.lookAt(0,.1,0);let s=o.p;b.rotation.x=.5;b.position.y=.1;
  return{root,fit:[4.9,4.35],tick(t,dt){s+=((o.p||0)-s)*Math.min(1,dt*3);const i=still?0:1;b.rotation.y=Math.sin(t*.4)*.08*i;const x=(1-s-.5)*4.7,m=Math.max(-2,Math.min(2,x));d.ollie.position.set(m,-.62+Math.abs(Math.sin(t*5))*.05*i,1.82-Math.abs(m)*.98);d.ollie.rotation.y=-.25;d.ollie.userData.body.rotation.z=Math.sin(t*5)*.07*i;d.ollie.userData.body.userData.R.rotation.z=.2+Math.sin(t*9)*.35*i;for(const w of d.tw){const e=Math.max(0,Math.sin(t*2.2+w.userData.p));w.scale.setScalar(.2+e*1.1);w.material.opacity=still?1:e}this.cut=x},
   render(){const w=S.W,h=S.H,px=w/2+this.cut/S.vw*w;d.good.visible=false;d.bad.visible=true;S.r.setScissorTest(false);S.r.render(S.scene,S.cam);if(px<w){d.good.visible=true;d.bad.visible=false;S.r.setScissorTest(true);S.r.setScissor(Math.max(0,px),0,w-Math.max(0,px),h);S.r.render(S.scene,S.cam);S.r.setScissorTest(false)}}}},
 // month by month money: height is exact, everything starts from the same floor
 bars(o){const root=new THREE.Group(),n=o.data.length,gap=1.25,max=Math.max(1,...o.data.map(d=>d.value+(d.extra||0))),H=3,W=n*gap,side=S.mat('#ff6b00',{clearcoat:.6,roughness:.35}),soft=S.mat('#ffd2a1',{clearcoat:.4}),top=S.mat('#fff',{map:S.kit.slice,clearcoat:.6,roughness:.3}),bars=[];
  const floor=S.mesh(new THREE.BoxGeometry(W+.5,.16,1.7),S.mat('#cdeedb'),[0,-.08,0],root);floor.castShadow=false;
  o.data.forEach((d,i)=>{const x=(i-(n-1)/2)*gap,mk=(v,m,at)=>{if(!v)return null;const h=v/max*H,g=new THREE.CylinderGeometry(.42,.42,1,48);g.translate(0,.5,0);const c=S.mesh(g,[m,top,m],[x,at,0],root);c.userData={h,at,i};bars.push(c);return h};const a=mk(d.value,side,0)||0;mk(d.extra,soft,a)});
  const lab=document.createElement('div');lab.className='barlab';lab.setAttribute('aria-hidden','true');o.data.forEach((d,i)=>{const v=document.createElement('b'),m=document.createElement('span');v.textContent=d.top;m.textContent=d.label;lab.append(v,m)});o.el.append(lab);
  const pt=new THREE.Vector3();const born=performance.now();let grow=0;
  return{root,flat:true,fit:[W+.6,H+1.5],tick(t,dt){grow=still?1:Math.min(1,(performance.now()-born)/1100);bars.forEach(b=>{const e=1-Math.pow(1-Math.max(0,Math.min(1,grow*1.5-b.userData.i*.08)),3);b.scale.y=Math.max(.001,b.userData.h*e);b.position.y=b.userData.at*e});
    o.data.forEach((d,i)=>{const x=(i-(n-1)/2)*gap,put=(e,y,dy)=>{pt.set(x,y,0).project(S.flat);e.style.left=(pt.x*.5+.5)*S.W+'px';e.style.top=(.5-pt.y*.5)*S.H+dy+'px'};put(lab.children[i*2],(d.value+(d.extra||0))/max*H,-34);put(lab.children[i*2+1],-.16,20)})},end(){lab.remove()}}}};
let last=0,run=0;
const size=()=>{if(!cur)return;S.W=cur.el.clientWidth||1;S.H=cur.el.clientHeight||1;S.r.setSize(S.W,S.H);const a=S.W/S.H,[fw,fh]=cur.k.fit;
 if(cur.k.flat){const h=Math.max(fh,fw/a);S.vh=h;S.vw=h*a;Object.assign(S.flat,{left:-S.vw/2,right:S.vw/2,top:h/2,bottom:-h/2});S.flat.position.set(0,1.55+3,9);S.flat.lookAt(0,1.55,0);S.flat.updateProjectionMatrix()}
 else{S.cam.aspect=a;const d=S.cam.position.z,need=Math.max(fh,fw/a);S.cam.fov=2*Math.atan(need/2/d)*180/Math.PI;S.vh=need;S.vw=need*a;S.cam.updateProjectionMatrix()}};
const frame=t=>{if(!cur||!cur.el.isConnected){run=0;return}run=requestAnimationFrame(frame);if(document.hidden)return;const dt=Math.min(.05,(t-last)/1000);last=t;const T=t/1000,m=frame.m||(frame.m=new THREE.Object3D());cur.k.tick(T,dt);
 S.fs.forEach((s,i)=>{s.l-=dt;if(s.l>0){s.v.multiplyScalar(1-dt*1.5);s.v.y-=dt*.7;s.p.addScaledVector(s.v,dt)}m.position.copy(s.p);m.scale.setScalar(s.l>0?s.r*Math.min(1,s.l/s.m*1.6):1e-5);m.updateMatrix();S.sp.setMatrixAt(i,m.matrix)});S.sp.instanceMatrix.needsUpdate=true;
 cur.k.render?cur.k.render():S.r.render(S.scene,cur.k.flat?S.flat:S.cam)};
const ro=new ResizeObserver(()=>size());
window.D3={mount(el,kind,o={}){S=S||make();if(!S){S=null;el.classList.add('no3d');return{set(){}}}
 if(cur){cur.k.end?.();ro.disconnect();S.scene.remove(cur.k.root)}S.fs.forEach(f=>f.l=0);o.el=el;const k=KINDS[kind](o);S.scene.add(k.root);cur={el,k};el.prepend(S.r.domElement);ro.observe(el);size();if(!run){last=performance.now();run=requestAnimationFrame(frame)}return{set(x){Object.assign(o,x)}}}};
}
