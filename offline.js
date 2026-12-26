/* Local-only installation and storage controls. No player data is sent anywhere. */
(function () {
  "use strict";
  if (location.origin === 'http://127.0.0.1:4173' && self === top &&
      window.localLabKey && !navigator.onLine && localStorage.getItem('lab.trusted.v1')) {
    location.replace('./experiments/profile-sync/lab/index.html');
    return;
  }
  let registration = null, installPrompt = null, failure = false, starting = true;
  let durable = null;
  const standalone = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const t = uiPair;
  function refresh() {
    const status = document.getElementById("offlineStatus"), badge = document.getElementById("offlineBadge");
    if (badge) {
      badge.hidden = navigator.onLine;
      badge.textContent = t("Hors connexion", "Offline");
    }
    const ready = !!navigator.serviceWorker?.controller;
    if (status) {
      status.textContent = failure && !ready ? t("Téléchargement impossible. Réessaie avec une connexion.", "Download failed. Try again online.")
        : registration?.waiting ? t("Mise à jour prête : ferme toutes les fenêtres du tracker, puis rouvre-le.", "Update ready: close all tracker windows, then reopen it.")
        : ready ? t("Disponible hors connexion sur cet appareil.", "Available offline on this device.")
        : starting ? t("Préparation du mode hors connexion…", "Preparing offline mode…")
        : t("Le mode hors connexion n’est pas encore prêt.", "Offline mode is not ready yet.");
    }
    const button = document.getElementById("offlineInstall");
    if (button) button.hidden = standalone() || !installPrompt;
    const hint = document.getElementById("offlineInstallHint");
    if (hint) hint.hidden = standalone() || !!installPrompt;
    const installed = document.getElementById("offlineInstalled");
    if (installed) installed.hidden = !standalone();
    const storage = document.getElementById("offlineStorage");
    if (storage) storage.textContent = durable === true ? t("Stockage persistant autorisé par le navigateur.", "Persistent storage granted by the browser.")
      : durable === false ? t("Stockage local standard. Pense à exporter tes données régulièrement.", "Standard local storage. Export your data regularly.")
      : t("Tes données sont enregistrées localement.", "Your data is saved locally.");
    const persist = document.getElementById("offlinePersist");
    if (persist) persist.hidden = durable === true || !navigator.storage?.persist;
  }
  async function checkStorage() {
    try { if (navigator.storage?.persisted) durable = await navigator.storage.persisted(); } catch (_) {}
    refresh();
  }
  async function start() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) { starting = false; refresh(); return; }
    try {
      registration = await navigator.serviceWorker.register("./sw.js");
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "redundant" && !navigator.serviceWorker.controller) failure = true;
          refresh();
        });
        refresh();
      });
      const worker = registration.installing;
      worker?.addEventListener("statechange", () => {
        if (worker.state === "redundant" && !navigator.serviceWorker.controller) failure = true;
        refresh();
      });
      navigator.serviceWorker.addEventListener("controllerchange", refresh);
      navigator.serviceWorker.ready.then(refresh);
    } catch (_) { failure = true; }
    finally { starting = false; refresh(); }
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event; refresh();
  });
  window.addEventListener("appinstalled", () => { installPrompt = null; refresh(); checkStorage(); });
  window.addEventListener("online", () => { refresh(); registration?.update().catch(() => {}); });
  window.addEventListener("offline", refresh);
  document.addEventListener("click", async event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.id === "offlineInstall" && installPrompt) {
      const prompt = installPrompt; installPrompt = null;
      try { await prompt.prompt(); await prompt.userChoice; } catch (_) {}
      refresh();
    }
    if (button.id === "offlinePersist") {
      try { durable = await navigator.storage.persist(); } catch (_) { durable = false; }
      refresh();
    }
  });
  window.LWOffline = {refresh};
  start();
  checkStorage();
})();
