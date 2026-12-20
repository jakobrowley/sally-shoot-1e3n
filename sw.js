const CACHE="sally-v2";
const ASSETS=["./","index.html","shots.json","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","t/01.jpg","t/02.jpg","t/03.jpg","t/04.jpg","t/05.jpg","t/06.jpg","t/09.jpg","t/10.jpg","t/11.jpg","t/12.jpg","t/13.jpg","t/14.jpg","t/17.jpg","t/18.jpg","t/19.jpg","t/20.jpg","t/21.jpg","t/22.jpg","t/23.jpg","t/24.jpg","t/28.jpg","t/29.jpg","t/30.jpg","t/31.jpg","t/32.jpg","t/33.jpg","t/34.jpg","t/35.jpg","t/36.jpg","t/37.jpg","t/38.jpg","t/39.jpg","t/b1.jpg","t/b2.jpg","t/c1.jpg","t/c2.jpg","t/c3.jpg","t/c4.jpg","t/k1.jpg","t/mirror.jpg","t/split.jpg","f/02.jpg","f/01.jpg","f/03.jpg","f/04.jpg","f/05.jpg","f/06.jpg","f/split.jpg","f/09.jpg","f/10.jpg","f/11.jpg","f/b1.jpg","f/12.jpg","f/13.jpg","f/14.jpg","f/b2.jpg","f/mirror.jpg","f/17.jpg","f/18.jpg","f/k1.jpg","f/19.jpg","f/20.jpg","f/21.jpg","f/23.jpg","f/22.jpg","f/24.jpg","f/c1.jpg","f/c2.jpg","f/c3.jpg","f/c4.jpg","f/28.jpg","f/29.jpg","f/30.jpg","f/31.jpg","f/32.jpg","f/33.jpg","f/34.jpg","f/35.jpg","f/36.jpg","f/37.jpg","f/38.jpg","f/39.jpg","d/01.svg","d/02.svg","d/03.svg","d/04.svg","d/05.svg","d/06.svg","d/07.svg","d/08.svg","d/09.svg","d/10.svg","d/11.svg","d/12.svg","d/13.svg","d/14.svg","d/15.svg","d/16.svg","d/17.svg","d/18.svg","d/19.svg","d/20.svg","d/21.svg","d/22.svg","d/23.svg","d/24.svg","d/25.svg","d/26.svg","d/27.svg","d/28.svg","d/29.svg","d/30.svg","d/31.svg","d/32.svg","d/33.svg","d/34.svg","d/35.svg","d/36.svg","d/37.svg","d/38.svg","d/39.svg","d/40.svg","d/41.svg","video.mp4"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(a=>c.add(new Request(a,{cache:"reload"}))))).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
async function rangeResponse(req,full){
  const blob=await full.blob(),size=blob.size;
  const m=/bytes=(\d*)-(\d*)/.exec(req.headers.get("range")||"");
  if(!m)return full;
  let start=m[1]===""?size-parseInt(m[2],10):parseInt(m[1],10);
  let end=m[1]===""||m[2]===""?size-1:parseInt(m[2],10);
  if(isNaN(start)||start<0)start=0;
  if(end>=size)end=size-1;
  if(start>end||start>=size)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
  return new Response(blob.slice(start,end+1),{status:206,statusText:"Partial Content",headers:{
    "Content-Type":full.headers.get("Content-Type")||"video/mp4","Content-Length":String(end-start+1),
    "Content-Range":"bytes "+start+"-"+end+"/"+size,"Accept-Ranges":"bytes"}});
}
self.addEventListener("fetch",e=>{
  const req=e.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin!==location.origin){
    // Google Fonts: network first, cache copy for offline
    if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
      e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r}).catch(()=>caches.match(req)));
    }
    return;
  }
  e.respondWith((async()=>{
    const hit=await caches.match(req,{ignoreSearch:true})||(req.mode==="navigate"?await caches.match("index.html"):undefined);
    if(hit){
      if(req.headers.has("range")&&url.pathname.endsWith(".mp4"))return rangeResponse(req,hit);
      return hit;
    }
    return fetch(req);
  })());
});
