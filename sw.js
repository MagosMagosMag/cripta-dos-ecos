/* Cache offline do Cripta dos Ecos. Mude VERSION a cada nova versão do jogo para forçar a atualização. */
var VERSION = "cripta-v1";
var CORE = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/apple-touch-icon.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(CORE); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== VERSION; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
/* Páginas: rede primeiro (pega versão nova), cache se estiver offline.
   Biblioteca 3D e fontes (outros domínios): cache primeiro; guarda na primeira vez que carregam com internet. */
self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url), same = url.origin === self.location.origin;
  if (same){
    e.respondWith(fetch(req).then(function(r){
      var copy = r.clone(); caches.open(VERSION).then(function(c){ c.put(req, copy); }); return r;
    }).catch(function(){ return caches.match(req).then(function(m){ return m || caches.match("./index.html"); }); }));
  } else {
    e.respondWith(caches.match(req).then(function(m){
      if (m) return m;
      return fetch(req).then(function(r){
        var copy = r.clone(); caches.open(VERSION).then(function(c){ c.put(req, copy); }); return r;
      });
    }));
  }
});
