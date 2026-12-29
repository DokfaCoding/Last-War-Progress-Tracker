// Injected only into the in-memory test page.
const volumeText = {
 fr:['Audience facultative','Estimer les ouvertures en ligne, une tentative par onglet, sans compter les personnes. Cloudflare traite les requêtes (IP et navigateur possibles). Seuls les totaux quotidiens sont enregistrés, sur 90 jours actifs au maximum. Choix local modifiable ici. Le retrait arrête les futurs envois sans retirer les totaux passés.','Accepter','Refuser ou retirer'],
 en:['Optional audience count','Estimate online opens, one attempt per tab, not unique people. Cloudflare processes requests (possibly IP and browser). Only daily totals are stored for up to 90 active days. Change this local choice here. Withdrawal stops future sends without changing past totals.','Accept','Decline or withdraw'],
 es:['Medición opcional','Estimar aperturas en línea, un intento por pestaña, sin contar personas. Cloudflare procesa solicitudes (posible IP y navegador). Solo se guardan totales diarios hasta 90 días activos. Cambia aquí tu elección local. Retirarla detiene envíos futuros sin alterar los totales anteriores.','Aceptar','Rechazar o retirar'],
 'pt-BR':['Medição opcional','Estimar aberturas online, uma tentativa por aba, sem contar pessoas. A Cloudflare processa pedidos (possível IP e navegador). Guardamos apenas totais diários por até 90 dias ativos. Altere aqui sua escolha local. A retirada impede novos envios sem alterar totais anteriores.','Aceitar','Recusar ou retirar'],
 it:['Misurazione facoltativa','Stimare le aperture online, un tentativo per scheda, senza contare le persone. Cloudflare elabora le richieste (possibili IP e browser). Salviamo solo totali giornalieri per massimo 90 giorni attivi. Modifica qui la scelta locale. La revoca blocca invii futuri senza cambiare i totali passati.','Accetta','Rifiuta o revoca'],
 de:['Freiwillige Messung','Online-Aufrufe schätzen, ein Versuch pro Tab, keine Personenzählung. Cloudflare verarbeitet Anfragen (ggf. IP und Browser). Nur Tagessummen für bis zu 90 aktive Tage werden gespeichert. Lokale Auswahl hier ändern. Widerruf stoppt künftige Übermittlungen und ändert frühere Summen nicht.','Zustimmen','Ablehnen oder widerrufen']
};
const volumeKey='lab.volume.v1', volumeTab='lab.attempt.v1';
const volumeRoot=self===top && ['https://dokfa-tracker.github.io/','https://dokfa-tracker.github.io/index.html'].includes(location.href);
const volumeOnlineStart=navigator.onLine;
let volumeRequest, volumeStopped=false;
const volumeFailure={
 fr:'Choix non enregistré. Mesure suspendue dans cet onglet. Vérifiez le stockage avant de rouvrir le site.',
 en:'Choice not saved. Counting paused in this tab. Check storage before reopening.',
 es:'Opción no guardada. Medición pausada en esta pestaña. Comprueba el almacenamiento antes de volver a abrir.',
 'pt-BR':'Escolha não salva. Medição pausada nesta aba. Verifique o armazenamento antes de reabrir.',
 it:'Scelta non salvata. Misurazione sospesa in questa scheda. Verifica lo spazio prima di riaprire.',
 de:'Auswahl nicht gespeichert. Messung in diesem Tab pausiert. Speicher vor erneutem Öffnen prüfen.'
};
function volumeChoice(){
 try {return localStorage.getItem(volumeKey)} catch {return null}
}
function volumePanel(){
 if(!volumeRoot)return '';
 const [title,notice,yes,no]=volumeText[language];
 return '<section class="panel"><h2 id="volumeTitle">'+title+'</h2><p>'+notice+'</p>'+
 ['yes','no'].map((k,i)=>'<button data-volume="'+k+'" aria-pressed="'+(volumeChoice()===k)+'">'+[yes,no][i]+'</button>').join('')+'</section>';
}
function volumeSend(){
 try {
  if(!volumeRoot || !volumeOnlineStart || !navigator.onLine || document.visibilityState!=='visible' ||
     location.search || location.hash || volumeStopped || volumeChoice()!=='yes' || sessionStorage.getItem(volumeTab))return;
  sessionStorage.setItem(volumeTab,'1');
  const req=volumeRequest=new AbortController();
  const timer=setTimeout(()=>req.abort(),2500);
  fetch('https://counter.invalid/open',{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',
   redirect:'error',referrerPolicy:'no-referrer',signal:req.signal}).catch(()=>{}).finally(()=>clearTimeout(timer));
 } catch {} // No fallback, retry, queue or navigation delay.
}
function volumeRefresh(){
 if(volumeChoice()!=='yes')volumeRequest?.abort();
 for(const b of document.querySelectorAll('[data-volume]'))b.setAttribute('aria-pressed',String(volumeChoice()===b.dataset.volume));
}
if(volumeRoot){
 document.addEventListener('click',e=>{
  if(!e.isTrusted || !e.target.matches('button[data-volume]'))return;
  const v=e.target.dataset.volume;
  volumeStopped=true;
  volumeRequest?.abort();
  try { localStorage.setItem(volumeKey,v); } catch {
   try {localStorage.removeItem(volumeKey)} catch {}
   volumeRefresh();alert(volumeFailure[language]);return;
  }
  volumeRefresh();
  if(v==='yes'){volumeStopped=false;volumeSend()}
 });
 addEventListener('load',volumeSend,{once:true});
 addEventListener('storage',volumeRefresh);
 for(const event of ['offline','pagehide'])addEventListener(event,()=>volumeRequest?.abort());
}
