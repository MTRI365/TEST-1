// Legt die App auf dem iPhone ab, damit sie auch ohne Internet startet.
// Sie kommt sofort aus dem Speicher; neue Versionen werden im Hintergrund
// geholt und gelten ab dem nächsten Start.
const SPEICHER = "vokabeln-3";
const DATEIEN = ["./", "index.html", "style.css", "darstellung.js", "app.js", "abgleich.js", "logik.js", "pakete.js",
  "manifest.webmanifest", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(SPEICHER).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((namen) => Promise.all(namen
      .filter((n) => n.startsWith("vokabeln-") && n !== SPEICHER)
      .map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Übersetzungen und Erklärungen gehen immer direkt ins Netz.
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const speicher = await caches.open(SPEICHER);
    const alt = await speicher.match(e.request, { ignoreSearch: true });
    const neu = fetch(e.request, { cache: "no-cache" }).then((antwort) => {
      if (antwort.ok) speicher.put(e.request, antwort.clone());
      return antwort;
    });
    if (!alt) return neu;
    e.waitUntil(neu.catch(() => {}));
    return alt;
  })());
});
