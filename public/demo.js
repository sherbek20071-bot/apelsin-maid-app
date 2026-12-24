// Preview only: the real rules (core.js) running in the browser with made-up data. Nothing leaves the page.
{
const data={},db={get:async(c,i)=>data[c]?.[i]?{...structuredClone(data[c][i]),id:i}:null,list:async(c,{from,to}={})=>Object.entries(data[c]||{}).filter(([,d])=>(!from||d.date>=from)&&(!to||(d.date&&d.date<=to))).map(([id,d])=>({...structuredClone(d),id})),put:async(c,i,d)=>{const{id,...x}=structuredClone(d);(data[c]||={})[i]=x},del:async(c,i)=>{delete data[c]?.[i]}};
const s=Core.seed();for(const c in s)Object.assign(data[c]||={},s[c]);window.DEMO_DATA=data;window.DEMO_USER=null;let n=0;
const ctx=()=>({user:DEMO_USER,ip:'x',visitor:null,setupCode:'x',id:()=>'n'+Date.now().toString(36)+(n++),code:()=>'000000',hash:async()=>'set',verify:async()=>false});
window.DEMO=async(r,b)=>{const o=await Core.run(r,JSON.parse(JSON.stringify(b||{})),db,ctx());return structuredClone(o)};
}
