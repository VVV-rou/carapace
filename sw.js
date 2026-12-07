/* Carapace — service worker
   Code et programme : réseau d'abord (les mises à jour arrivent), cache en secours hors ligne.
   Polices : cache d'abord.
   VERSION est remplacée par l'identifiant du commit au déploiement. */
const VERSION = "__VERSION__";
const APP = "carapace-app-" + VERSION;
const FONTS = "carapace-polices";

const SHELL = [
  "./",
  "index.html",
  "programme.json",
  "manifest.webmanifest",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/apple-touch-icon.png"
];

const abs = p => new URL(p, self.registration.scope).href;

self.addEventListener("install", ev => {
  ev.waitUntil((async () => {
    const c = await caches.open(APP);
    await Promise.all(SHELL.map(p => c.add(abs(p)).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", ev => {
  ev.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith("carapace-app-") && k !== APP).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(req, timeoutMs = 3500){
  const cache = await caches.open(APP);
  const fresh = req.mode === "navigate"
    ? fetch(req.url, { cache:"no-cache", credentials:"same-origin" })
    : fetch(new Request(req, { cache:"no-cache" }));
  try {
    const res = await Promise.race([
      fresh,
      new Promise((_, rej) => setTimeout(() => rej(new Error("délai")), timeoutMs))
    ]);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch(e){
    const hit = await cache.match(req, { ignoreSearch:true });
    if (hit) return hit;
    if (req.mode === "navigate"){
      const shell = await cache.match(abs("index.html"));
      if (shell) return shell;
    }
    throw e;
  }
}

async function cacheFirst(req){
  const cache = await caches.open(FONTS);
  const hit = await cache.match(req, { ignoreSearch:true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
  return res;
}

self.addEventListener("fetch", ev => {
  const req = ev.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) return ev.respondWith(networkFirst(req));
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com"){
    return ev.respondWith(cacheFirst(req));
  }
});
