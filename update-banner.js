  // The parent owns the only live region, including when it hosts the editor.
  const panel = box?.dataset.panel === "yes";
  const notice = document.createElement("div");
  notice.id = "trackerUpdate";
  notice.setAttribute("role", "status");
  notice.setAttribute("aria-atomic", "true");
  const anchor = document.querySelector(panel ? "main h1" : "body > header");
  anchor?.after(notice);
  const instructions = {
    fr: ["Mise à jour prête", "Enregistre tes modifications, ferme tous les onglets et fenêtres du Tracker, puis rouvre-le."],
    en: ["Update ready", "Save your changes, close all Tracker tabs and windows, then reopen the app."],
    es: ["Actualización lista", "Guarda los cambios, cierra todas las pestañas y ventanas del Tracker y vuelve a abrirlo."],
    "pt-BR": ["Atualização pronta", "Salve as alterações, feche todas as abas e janelas do Tracker e abra o aplicativo novamente."],
    it: ["Aggiornamento pronto", "Salva le modifiche, chiudi tutte le schede e le finestre del Tracker e riaprilo."],
    de: ["Update bereit", "Speichere deine Änderungen, schließe alle Tracker-Tabs und -Fenster und öffne die App erneut."]
  };
  function pendingUpdate() {
    return registration?.active?.state === "activated" &&
      registration.waiting?.state === "installed";
  }
  function showUpdate() {
    if (!pendingUpdate()) {
      if (notice.firstChild) notice.replaceChildren();
      return;
    }
    const [title, body] = instructions[document.documentElement.lang] || instructions.en;
    if (notice.firstChild?.lang === document.documentElement.lang) return;
    const card = document.createElement("div");
    card.lang = document.documentElement.lang;
    card.style.cssText = "margin:6px auto 10px;box-sizing:border-box;width:96%;max-width:42rem;padding:8px 12px;border-radius:10px;background:#143747;color:white;border-left:4px solid #75e6cd;font:14px/1.4 system-ui;overflow-wrap:anywhere;text-align:left";
    const heading = document.createElement("strong");
    heading.style.cssText = "display:block;color:#83f2da";
    heading.textContent = title;
    card.append(heading, body);
    notice.replaceChildren(card);
  }
  function observeUpdates(reg) {
    registration = reg;
    const watched = new WeakSet();
    function syncStatus() {
      for (const worker of [reg.installing, reg.waiting]) {
        if (!worker || watched.has(worker)) continue;
        watched.add(worker);
        worker.addEventListener("statechange", () => {
          if (worker.state === "redundant" && !navigator.serviceWorker.controller) failure = true;
          syncStatus();
        });
      }
      showUpdate();
      if (!panel) refresh();
    }
    reg.addEventListener("updatefound", syncStatus);
    navigator.serviceWorker.addEventListener("controllerchange", syncStatus);
    new MutationObserver(showUpdate).observe(document.documentElement, {attributes:true, attributeFilter:["lang"]});
    let lastCheck = navigator.onLine ? Date.now() : 0;
    function resume() {
      syncStatus();
      if (document.hidden || !navigator.onLine || reg.waiting || reg.installing ||
          Date.now() - lastCheck < 15 * 60 * 1000) return;
      lastCheck = Date.now();
      reg.update().catch(() => {});
    }
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    window.addEventListener("online", resume);
    syncStatus();
  }
  // The account panel already registers the worker in config.js.
  if (panel) {
    navigator.serviceWorker?.ready.then(observeUpdates);
    return;
  }
