var V="diwan-v1";
var FILES=["./","index.html","data.js","manifest.webmanifest","icon-192.png","icon-512.png","AbHi_sY.m4a","batana_mat.m4a","ik_muddat.m4a","KbHi_kHuShI_Sy.m4a","ungliyan.m4a"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(V).then(function(c){return Promise.all(FILES.map(function(f){return c.add(f).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
function range(req){
  return caches.open(V).then(function(c){
    return c.match(req.url).then(function(r){
      if(r)return r;
      return fetch(req.url).then(function(n){if(n.ok)c.put(req.url,n.clone());return n});
    });
  }).then(function(r){
    return r.arrayBuffer().then(function(buf){
      var m=/bytes=(\d*)-(\d*)/.exec(req.headers.get("range"))||[];
      var s=m[1]?+m[1]:0,e=m[2]?+m[2]:buf.byteLength-1;
      return new Response(buf.slice(s,e+1),{status:206,headers:{"Content-Type":r.headers.get("Content-Type")||"audio/mp4","Content-Range":"bytes "+s+"-"+e+"/"+buf.byteLength,"Content-Length":String(e-s+1)}});
    });
  });
}
self.addEventListener("fetch",function(e){
  var req=e.request;
  if(req.method!=="GET")return;
  var u=new URL(req.url);
  if(u.origin===location.origin){
    if(req.headers.has("range")){e.respondWith(range(req));return}
    if(/\.m4a$/.test(u.pathname)){
      e.respondWith(caches.match(req).then(function(r){return r||fetch(req).then(function(n){var cp=n.clone();caches.open(V).then(function(c){c.put(req,cp)});return n})}));
      return;
    }
    e.respondWith(fetch(req).then(function(n){var cp=n.clone();caches.open(V).then(function(c){c.put(req,cp)});return n}).catch(function(){return caches.match(req).then(function(r){return r||caches.match("index.html")})}));
  }else{
    e.respondWith(caches.match(req).then(function(r){var f=fetch(req).then(function(n){var cp=n.clone();caches.open(V).then(function(c){c.put(req,cp)});return n}).catch(function(){return r});return r||f}));
  }
});
