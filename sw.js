"use strict";
// Bump RELEASE and update REQUIRED when publishing any new application version.
// Keep a single coherent offline version; do not activate an update while old tabs are open.
const RELEASE = "1.16.1-web-rc1";
const SCOPE = self.registration.scope;
const PREFIX = "lwpt-shell:" + SCOPE + ":";
const CACHE = PREFIX + RELEASE;
const absolute = path => new URL(path, SCOPE).href;
const REQUIRED = [
  "index.html", "section-guides.js?v=1.16.1-web-rc1",
  "i18n.js?v=1.16.1-web-rc1", "portraits.js?v=1.7.9", "wall-scan.js?v=1.8.17",
  "strategy.js?v=1.15.12", "inventory.js?v=1.15.11-chest-ocr",
  "drone-data.js?v=1.15.12", "drone.js?v=1.15.12", "drone-ocr.js?v=1.15.14",
  "drone-ui.js?v=1.16.0", "offline.js?v=1.16.1-web-rc1",
  "manifest.webmanifest", "app-icon-192.png", "app-icon-512.png",
  "assets/import-examples/ew.webp", "assets/import-examples/gear.webp",
  "assets/import-examples/skills.webp", "assets/import-examples/wall.webp"
];
const requiredUrls = new Set(REQUIRED.map(absolute));
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // An incomplete download must never be treated as offline-ready.
    try {
      await cache.addAll(REQUIRED.map(path => new Request(absolute(path), {cache: "reload"})));
      const html = await cache.match(absolute("index.html"));
      if (!html || !(await html.text()).includes("V" + RELEASE)) throw Error("Release mismatch");
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // Never cache personal data, OCR uploads, cloud APIs or third-party requests.
  if (request.mode === "navigate" && (url.origin + url.pathname === SCOPE || url.origin + url.pathname === absolute("index.html"))) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(absolute("index.html"))) || fetch(request);
    })());
  } else if (requiredUrls.has(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(request)) || fetch(request);
    })());
  }
});
