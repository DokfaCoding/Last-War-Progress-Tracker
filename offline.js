/* Local-only installation and storage controls. No player data is sent anywhere. */
(function () {
  "use strict";
  if (self === top && !document.querySelector("#installBox[data-panel]") &&
      window.trackerProfiles && !navigator.onLine && localStorage.getItem(window.trackerProfiles.pages?'lwpt.pages.trusted.v1':'lab.trusted.v1')) {
    location.replace('./profiles/index.html');
    return;
  }
  let registration = null, installPrompt = null, failure = false, starting = true;
  let durable = null;
  const box=document.getElementById("installBox");
  const display=matchMedia("(display-mode: standalone), (display-mode: window-controls-overlay)");
  let confirmed=false,busy=false,message="",help=false;
  const standalone=()=>confirmed||display.matches||navigator.standalone===true;
  const strings={
    fr:["Installer l’application","Aide à l’installation","Demande acceptée. Vérifie l’installation sur ton appareil.","Installation annulée.","Invitation indisponible.","Dans Safari, touche Partager → Sur l’écran d’accueil.","Dans Safari 17 ou plus récent, choisis Fichier → Ajouter au Dock si disponible.","Dans le menu du navigateur, cherche Installer l’application ou Ajouter à l’écran d’accueil si disponible.","Dans Chrome ou Edge, cherche l’icône d’installation ou l’option Installer dans le menu, si disponible.","Ouvre ce site dans ton navigateur habituel. L’installation dépend du navigateur et de l’appareil."],
    en:["Install app","Installation help","Request accepted. Check installation on your device.","Installation cancelled.","Prompt unavailable.","In Safari, tap Share → Add to Home Screen.","In Safari 17 or later, choose File → Add to Dock if available.","Look for Install app or Add to Home Screen in the browser menu, if available.","In Chrome or Edge, look for the install icon or an Install option in the menu, if available.","Open this site in your usual browser. Installation depends on your browser and device."],
    es:["Instalar la aplicación","Ayuda para instalar","Solicitud aceptada. Comprueba la instalación en tu dispositivo.","Instalación cancelada.","Aviso no disponible.","En Safari, toca Compartir → Añadir a pantalla de inicio.","En Safari 17 o posterior, elige Archivo → Añadir al Dock si está disponible.","Busca Instalar aplicación o Añadir a pantalla de inicio en el menú del navegador, si está disponible.","En Chrome o Edge, busca el icono de instalación o la opción Instalar en el menú, si está disponible.","Abre el sitio en tu navegador habitual. La instalación depende del navegador y del dispositivo."],
    "pt-BR":["Instalar o aplicativo","Ajuda para instalar","Solicitação aceita. Confira a instalação no dispositivo.","Instalação cancelada.","Aviso indisponível.","No Safari, toque em Compartilhar → Adicionar à Tela de Início.","No Safari 17 ou posterior, escolha Arquivo → Adicionar ao Dock, se disponível.","Procure Instalar aplicativo ou Adicionar à tela inicial no menu do navegador, se disponível.","No Chrome ou Edge, procure o ícone de instalação ou a opção Instalar no menu, se disponível.","Abra o site no navegador habitual. A instalação depende do navegador e do dispositivo."],
    it:["Installa l’app","Guida all’installazione","Richiesta accettata. Verifica l’installazione sul dispositivo.","Installazione annullata.","Richiesta non disponibile.","In Safari, tocca Condividi → Aggiungi alla schermata Home.","In Safari 17 o successivo scegli File → Aggiungi al Dock, se disponibile.","Cerca Installa app o Aggiungi a schermata Home nel menu del browser, se disponibile.","In Chrome o Edge, cerca l’icona di installazione o la voce Installa nel menu, se disponibile.","Apri il sito nel tuo browser abituale. L’installazione dipende dal browser e dal dispositivo."],
    de:["App installieren","Installationshilfe","Anfrage angenommen. Prüfe die Installation auf deinem Gerät.","Installation abgebrochen.","Installationsdialog nicht verfügbar.","Tippe in Safari auf Teilen → Zum Home-Bildschirm.","Wähle ab Safari 17 Ablage → Zum Dock hinzufügen, falls verfügbar.","Suche im Browsermenü nach App installieren oder Zum Startbildschirm hinzufügen, falls verfügbar.","Suche in Chrome oder Edge nach dem Installationssymbol oder im Menü nach Installieren, falls verfügbar.","Öffne die Seite im normalen Browser. Die Installation hängt von Browser und Gerät ab."]
  };
  function platform(){
    const ua=navigator.userAgent;
    if(/; wv\)|FBAN|FBAV|Instagram|Line\/|Discord/i.test(ua))return 9;
    if(/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return 5;
    if(/Macintosh/.test(ua)&&/Safari/.test(ua)&&!/Chrome|Edg|OPR/.test(ua))return 6;
    if(/Android/.test(ua))return 7;
    return /Chrome|Edg/.test(ua)?8:9;
  }
  function drawInstall(){
    if(!box)return;
    const words=strings[document.documentElement.lang]||strings.en;
    const button=box.querySelector("button"),status=box.querySelector("small");
    box.hidden=self!==top||standalone()||box.dataset.show==="no";
    button.textContent=words[installPrompt||busy?0:1];
    button.disabled=busy;
    if(installPrompt||busy)button.removeAttribute("aria-expanded");
    else button.setAttribute("aria-expanded",String(help));
    status.textContent=[message?words[message]:"",help?words[platform()]:""].filter(Boolean).join(" ");
  }
  if(self===top&&box){
    window.addEventListener("beforeinstallprompt",event=>{
      if(standalone()||typeof event.prompt!=="function")return;
      event.preventDefault();
      installPrompt=event;help=false;message="";drawInstall();
    });
    window.addEventListener("appinstalled",()=>{
      confirmed=true;installPrompt=null;drawInstall();window.LWOffline?.refresh();
    });
    display.addEventListener?.("change",drawInstall);
    window.addEventListener("pageshow",drawInstall);
    new MutationObserver(drawInstall).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
    box.querySelector("button").addEventListener("click",async event=>{
      if(!event.isTrusted||busy||standalone())return;
      if(!installPrompt){help=!help;drawInstall();return}
      const pending=installPrompt;
      installPrompt=null;busy=true;drawInstall();
      try{
        const result=await pending.prompt();
        const choice=result?.outcome?result:await pending.userChoice;
        message=choice?.outcome==="accepted"?2:choice?.outcome==="dismissed"?3:4;
      }catch{message=4}
      finally{busy=false;drawInstall()}
    });
    drawInstall();
  }
  if(self!==top||box?.dataset.panel==="yes")return;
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
    drawInstall();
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
  window.addEventListener("online", () => { refresh(); registration?.update().catch(() => {}); });
  window.addEventListener("offline", refresh);
  document.addEventListener("click", async event => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.id === "offlinePersist") {
      try { durable = await navigator.storage.persist(); } catch (_) { durable = false; }
      refresh();
    }
  });
  window.LWOffline = {refresh};
  start();
  checkStorage();
})();
