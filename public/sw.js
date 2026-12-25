// Shows alerts for the admin, even when it is closed.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch{}e.waitUntil(self.registration.showNotification(m.title||'Apelsin Maid',{body:m.body||'Something new is waiting for you.',icon:'/icon.png',tag:m.tag||undefined,renotify:!!m.tag,data:{view:m.view||'home'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const view=e.notification.data?.view||'home';e.waitUntil((async()=>{const l=await self.clients.matchAll({type:'window',includeUncontrolled:true}),w=l.find(c=>new URL(c.url).pathname==='/admin');if(w)try{await w.focus();w.postMessage({view});return}catch{}await self.clients.openWindow('/admin#'+view)})())});
