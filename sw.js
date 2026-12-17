/* Versatile Control — service worker v17.
   Notificação local de pedido novo e abertura rápida do PWA.
   Push de servidor (app fechado) ainda não existe: exige VAPID + servidor. */
const CACHE = "versatile-control-v17";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window", includeUncontrolled:true}).then(cs => {
    for (const c of cs) { if ("focus" in c) return c.focus(); }
    return clients.openWindow("./?v=17");
  }));
});
self.addEventListener("push", e => {
  let titulo = "Novo pedido — Versatile Control", corpo = "Abra o painel para conferir.";
  try { const d = e.data && e.data.json(); if (d) { titulo = d.titulo || titulo; corpo = d.corpo || corpo; } } catch (_) {}
  e.waitUntil(self.registration.showNotification(titulo, {body: corpo, icon: "logo-vs-simbolo.png", badge: "logo-vs-simbolo.png"}));
});
