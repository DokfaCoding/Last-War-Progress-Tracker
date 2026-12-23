// Only loaded in local preview builds.
(() => {
  const notes = {
    fr:'Aperçu local · OCR en ligne et envoi de captures indisponibles',
    en:'Local preview · Online OCR and screenshot uploads unavailable',
    es:'Vista local · OCR en línea y envío de capturas no disponibles',
    'pt-BR':'Prévia local · OCR online e envio de capturas indisponíveis',
    it:'Anteprima locale · OCR online e invio di schermate non disponibili',
    de:'Lokale Vorschau · Online-OCR und Screenshot-Upload nicht verfügbar'
  };
  function update(){
    const status=document.getElementById('offlineStatus');
    if(status) {
      const note=notes[document.documentElement.lang] || notes.en;
      if(status.textContent!==note) status.textContent=note;
      document.getElementById('offlineInstallHint')?.setAttribute('hidden','');
    }
  }
  new MutationObserver(update).observe(document.body,{subtree:true,childList:true});
  update();
})();
