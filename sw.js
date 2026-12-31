// 合言葉の画面と暗号化した中身を hoshi-shell-版 に、開いたあとのゲームを hoshi-app-版 に入れる。
// 同じ住所（github.io）に別のゲームもあるので、hoshi- で始まるものだけを扱う。
const V='9d1ee3e3f9',S='hoshi-shell-'+V,A='hoshi-app-'+V; /* ゲーム本体は、更新のときだけここで先に読む。はじめての人は入口の画面が読む（2回読まないため） */
const F=['index.html','manifest.webmanifest','gate.jpg','icons/180.png','icons/192.png','icons/512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const again=(await caches.keys()).some(k=>k.startsWith('hoshi-app-')),c=await caches.open(S);await c.addAll([...F,...again?['game.bin']:[]].map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const old=(await caches.keys()).filter(k=>k.startsWith('hoshi-shell-')&&k!==S);await Promise.all(old.map(k=>caches.delete(k)));await self.clients.claim();if(old.length)for(const c of await self.clients.matchAll())c.postMessage('hoshi-new')})()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const s=await caches.open(S),a=await caches.open(A),o={ignoreSearch:true};
  if(e.request.mode==='navigate')return await a.match(new URL('play.html',self.registration.scope).href)||await s.match('index.html')||fetch(e.request);
  let r=await s.match(e.request,o)||await a.match(e.request,o);
  /* 更新の直後、まだ前の版で遊んでいる画面には、前の版のファイルを渡す */
  if(!r)for(const k of await caches.keys())if(/^hoshi-(app|music)-/.test(k)&&(r=await(await caches.open(k)).match(e.request,o)))break;return r||fetch(e.request)})())});
