// Talks to the server. In the preview (no server) window.DEMO answers instead.
window.API=async(route,body={},area='team')=>{if(window.DEMO)return DEMO(route,body,area);
 let r;try{r=await fetch('/api/'+route+'?as='+area,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(body)})}catch(e){return{error:'No connection. Check your internet and try again.',code:0}}
 const j=await r.json().catch(()=>({error:'Something went wrong. Please try again.'}));if(j.error)j.code=r.status;return j};
