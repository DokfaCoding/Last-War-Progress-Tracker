"use strict";
// Bump RELEASE and update REQUIRED when publishing any new application version.
// Keep a single coherent offline version; do not activate an update while old tabs are open.
const RELEASE = "1.16.5-rc1";
const SCOPE = self.registration.scope;
const PREFIX = "lwpt-shell:" + SCOPE + ":";
const profiles = SCOPE === "http://127.0.0.1:4173/" || SCOPE === "https://dokfacoding.github.io/Last-War-Progress-Tracker/";
const CACHE = PREFIX + (profiles ? "profiles-7:" : "shell-2:") + RELEASE;
const absolute = path => new URL(path, SCOPE).href;
const OCR = {
  "assets/ocr/5.1.1/eng.traineddata.gz": "sha256-RbTLNGckrBd08cNvQvGCuIe82yjr5j5v/5CsQfP8/5E=",
  "assets/ocr/5.1.1/ocr-licenses.txt": "sha256-EvFXFvyWoVxQ+Of0AdJSMn2cZ4HDbMYL9PIEZS6/oZw=",
  "assets/ocr/5.1.1/tesseract-core-lstm.wasm.js": "sha256-jwSqDMgee94z+A6S+gGnpmXwtIhNCYrPXenHEEoR36o=",
  "assets/ocr/5.1.1/tesseract-core-simd-lstm.wasm.js": "sha256-ziDtqVM8vtHmwrQnb7rh4K3GG2dUtVEwhL5gF4e0V88=",
  "assets/ocr/5.1.1/tesseract.min.js": "sha256-qOKZGNCYsrBuEBK9rv+0rsBEXF1WVHCQI+C9H0QqgOg=",
  "assets/ocr/5.1.1/worker.min.js": "sha256-rKEiljn8mQfYb5boJZVaK3xXFtF/O8Os1x+cerZhgfw=",
};
const REQUIRED = [
  ...Object.keys(OCR), "profiles/config.js?v=1.16.5-rc1", "app-icon-32.png?v=1.16.5-rc1", "app-icon-maskable.png?v=1.16.5-rc1",
  "index.html", "section-guides.js?v=1.16.2",
  "i18n.js?v=1.16.2", "portraits.js?v=1.7.9", "wall-scan.js?v=1.16.3",
  "strategy.js?v=1.15.12", "inventory.js?v=1.16.4",
  "drone-data.js?v=1.15.12", "drone.js?v=1.15.12", "drone-ocr.js?v=1.15.14",
  "drone-ui.js?v=1.16.2", "offline.js?v=1.16.5-rc1",
  "manifest.webmanifest?v=1.16.5-rc1", "app-icon-192.png?v=1.16.5-rc1", "app-icon-512.png?v=1.16.5-rc1",
  "assets/import-examples/ew.webp", "assets/import-examples/gear.webp",
  "assets/import-examples/skills.webp", "assets/import-examples/wall.webp"
];
if (profiles) REQUIRED.push("profiles/index.html",
  "profiles/app.mjs", "profiles/engine.mjs");
const requiredUrls = new Set(REQUIRED.map(absolute));
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // An incomplete download must never be treated as offline-ready.
    try {
      await cache.addAll(REQUIRED.map(path => new Request(absolute(path), {cache: "reload", integrity: OCR[path] || ""})));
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
