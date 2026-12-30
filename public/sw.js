/* Zekacademy service worker: uygulamayı kurulabilir yapar, sayfaları ağdan alır (her zaman güncel), ağ yoksa son kopyayı gösterir. */
const CACHE = "zk-v14";
const SHELL = ["/", "/index.html", "/app.js", "/zek.js", "/birlestir.js", "/sayac-isle.js", "/krono.js", "/firebase-config.js", "/yazi/jakarta-latin.woff2", "/yazi/jakarta-ext.woff2", "/manifest.webmanifest", "/icons/icon-192-v2.png", "/zekai.webp", "/zekai-cozuyor.webp", "/zekai-dusunuyor.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const sakla = (req, r) => { if (r.ok && r.status === 200) { const k = r.clone(); return caches.open(CACHE).then(c => c.put(req, k)).catch(() => {}); } };
const KALICI = /^\/(icons|yazi|hikaye)\/|\.(webp|jpg|png|svg|woff2)$/; /* görseller ve yazı tipi: önce telefondaki kopya, arkada tazele */
const BEKLE_MS = 8000; /* zayıf internette uygulama dosyası bu sürede gelmezse son kopyayla aç; yenisi gelince sayfaya haber ver */
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || e.request.headers.has("range")) return;
  if (KALICI.test(u.pathname)) {
    e.respondWith(caches.match(e.request).then(m => { const ag = fetch(e.request).then(r => { sakla(e.request, r); return r; }); if (m) { ag.catch(() => {}); return m; } return ag; }));
    return;
  }
  const kabuk = e.request.mode === "navigate" || SHELL.includes(u.pathname);
  const yedek = () => caches.match(e.request, { ignoreSearch: e.request.mode === "navigate" }).then(m => m || (e.request.mode === "navigate" ? caches.match("/index.html") : undefined));
  let gec = null; /* gösterilen son kopyanın kimliği (etag) */
  const ag = fetch(e.request, { cache: "no-cache" }).then(r => { const y = sakla(e.request, r); if (gec !== null && gec !== (r.headers.get("etag") || "")) return Promise.resolve(y).then(() => self.clients.matchAll({ type: "window" })).then(L => L.forEach(c => c.postMessage({ zk: "yeni-surum" }))).then(() => r); return r; }); /* tarayıcı önbelleğini atla, hep son sürüm */
  e.waitUntil(ag.then(() => {}, () => {}));
  const agYaDaYedek = ag.catch(() => yedek().then(m => m || Response.error()));
  if (!kabuk) { e.respondWith(agYaDaYedek); return; }
  e.respondWith(new Promise(ok => { const z = setTimeout(() => yedek().then(m => { if (m) { gec = m.headers.get("etag") || ""; ok(m); } }), BEKLE_MS); agYaDaYedek.then(r => { clearTimeout(z); ok(r); }); }));
});

/* Telefon bildirimleri (Firebase Cloud Messaging, veri mesajı) */
self.addEventListener("push", e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (_) { p = { data: { body: e.data && e.data.text() } }; }
  const d = p.data || p.notification || p;
  const title = d.title || "Zekacademy";
  const goster = self.registration.showNotification(title, {
    body: d.body || "", icon: /^\/[a-z0-9/_.-]+\.(png|jpe?g|webp)$/i.test(d.icon || "") ? d.icon : "/icons/icon-192-v2.png", badge: "/icons/badge-96.png",
    data: { link: d.link || "/" }, tag: d.tag || undefined
  });
  /* Koç bildirimleri: telefona ulaştığını sunucuya bildir (teşhis için) */
  const haber = d.mid ? fetch("/api/alindi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mid: d.mid, ua: navigator.userAgent, izin: (self.Notification && Notification.permission) || "" }) }).catch(() => {}) : Promise.resolve();
  e.waitUntil(Promise.all([goster, haber]));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    for (const c of list) { if ("focus" in c) { c.navigate(link).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(link);
  }));
});
