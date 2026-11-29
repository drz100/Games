const C='lamplight-9d65e979';const F=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-512.png',"img/shed_dusk.jpg","img/shed_under.jpg","img/harbor_dusk.jpg","img/harbor_under_g.jpg","img/harbor_under_clear.jpg","img/bakery_dusk.jpg","img/bakery_under.jpg","img/square_dusk.jpg","img/square_dusk_unlit.jpg","img/square_under.jpg","img/cliff_dusk.jpg","img/cliff_under.jpg","img/cliff_under_lit.jpg","img/lhbase_dusk.jpg","img/lhbase_under.jpg","img/lhbase_open.jpg","img/pier_asleep.jpg","img/pier_awake.jpg","img/beach_high.jpg","img/beach_low.jpg","img/cave.jpg","img/grotto_lens.jpg","img/grotto_helmet.jpg","img/chandlery.jpg","img/library_asleep.jpg","img/library_awake.jpg","img/arcade_asleep.jpg","img/arcade_awake.jpg","img/clock.jpg","img/stairs.jpg","img/lamp_dark.jpg","img/lamp_fog.jpg","img/ending.jpg","img/claw.jpg","img/claw_gear.jpg","img/title.jpg","img/shot_lighthouse_dusk.jpg","img/shot_lighthouse_under.jpg","img/shot_clocktower.jpg","img/shot_arcade_window.jpg","img/shot_library_front.jpg","img/shot_fogwall.jpg","img/shot_odessa_window.jpg","img/shot_gloamer.jpg","img/shot_bell.jpg","img/shot_cave_flooded.jpg","img/shot_helmet.jpg","img/shot_fogface.jpg","img/shot_fountain_dusk.jpg","img/shot_fountain_column.jpg","img/shot_tidepools.jpg","img/shot_books.jpg","items/book.jpg","items/bun.jpg","items/can.jpg","items/clapper.jpg","items/gear.jpg","items/helmet.jpg","items/jar.jpg","items/jarglow.jpg","items/key.jpg","items/lard.jpg","items/lens.jpg","items/matches.jpg","items/pole.jpg","items/token.jpg","items/wakelight.jpg","music/dusk.mp3","music/ending.mp3","music/under.mp3","fonts/alegreya-latin-400-italic.woff2","fonts/alegreya-latin-400-normal.woff2","fonts/alegreya-latin-700-normal.woff2","fonts/alegreya-sc-latin-500-normal.woff2","fonts/alegreya-sc-latin-700-normal.woff2","fonts/cinzel-decorative-latin-900-normal.woff2","sfx/door_bell_close.mp3","sfx/door_bell_open.mp3","sfx/door_close.mp3","sfx/door_open.mp3"];

self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
async function ranged(req,res){
  const range=req.headers.get('range'); if(!range||!res) return res;
  const buf=await res.arrayBuffer(); const m=/bytes=(\d*)-(\d*)/.exec(range); if(!m) return res;
  const start=m[1]?parseInt(m[1]):0, end=m[2]?parseInt(m[2]):buf.byteLength-1;
  return new Response(buf.slice(start,end+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${start}-${end}/${buf.byteLength}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url); if(url.origin!==location.origin) return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    let res=await cache.match(e.request,{ignoreSearch:true,ignoreVary:true});
    if(res) return e.request.headers.get('range') ? ranged(e.request,res) : res;
    try{ const net=await fetch(e.request); if(net.ok && !e.request.headers.get('range')) cache.put(e.request,net.clone()); return net; }
    catch(err){ return (await cache.match('index.html')) || Response.error(); }
  })());
});
