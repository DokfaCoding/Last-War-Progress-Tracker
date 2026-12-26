import {ProfileSync,checkPayload} from './engine.mjs';
const $=id=>document.getElementById(id);
if(!window.trackerProfiles?.key)throw Error('Accounts disabled');
const {api,base,pages,signup,google}=window.trackerProfiles;
// Scope the panel itself. This cannot isolate storage from sibling Pages apps.
if(pages){
  window.opener=null;
  const policy=document.createElement('meta');
  policy.httpEquiv='Content-Security-Policy';
  policy.content="default-src 'none'; script-src "+location.origin+base+"profiles/; frame-src "+location.origin+base+"index.html; connect-src "+api+"; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'";
  document.head.append(policy);
}
const ns=pages?'lwpt.pages.':'lab.';
$('labNotice').hidden=pages;
$('google').hidden=!google;
$('signup').hidden=$('resume').hidden=!signup;
$('invite').hidden=pages&&signup;

// Supabase owns the upstream Google state. The app binds the single-use
// Supabase code to this tab by S256, the fixed return URI and an email digest.
const googlePath=base+'profiles/index.html', flowKey=pages?'lwpt.pages.pkce.v1':'tracker.pkce.v1';
const googleMessages={
 fr:['Continuer avec Google','Connexion Google refusée, annulée ou expirée. Vérifiez le compte et réessayez.'],
 en:['Continue with Google','Google sign-in declined, cancelled or expired. Check your account and retry.'],
 es:['Continuar con Google','Acceso rechazado, cancelado o caducado. Comprueba la cuenta y vuelve a intentarlo.'],
 'pt-BR':['Continuar com Google','Acesso negado, cancelado ou expirado. Verifique a conta e tente novamente.'],
 it:['Continua con Google','Accesso negato, annullato o scaduto. Controlla il tuo account e riprova.'],
 de:['Weiter mit Google','Anmeldung abgelehnt, abgebrochen oder abgelaufen. Konto prüfen und erneut versuchen.']
};
const googleText=()=>googleMessages[$('locale').value]||googleMessages.fr;
const encode64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const digest=async s=>encode64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const canon=s=>typeof s==='string'?s.trim().toLowerCase():'';
const fresh=f=>f && Number.isSafeInteger(f.at) && Date.now()>=f.at && Date.now()-f.at<300000;
// A static host can serve the same document at the directory URL.
// Never derive redirect_to from that URL. Supabase still gets the exact allowlisted URI.
const profileDocument=path=>path===googlePath||path===base+'profiles/';
let pendingGoogle=null,googleReason='G01';
const googleFailure=()=>googleText()[1]+' ['+googleReason+']';
function takeReturn(){
  const url=new URL(location.href);
  const returning=!!(url.search||url.hash);
  if(returning)history.replaceState(null,'',url.pathname);
  try {
    const raw=sessionStorage.getItem(flowKey);
    sessionStorage.removeItem(flowKey);
    if(!returning){
      if(raw){googleReason='G06';return true}
      return false;
    }
    if(!profileDocument(url.pathname)){googleReason='G01';return true}
    if(url.searchParams.has('error')||url.searchParams.has('error_code')||url.hash.includes('error=')){
      googleReason='G07';return true;
    }
    if(!raw){googleReason='G08';return true}
    googleReason='G09';
    const f=JSON.parse(raw);
    const codes=url.searchParams.getAll('code');
    if(!fresh(f)){googleReason='G10';return true}
    if(url.hash||
       codes.length!==1||!/^[-A-Za-z0-9._~]{16,512}$/.test(codes[0])||!fresh(f)||
       !/^[-A-Za-z0-9_]{43}$/.test(f.verifier)||!Object.hasOwn(googleMessages,f.locale))return true;
    $('locale').value=f.locale;
    pendingGoogle={...f,code:codes[0]};
    setTimeout(()=>{if(pendingGoogle){pendingGoogle=null;googleReason='G10';$('status').textContent=googleFailure()}},300000-(Date.now()-f.at));
  }catch{googleReason='G04';return returning}
  return returning;
}
const returningGoogle=google&&takeReturn();
async function beginGoogle(){
  if(!google)return;
  const email=canon($('email').value);
  $('password').value='';
  try{
  googleReason=!navigator.onLine?'G02':!email||!$('email').checkValidity()?'G03':
    !profileDocument(location.pathname)?'G01':'';
  if(googleReason){$('status').textContent=googleFailure();return}
  googleReason='G04';
  revoke();
  const verifier=encode64(crypto.getRandomValues(new Uint8Array(32)));
  const challenge=await digest(verifier);
  const dest=new URL('auth/v1/authorize',api);
  dest.search=new URLSearchParams({provider:'google',redirect_to:location.origin+googlePath,
    scopes:'openid profile email',code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'});
  sessionStorage.setItem(flowKey,JSON.stringify({verifier,expected:await digest(verifier+email),at:Date.now(),locale:$('locale').value}));
  googleReason='G05';
  location.assign(dest.href);
  }catch{
    try{sessionStorage.removeItem(flowKey)}catch{}
    $('status').textContent=googleFailure();
  }
}
async function finishGoogle(){
  const f=pendingGoogle;
  pendingGoogle=null;
  let access='';
  try{
    googleReason=!fresh(f)?'G10':!navigator.onLine?'G02':'G11';
    if(!fresh(f)||!navigator.onLine)throw Error();
    googleReason='G12';
    const session=await auth('token?grant_type=pkce',{auth_code:f.code,code_verifier:f.verifier});
    access=session.access_token;
    if(!access||!session.user?.id)throw Error();
    googleReason='G13';
    const u=await request('auth/v1/user','GET',undefined,access);
    const mail=canon(u.email);
    if(!mail||!u.email_confirmed_at||u.is_anonymous||u.id!==session.user.id||
       canon(session.user.email)!==mail||await digest(f.verifier+mail)!==f.expected||
       !u.identities?.some(i=>i.provider==='google'&&i.identity_data?.email_verified===true&&canon(i.identity_data.email)===mail))
      throw Error();
    googleReason='G14';
    const remote=adapter(access,u.id),read=remote.read;
    // In closed mode, Google may only resume an existing profile.
    remote.read=async signal=>{
      const row=await read(signal);
      if(!row&&pages&&signup)return null;
      if(!row||row.user_id!==u.id)throw Error('identity-changed');
      return row;
    };
    await engine.connect(remote);
    googleReason='G15';
    remember(u.id);
    token=access;mode='account';render();
  }catch{
    if(access)try{await auth('logout?scope=local',undefined,access)}catch{}
    home(googleFailure());
  }
}
addEventListener('pageshow',ev=>{
  if(ev.persisted){
    sessionStorage.removeItem(flowKey);
    pendingGoogle=null;
    if(mode==='entry'){googleReason='G06';home(googleFailure())}
  }
});

const empty=()=>({version:1,heroes:[],stock:0});
const guestRecord=()=>JSON.parse(localStorage.getItem(progressKey)??'null');
const guest=()=>checkPayload(guestRecord()??empty());
let loadedProfile=false;
let owner='',frame=null,buffer=null,extraWrite;
const progressKey='rain.hero.progress.v1', resumeKey=ns+'tab';
const localKeys=new Set(['rain.hero.language.v1','lwpt-appearance-v1','rain.hero.portraits.v1',
  ...'dashboard squads history heroes gear drone gorilla armament resources vs rules'.split(' ').map(id=>'lwpt.guide.v1.'+id)]);
const allowed=k=>localKeys.has(k);
const extras=()=>mode==='guest'
  ?Object.fromEntries([...localKeys].map(k=>[k,localStorage.getItem(k)]).filter(([,v])=>v!==null))
  :engine.snapshot()?.local??{};
// Append-only recovery copies, never transmitted to the REST adapter.
async function recovery(draft){
  const partition=mode==='guest'?'guest':'account.'+owner;
  return new Promise((resolve,reject)=>{
    const opening=indexedDB.open(ns+'recovery',1);
    opening.onerror=()=>reject(Error());
    opening.onupgradeneeded=()=>opening.result.createObjectStore('drafts',{autoIncrement:true}).createIndex('partition','partition');
    opening.onsuccess=()=>{
      const db=opening.result;
      const tx=db.transaction('drafts',draft?'readwrite':'readonly');
      const store=tx.objectStore('drafts');
      const request=draft?store.add({partition,draft}):store.index('partition').getAll(partition);
      tx.oncomplete=()=>{db.close();resolve(draft?null:request.result.map(x=>x.draft))};
      tx.onabort=()=>{db.close();reject(Error())};
    };
  });
}
function closeFrame(){
  $('mount').replaceChildren();
  frame=null;buffer=null;delete window.labStore;
}
// Local convenience only. A valid pair is never a cloud credential.
const deviceKey=ns+'trusted.v1', activeKey=ns+'active.v1';
let epoch='';
function revoke(){
  localStorage.removeItem(deviceKey);
  localStorage.removeItem(activeKey);
}
function forget(){
  if(!epoch || localStorage.getItem(activeKey)===epoch)revoke();
  sessionStorage.removeItem(resumeKey);
  owner=epoch='';
}
function available(){
  try{
    const raw=localStorage.getItem(deviceKey);
    const saved=JSON.parse(raw);
    if(!saved || typeof saved.id!=='string' || !saved.id ||
       !/^[0-9a-f-]{36}$/.test(saved.epoch) ||
       raw!==JSON.stringify({id:saved.id,epoch:saved.epoch}) ||
       localStorage.getItem(activeKey)!==saved.epoch ||
       localStorage.getItem(ns+'epoch.'+saved.id)!==saved.epoch)return null;
    return saved;
  }catch{return null}
}
function remember(id){
  owner=id;
  epoch=crypto.randomUUID();
  localStorage.setItem(activeKey,epoch);
  if($('trust').checked){
    localStorage.setItem(ns+'epoch.'+id,epoch);
    localStorage.setItem(deviceKey,JSON.stringify({id,epoch}));
  }
  $('trust').checked=false;
}
function current(){
  return mode!=='account'||(epoch && localStorage.getItem(activeKey)===epoch &&
    (token || available()?.id===owner));
}
function openTracker(){
  const value=mode==='guest'?guest():engine.snapshot().payload;
  buffer={...extras()};
  loadedProfile=!!(value.heroes.length||value.resources||value.squads);
  if(loadedProfile)buffer[progressKey]=JSON.stringify(value);
  window.labStore=Object.freeze({
    getItem:k=>k===progressKey||allowed(k)?buffer[k]??null:null,
    setItem(k,v){if(k===progressKey||allowed(k))buffer[k]=String(v)},
    removeItem(k){delete buffer[k]}
  });
  frame=document.createElement('iframe');
  frame.title=msg.heading;
  frame.referrerPolicy='no-referrer';

  frame.src='../index.html';
  $('mount').replaceChildren(frame);
  view('work',panel[20]);
}
function working(){
  const payload=frame.contentWindow.labSnapshot();
  const local=Object.fromEntries(Object.entries(buffer).filter(([k])=>allowed(k)));
  if(local['rain.hero.portraits.v1'])frame.contentWindow.labPack(JSON.parse(local['rain.hero.portraits.v1']));
  return {payload,local};
}
const store={
  get(id){return JSON.parse(localStorage.getItem(ns+'account.'+id)??'null')},
  replace(id,generation,next){
    if((this.get(id)?.generation??0)!==generation)throw Error();
    if(extraWrite!==undefined)next.local=extraWrite;
    localStorage.setItem(ns+'account.'+id,JSON.stringify(next));
  }
};
const engine=new ProfileSync(store);
let mode='entry',token='',pending='',address='',ticket,backedUp=null,busy=false;
function view(id,text){
  for(const name of ['entry','verify','profile','work'])$(name).hidden=name!==id;
  $('status').textContent=text;
}
function home(message=msg.choose){
  closeFrame();
  engine.logout();
  mode='entry'; token='';pending='';address='';ticket=null;backedUp=null;
  for(const id of ['password','code','newPassword','email','stock'])$(id).value='';
  $('restore').value='';
  $('consent').checked=false;
  $('copy').disabled=true;
  $('difference').textContent='';
  $('title').textContent='';
  $('resumeLocal').hidden=true; $('trust').checked=false;
  view('entry',message);
}
async function request(path,method='GET',body,bearer='',signal){
  const response=await fetch(api+path,{method,redirect:'error',cache:'no-store',
    headers:{apikey:window.trackerProfiles?.key,...(bearer||!pages?{Authorization:'Bearer '+(bearer||window.trackerProfiles.key)}:{}),
      'Content-Type':'application/json',Prefer:'return=representation'},
    body:JSON.stringify(body),signal:signal||AbortSignal.timeout(12000)});
  const raw=await response.text(),data=raw?JSON.parse(raw):null;
  if(!response.ok){
    if(path==='auth/v1/verify' && data?.error_code==='otp_expired')throw Error('otp');
    if(path==='auth/v1/user' && [403,404].includes(response.status))throw Error('identity-changed');
    if(response.status===409 && ['PT409','23505'].includes(data?.code))return null;
    throw Object.assign(Error(),{code:response.status===401?'UNAUTHORIZED':'REJECTED'});
  }
  return data;
}
const auth=(path,body,bearer)=>request('auth/v1/'+path,'POST',body,bearer);
function adapter(access,expectedOwner){
  const table='rest/v1/'+(pages?'lwpt_player_progress':'sample_progress')+'?select=user_id,revision::text,payload';
  const one=rows=>{
    if(rows===null||rows.length===0)return null;
    if(!Array.isArray(rows)||rows.length!==1)throw Error();
    return rows[0];
  };
  return {
    async verify(signal){
      const u=await request('auth/v1/user','GET',undefined,access,signal);
      if(!u.id||u.id!==expectedOwner||u.is_anonymous||!u.email_confirmed_at)throw Error('identity-changed');
      if(pages){
        const allowed=await request('rest/v1/rpc/lwpt_profile_access','POST',{},access,signal);
        if(allowed!==u.id)throw Error('identity-changed');
      }
      return u.id;
    },
    async read(signal){return one(await request(table,'GET',undefined,access,signal))},
    async compareAndSet(revision,payload,signal){
      const insert=revision===null;
      return one(await request(table+(insert?'':'&revision=eq.'+revision),insert?'POST':'PATCH',
        insert?{payload}:{payload,expected_revision:revision},access,signal));
    }
  };
}
function render(){
  const signed=mode==='account',record=signed?engine.snapshot():{payload:guest()};
  const conflict=record?.conflict!==undefined;
  $('untrust').hidden=!signed||available()?.id!==owner;
  $('save').hidden=pages||!signed;
  $('stock').parentElement.hidden=pages;
  $('stock').readOnly=!signed;
  ticket=signed?engine.editTicket():null;
  $('title').textContent=signed&&!token?trustWords[2]:signed?msg.account:msg.guest;
  $('restoreBox').hidden=!signed||!!conflict||!record||Object.keys(extras()).length>0;
  $('empty').hidden=!!record;
  $('editor').hidden=!record;
  $('stock').value=record?.payload.stock??'';
  $('sync').hidden=!signed||!token;
  $('tracker').disabled=conflict;
  $('conflict').hidden=!conflict;
  $('stock').disabled=$('save').disabled=$('sync').disabled=conflict;
  $('remote').hidden=!record?.conflict;
  const summary=p=>p?[msg.server,p.server??'—','·',p.stock,msg.unit].join(' '):msg.missing;
  $('difference').textContent=conflict?msg.here+' · '+summary(record.payload)+' / '+msg.online+' · '+summary(record.conflict?.payload):'';
  view('profile',panel[!signed?18:conflict?14:!record?15:record.dirty?16:token?17:19]);
}
async function sync(){
  if(mode!=='account'||!token)return;
  if(frame){
    if(navigator.onLine)await adapter(token,owner).verify(AbortSignal.timeout(12000));
    return;
  }
  if(navigator.onLine)await engine.onOnline();
  render();
}
async function stage(value,local){
  if(mode!=='account')throw Error();
  extraWrite=local;
  try {engine.stage(value,ticket)}finally{extraWrite=undefined}
  closeFrame();
  render();
  await sync();
}
function download(name,value){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([value],{type:'application/json'}));
  link.download=name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
// Labels for password and one-time email verification.
const labels={
 fr:'Le code ne remplace pas le mot de passe.|Créer un compte|Confirmer mon adresse|Mot de passe oublié|Saisir un code de récupération|Accepter une invitation|Code reçu par e-mail|Nouveau mot de passe|Valider le code|Retour|Consulte ta boîte de réception.|Code invalide ou expiré.|Adresse confirmée.|Mot de passe remplacé.|Invitation acceptée.|Se connecter|Adresse e-mail|Mot de passe|Continuer en invité|Google',
 en:'The code does not replace your password.|Create account|Confirm my email|Forgot password|Enter recovery code|Accept invitation|Email code|New password|Verify code|Back|Check e-mail.|Invalid or expired code.|Email confirmed.|Password changed.|Invitation accepted.|Sign in|Email|Password|Continue as guest|Google',
 es:'El código no sustituye la contraseña.|Crear cuenta|Confirmar correo|Olvidé mi contraseña|Introducir código de recuperación|Aceptar invitación|Código por correo|Nueva contraseña|Verificar código|Volver|Consulta e-mail.|Código incorrecto o caducado.|Correo confirmado.|Contraseña cambiada.|Invitación aceptada.|Iniciar sesión|Correo electrónico|Contraseña|Continuar como invitado|Google',
 'pt-BR':'O código não substitui a senha.|Criar conta|Confirmar e-mail|Esqueci a senha|Inserir código de recuperação|Aceitar convite|Código por e-mail|Nova senha|Verificar código|Voltar|Confira o e-mail.|Código inválido ou expirado.|E-mail confirmado.|Senha alterada.|Convite aceito.|Entrar|E-mail|Senha|Continuar como convidado|Google',
 it:'Il codice non sostituisce la password.|Crea account|Conferma email|Password dimenticata|Inserisci codice di recupero|Accetta invito|Codice via email|Nuova password|Verifica codice|Indietro|Controlla e-mail.|Codice non valido o scaduto.|Email confermata.|Password cambiata.|Invito accettato.|Accedi|Email|Password|Continua come ospite|Google',
 de:'Der Code ersetzt das Passwort nicht.|Konto erstellen|E-Mail bestätigen|Passwort vergessen|Wiederherstellungscode eingeben|Einladung annehmen|Code aus der E-Mail|Neues Passwort|Code prüfen|Zurück|e-mail prüfen.|Code ungültig oder abgelaufen.|E-Mail bestätigt.|Passwort geändert.|Einladung angenommen.|Anmelden|E-Mail|Passwort|Als Gast fortfahren|Google'
};
const panelKeys='tracker blank backup copy save sync export remote rescue logout draft accept discard'.split(' ');
const panels={
 fr:'Ouvrir le Tracker|Créer un profil vide|Exporter l’invité en JSON|Copier vers ce compte vide|Enregistrer|Synchroniser|Exporter la copie locale|Exporter la copie distante|Exporter les brouillons hors limite|Quitter le profil|Exporter le brouillon|Enregistrer ce profil complet|Annuler les modifications|J’ai vérifié le JSON et je veux copier l’invité. L’original reste local.|Conflit|Compte vide|En attente de synchronisation|Synchronisé|Profil local|Se reconnecter|Brouillon à valider avant de quitter|Deux versions à conserver. Exporte les deux copies.',
 en:'Open Tracker|Create empty profile|Export guest JSON|Copy to empty account|Save|Sync|Export local copy|Export remote copy|Export oversized drafts|Sign out|Export draft|Save complete profile|Discard changes|I checked the JSON and want to copy the guest profile. The original stays local.|Conflict|Empty account|Pending sync|Synced|Local profile|Sign in again|Save your draft before leaving|Keep both versions. Export both copies.',
 es:'Abrir Tracker|Crear perfil vacío|Exportar JSON de invitado|Copiar a cuenta vacía|Guardar|Sincronizar|Exportar copia local|Exportar copia remota|Exportar borradores grandes|Cerrar sesión|Exportar borrador|Guardar perfil completo|Descartar cambios|Revisé el JSON y quiero copiar el perfil invitado. El original queda en el dispositivo.|Conflicto|Cuenta vacía|Sincronización pendiente|Sincronizado|Perfil local|Volver a iniciar sesión|Guarda el borrador antes de salir|Conserva ambas versiones. Exporta las dos copias.',
 'pt-BR':'Abrir Tracker|Criar perfil vazio|Exportar JSON de convidado|Copiar para conta vazia|Salvar|Sincronizar|Exportar cópia local|Exportar cópia remota|Exportar rascunhos grandes|Sair|Exportar rascunho|Salvar perfil completo|Descartar alterações|Conferi o JSON e quero copiar o perfil de convidado. O original fica no aparelho.|Conflito|Conta vazia|Sincronização pendente|Sincronizado|Perfil local|Entrar novamente|Salve o rascunho antes de sair|Mantenha as duas versões. Exporte ambas.',
 it:'Apri Tracker|Crea profilo vuoto|Esporta JSON ospite|Copia in account vuoto|Salva|Sincronizza|Esporta copia locale|Esporta copia remota|Esporta bozze grandi|Esci|Esporta bozza|Salva profilo completo|Annulla modifiche|Ho controllato il JSON e voglio copiare il profilo ospite. L’originale resta sul dispositivo.|Conflitto|Account vuoto|Sincronizzazione in attesa|Sincronizzato|Profilo locale|Accedi di nuovo|Salva la bozza prima di uscire|Conserva entrambe le versioni. Esporta entrambe le copie.',
 de:'Tracker öffnen|Leeres Profil erstellen|Gastprofil als JSON exportieren|In leeres Konto kopieren|Speichern|Synchronisieren|Lokale Kopie exportieren|Serverkopie exportieren|Große Entwürfe exportieren|Abmelden|Entwurf exportieren|Gesamtes Profil speichern|Änderungen verwerfen|Ich habe die JSON-Datei geprüft und möchte das Gastprofil kopieren. Das Original bleibt auf dem Gerät.|Konflikt|Leeres Konto|Synchronisierung ausstehend|Synchronisiert|Lokales Profil|Erneut anmelden|Vor dem Verlassen Entwurf speichern|Beide Versionen behalten und exportieren.'
};
let panel,trustWords;
const trustLabels={
 fr:'Appareil personnel de confiance. Toute personne pourra ouvrir ce profil hors ligne sans code. Évite cette option sur un appareil partagé.|Retirer la confiance et verrouiller|Profil local uniquement · reconnexion requise',
 en:'Trust this personal device. Anyone can open this profile offline without a code. Avoid on shared devices.|Remove trust and lock|Local only · sign in again',
 es:'Confiar en este dispositivo personal. Cualquiera podrá abrir el perfil sin conexión ni código. Evítalo en dispositivos compartidos.|Retirar confianza y bloquear|Solo local · vuelve a iniciar sesión',
 'pt-BR':'Confiar neste dispositivo pessoal. Qualquer pessoa poderá abrir o perfil offline sem código. Evite em dispositivos compartilhados.|Remover confiança e bloquear|Apenas local · entre novamente',
 it:'Dispositivo personale fidato. Chiunque potrà aprire il profilo offline senza codice. Evita sui dispositivi condivisi.|Revoca la fiducia e blocca|Solo locale · accedi di nuovo',
 de:'Diesem privaten Gerät vertrauen. Jeder kann das Profil offline ohne Code öffnen. Nicht auf gemeinsam genutzten Geräten verwenden.|Vertrauen entziehen und sperren|Nur lokal · erneut anmelden'
};
const messages={
  "fr": {
    "heading": "Ma progression",
    "resumeLocal": "Reprendre la session locale de cet onglet",
    "device": "Sur cet appareil uniquement. Aucun compte requis.",
    "emailHeading": "Par e-mail",
    "empty": "Ce compte est vide. Crée un profil ou copie ton invité. L’original reste sur cet appareil.",
    "extras": "Exporter les préférences et portraits locaux",
    "restore": "Charger une copie locale sur cet appareil vierge",
    "prefs": "Les portraits et préférences restent sur cet appareil. Le JSON du jeu est séparé.",
    "medals": "Médailles",
    "paused": "Écriture suspendue. Exporte les deux versions avant de choisir.",
    "choose": "Choisis ton mode de jeu.",
    "account": "Mon compte",
    "guest": "Invité sur cet appareil",
    "server": "Serveur",
    "unit": "médailles",
    "missing": "absent",
    "here": "Ici",
    "online": "En ligne",
    "noDraft": "Aucun brouillon hors limite pour ce profil.",
    "backup": "Copie de secours locale enregistrée. Limite dépassée, synchronisation suspendue pour ce brouillon.",
    "locked": "Profil verrouillé ici. Révocation distante non confirmée.",
    "expired": "Session expirée. Reconnecte-toi.",
    "unsaved": "Non enregistré. Exporte le brouillon avant de quitter.",
    "waiting": "Copie locale en attente. Vérifie la connexion avant de synchroniser.",
    "failed": "Opération non confirmée. Vérifie la saisie ou la connexion.",
    "draftFailed": "Échec de sauvegarde du brouillon.",
    "closed": "Session locale fermée.",
    "language": "Langue",
    "json": "Choisir un fichier JSON",
    "disabled": "Comptes désactivés."
  },
  "en": {
    "heading": "My progress",
    "resumeLocal": "Resume this tab’s local session",
    "device": "Only on this device. No account required.",
    "emailHeading": "Email sign-in",
    "empty": "This account is empty. Start fresh or copy your guest profile. The original stays on this device.",
    "extras": "Export local preferences and portraits",
    "restore": "Load a local copy on this new device",
    "prefs": "Portraits and preferences stay on this device. Game JSON is separate.",
    "medals": "Medals",
    "paused": "Saving paused. Export both versions before choosing.",
    "choose": "Choose how to play.",
    "account": "My account",
    "guest": "Guest on this device",
    "server": "Server",
    "unit": "medals",
    "missing": "missing",
    "here": "Here",
    "online": "Online",
    "noDraft": "No oversized drafts for this profile.",
    "backup": "Local backup saved. This draft exceeds the limit and cannot sync.",
    "locked": "Profile locked here. Remote sign-out unconfirmed.",
    "expired": "Session expired. Sign in again.",
    "unsaved": "Not saved. Export your draft before leaving.",
    "waiting": "Local copy pending. Check your connection before syncing.",
    "failed": "Action unconfirmed. Check your input or connection.",
    "draftFailed": "Could not save the draft.",
    "closed": "Local session closed.",
    "language": "Language",
    "json": "Select a JSON file",
    "disabled": "Accounts disabled."
  },
  "es": {
    "heading": "Mi progreso",
    "resumeLocal": "Reanudar la sesión local de esta pestaña",
    "device": "Solo en este dispositivo. No necesitas cuenta.",
    "emailHeading": "Por correo electrónico",
    "empty": "Cuenta vacía. Crea un perfil o copia el de invitado. El original seguirá en este dispositivo.",
    "extras": "Exportar preferencias y retratos locales",
    "restore": "Cargar una copia local en este dispositivo nuevo",
    "prefs": "Los retratos y las preferencias se quedan aquí. El JSON del juego va por separado.",
    "medals": "Medallas",
    "paused": "Guardado en pausa. Exporta ambas versiones antes de elegir.",
    "choose": "Elige cómo jugar.",
    "account": "Mi cuenta",
    "guest": "Invitado en este dispositivo",
    "server": "Servidor",
    "unit": "medallas",
    "missing": "ausente",
    "here": "Aquí",
    "online": "En línea",
    "noDraft": "No hay borradores que superen el límite.",
    "backup": "Copia local guardada. Este borrador supera el límite y no se sincronizará.",
    "locked": "Perfil bloqueado aquí. Cierre remoto sin confirmar.",
    "expired": "Sesión caducada. Vuelve a iniciar sesión.",
    "unsaved": "Sin guardar. Exporta el borrador antes de salir.",
    "waiting": "Copia local pendiente. Comprueba la conexión antes de sincronizar.",
    "failed": "Operación sin confirmar. Revisa los datos o la conexión.",
    "draftFailed": "No se pudo guardar el borrador.",
    "closed": "Sesión local cerrada.",
    "language": "Idioma",
    "json": "Elegir archivo JSON",
    "disabled": "Cuentas desactivadas."
  },
  "pt-BR": {
    "heading": "Meu progresso",
    "resumeLocal": "Retomar a sessão local desta aba",
    "device": "Somente neste dispositivo. Não precisa de conta.",
    "emailHeading": "Por e-mail",
    "empty": "Conta vazia. Crie um perfil ou copie o de convidado. O original fica neste dispositivo.",
    "extras": "Exportar preferências e retratos locais",
    "restore": "Carregar uma cópia local neste dispositivo novo",
    "prefs": "Os retratos e as preferências ficam aqui. O JSON do jogo é separado.",
    "medals": "Medalhas",
    "paused": "Gravação suspensa. Exporte as duas versões antes de escolher.",
    "choose": "Escolha como jogar.",
    "account": "Minha conta",
    "guest": "Convidado neste dispositivo",
    "server": "Servidor",
    "unit": "medalhas",
    "missing": "ausente",
    "here": "Aqui",
    "online": "Online",
    "noDraft": "Nenhum rascunho acima do limite.",
    "backup": "Cópia local salva. Este rascunho excede o limite e não será sincronizado.",
    "locked": "Perfil bloqueado aqui. Saída remota não confirmada.",
    "expired": "Sessão expirada. Entre novamente.",
    "unsaved": "Não salvo. Exporte o rascunho antes de sair.",
    "waiting": "Cópia local pendente. Verifique a conexão antes de sincronizar.",
    "failed": "Ação não confirmada. Verifique os dados ou a conexão.",
    "draftFailed": "Não foi possível salvar o rascunho.",
    "closed": "Sessão local encerrada.",
    "language": "Idioma",
    "json": "Escolher arquivo JSON",
    "disabled": "Contas desativadas."
  },
  "it": {
    "heading": "I miei progressi",
    "resumeLocal": "Riprendi la sessione locale di questa scheda",
    "device": "Solo su questo dispositivo. Nessun account necessario.",
    "emailHeading": "Via email",
    "empty": "Account vuoto. Crea un profilo o copia quello ospite. L’originale resta sul dispositivo.",
    "extras": "Esporta preferenze e ritratti locali",
    "restore": "Carica una copia locale su questo nuovo dispositivo",
    "prefs": "Ritratti e preferenze restano qui. Il JSON di gioco è separato.",
    "medals": "Medaglie",
    "paused": "Salvataggio sospeso. Esporta entrambe le versioni prima di scegliere.",
    "choose": "Scegli come giocare.",
    "account": "Il mio account",
    "guest": "Ospite su questo dispositivo",
    "server": "Server",
    "unit": "medaglie",
    "missing": "assente",
    "here": "Qui",
    "online": "Online",
    "noDraft": "Nessuna bozza oltre il limite.",
    "backup": "Copia locale salvata. La bozza supera il limite e non sarà sincronizzata.",
    "locked": "Profilo bloccato qui. Disconnessione remota non confermata.",
    "expired": "Sessione scaduta. Accedi di nuovo.",
    "unsaved": "Modifiche non salvate. Esporta la bozza prima di uscire.",
    "waiting": "Copia locale in attesa. Controlla la connessione prima di sincronizzare.",
    "failed": "Operazione non confermata. Controlla i dati o la connessione.",
    "draftFailed": "Impossibile salvare la bozza.",
    "closed": "Sessione locale chiusa.",
    "language": "Lingua",
    "json": "Scegli file JSON",
    "disabled": "Account disattivati."
  },
  "de": {
    "heading": "Mein Fortschritt",
    "resumeLocal": "Lokale Sitzung in diesem Tab fortsetzen",
    "device": "Nur auf diesem Gerät. Kein Konto erforderlich.",
    "emailHeading": "Per E-Mail",
    "empty": "Dieses Konto ist leer. Erstelle ein Profil oder kopiere das Gastprofil. Das Original bleibt auf diesem Gerät.",
    "extras": "Lokale Einstellungen und Porträts exportieren",
    "restore": "Lokale Kopie auf diesem neuen Gerät laden",
    "prefs": "Porträts und Einstellungen bleiben hier. Die JSON-Datei des Spiels ist separat.",
    "medals": "Medaillen",
    "paused": "Speichern pausiert. Exportiere vor der Auswahl beide Versionen.",
    "choose": "Wähle den Spielmodus.",
    "account": "Mein Konto",
    "guest": "Gast auf diesem Gerät",
    "server": "Server",
    "unit": "Medaillen",
    "missing": "fehlt",
    "here": "Hier",
    "online": "Online",
    "noDraft": "Keine zu großen Entwürfe vorhanden.",
    "backup": "Lokale Kopie gespeichert. Dieser Entwurf ist zu groß für die Synchronisierung.",
    "locked": "Profil hier gesperrt. Fernabmeldung nicht bestätigt.",
    "expired": "Sitzung abgelaufen. Melde dich erneut an.",
    "unsaved": "Nicht gespeichert. Exportiere den Entwurf vor dem Verlassen.",
    "waiting": "Lokale Kopie ausstehend. Prüfe vor der Synchronisierung die Verbindung.",
    "failed": "Aktion nicht bestätigt. Prüfe die Eingabe oder Verbindung.",
    "draftFailed": "Entwurf konnte nicht gespeichert werden.",
    "closed": "Lokale Sitzung geschlossen.",
    "language": "Sprache",
    "json": "JSON-Datei auswählen",
    "disabled": "Konten deaktiviert."
  }
};
let words,msg;
function translate(){
  const previous=msg;
  msg=messages[$('locale').value];
  if(previous){
    const key=Object.keys(previous).find(k=>previous[k]===$('status').textContent);
    if(key)$('status').textContent=msg[key];
    if($('status').textContent.startsWith(googleMessages[document.documentElement.lang][1]))$('status').textContent=googleFailure();
    const i=words.indexOf($('status').textContent);
    if(i>=0)$('status').textContent=labels[$('locale').value].split('|')[i];
  }
  document.title=msg.heading;
  for(const [selector,key] of Object.entries({
    'h1':'heading','#resumeLocal':'resumeLocal','#entry>small:last-of-type':'device',
    '#entry h2':'emailHeading','#empty p':'empty','#extras':'extras',
    '#editor>small':'prefs','#conflict p:not([id])':'paused'
  }))document.querySelector(selector).textContent=msg[key];
  $('restoreBox').firstChild.nodeValue=msg.restore;
  $('restore').setAttribute('aria-label',msg.json);
  $('stock').parentNode.firstChild.nodeValue=msg.medals;
  $('locale').setAttribute('aria-label',msg.language);
  document.documentElement.lang=$('locale').value;
  trustWords=trustLabels[$('locale').value].split('|');
  $('trustText').textContent=trustWords[0];
  $('untrust').textContent=trustWords[1];
  panel=panels[$('locale').value].split('|');
  panelKeys.forEach((id,i)=>$(id).textContent=panel[i]);
  $('consent').nextSibling.nodeValue=' '+panel[13];
  document.querySelector('#work p').textContent=panel[20];
  document.querySelector('#conflict h2').textContent=panel[21];
  words=labels[$('locale').value].split('|');
  words[19]=googleText()[0];
  ['draftNotice','signup','resume','recover','resumeRecovery','invite','code','newPassword','confirm','cancel',
    null,null,null,null,null,'login','email','password','guest','google'].forEach((id,i)=>{
      if(!id)return;
      const el=$(id);
      if(el.tagName==='INPUT')el.parentNode.firstChild.nodeValue=words[i];
      else el.textContent=words[i];
    });
}
if(pages&&!pendingGoogle){
  let lang=localStorage.getItem('rain.hero.language.v1');
  if(!lang||lang==='auto'){
    lang=[...navigator.languages,navigator.language].map(t=>t.toLowerCase().split(/[-_]/)[0])
      .map(t=>t==='pt'?'pt-BR':t).find(t=>Object.hasOwn(messages,t))||'en';
  }
  if(Object.hasOwn(messages,lang))$('locale').value=lang;
}
$('locale').onchange=translate;
translate();
async function emailFlow(action){
  address=$('email').value.trim().toLowerCase();
  const password=$('password').value;
  $('password').value='';
  if(!address||!$('email').checkValidity()||(!pages&&!/^[a-z0-9.-]+@example\.com$/i.test(address)))throw Error();
  if(!signup&&['signup','resume'].includes(action))throw Error();
  if(action==='login'){
    if(!navigator.onLine)throw Error();
    revoke();
    const session=await auth('token?grant_type=password',{email:address,password});
    const state=await engine.connect(adapter(session.access_token,session.user.id));
    remember(session.user.id);
    token=session.access_token;mode='account';render();
    if(state==='pending')await sync();
    return;
  }
  if(action==='signup'||action==='recover')
    await auth(action,action==='signup'?{email:address,password}:{email:address});
  pending={signup:'signup',resume:'signup',recover:'recovery',resumeRecovery:'recovery',invite:'invite'}[action];
  $('purpose').textContent=words[{signup:2,recovery:4,invite:5}[pending]];
  $('newLabel').hidden=pending==='signup';
  view('verify',words[10]);
}
// Reject oversized or non-numeric pastes before maxlength can clip them.
$('code').addEventListener('paste',event=>{
  const input=event.currentTarget;
  const text=event.clipboardData?.getData('text')??'';
  if(!/^[0-9]+$/.test(text)||input.value.length-input.selectionEnd+input.selectionStart+text.length>10){
    event.preventDefault();
    input.value='';
    $('status').textContent=words[11];
  }
});
async function verify(){
  const recovery=pending!=='signup';
  const code=$('code').value,password=$('newPassword').value;
  $('code').value=$('newPassword').value='';
  if(!/^[0-9]{6,10}$/.test(code)||(recovery&&password.length<8))throw Error();
  const session=await auth('verify',{type:pending,email:address,token:code});
  if(!session.access_token)throw Error();
  try {
    if(session.user?.email!==address)throw Error();
    if(recovery)await request('auth/v1/user','PUT',{password},session.access_token);
  } finally {
    await auth('logout?scope=local',undefined,session.access_token);
  }
  home(words[{signup:12,recovery:13,invite:14}[pending]]);
}
const actions={
  google:beginGoogle,
  resumeLocal(){
    const saved=available();
    if(navigator.onLine||!saved||store.get(saved.id)?.owner!==saved.id)throw Error('locked');
    epoch=saved.epoch;
    engine.resumeLocal(saved.id);
    owner=saved.id;mode='account';render();
  },
  guest(){forget();mode='guest';render()},
  tracker(){
    if(mode==='guest')location.assign('../index.html');
    else openTracker();
  },
  extras:()=>download('appareil',JSON.stringify(extras())),
  draft:()=>download('brouillon',JSON.stringify(working())),
  discard(){closeFrame();render()},
  async rescue(){
    const drafts=await recovery();
    if(drafts.length)download('secours',JSON.stringify(drafts));
    else $('status').textContent=msg.noDraft;
  },
  async accept(){
    if(loadedProfile&&!frame.contentWindow.labLoaded)throw Error('invalid-profile');
    const {payload,local}=working();
    if(!payload.heroes?.length||!payload.squads?.length||!payload.resources)throw Error('invalid-profile');
    try {await stage(payload,local)}
    catch(e){
      if(!frame || (e.message!=='oversize' && e.name!=='QuotaExceededError'))throw e;
      await recovery({payload,local});
      $('status').textContent=msg.backup;
    }
  },
  login:()=>emailFlow('login'),signup:()=>emailFlow('signup'),recover:()=>emailFlow('recover'),
  invite:()=>emailFlow('invite'),resumeRecovery:()=>emailFlow('resumeRecovery'),
  resume:()=>emailFlow('resume'),confirm:verify,cancel:()=>home(),
  backup(){backedUp=JSON.stringify(guest());download('invite',backedUp)},
  blank:()=>stage(empty()),
  copy(){
    if(mode!=='account'||engine.snapshot()||!backedUp||!$('consent').checked)throw Error();
    if(JSON.stringify(guest())!==backedUp)throw Error();
    return stage(JSON.parse(backedUp));
  },
  save(){
    const stock=$('stock').valueAsNumber;
    if(!Number.isSafeInteger(stock)||stock<0)throw Error();
    return stage({...((mode==='guest')?guest():engine.snapshot().payload),stock});
  },
  sync,
  export:()=>download('local',mode==='guest'?JSON.stringify(guest()):engine.exportJSON()),
  remote:()=>download('distant',engine.exportJSON('remote')),
  untrust:()=>actions.logout(),
  async logout(){
    const previous=token;
    forget();home();
    if(previous)try{await auth('logout?scope=local',undefined,previous)}
    catch{$('status').textContent=msg.locked}
  }
};
async function run(action){
  if(busy)return;
  busy=true;document.body.dataset.ready='no';
  try {await navigator.locks.request('profile-lab',()=>{
    if(!current())throw Error('locked');
    return action();
  })}
  catch(e){
    if(e.message==='otp')$('status').textContent=words[11];
    else if(e.code==='UNAUTHORIZED'||e.message==='locked'||e.message==='identity-changed'){
      lockProfile(msg.expired);
    }else if(frame)$('status').textContent=msg.unsaved;
    else if(mode==='account'&&engine.snapshot()?.dirty)$('status').textContent=msg.waiting;
    else $('status').textContent=msg.failed;
  } finally {
    busy=false;document.body.dataset.ready='yes';
    $('copy').disabled=!backedUp||!$('consent').checked;
  }
}
// Explicit device-to-device copy only. Never post preferences or portrait data.
$('restore').onchange=()=>run(async()=>{
  const file=$('restore').files[0];
  $('restore').value='';
  if(!file||file.size>1200000||mode!=='account'||!current()||!engine.snapshot()||Object.keys(extras()).length)throw Error();
  const local=JSON.parse(await file.text());
  if(!local||Array.isArray(local)||typeof local!=='object')throw Error();
  for(const [k,v] of Object.entries(local)){
    if(!allowed(k)||typeof v!=='string')throw Error();
    if(k==='rain.hero.language.v1'&&!['auto','fr','en','es','it','de','pt-BR'].includes(v))throw Error();
    if(k==='lwpt-appearance-v1'&&!['premium','tactical'].includes(v))throw Error();
    if(k.startsWith('lwpt.guide.v1.')&&v!=='1')throw Error();
  }
  if(local['rain.hero.portraits.v1']){
    const pack=JSON.parse(local['rain.hero.portraits.v1']);
    // Reuse the real Tracker validator in a temporary, uncommitted editor.
    openTracker();
    try {
      await new Promise((resolve,reject)=>{
        const timer=setTimeout(reject,8000);
        frame.onload=()=>{clearTimeout(timer);resolve()};
      });
      frame.contentWindow.labPack(pack);
    }finally{closeFrame();render()}
  }
  if(!current()||Object.keys(extras()).length)throw Error();
  const old=engine.snapshot();
  if(old.conflict!==undefined)throw Error();
  store.replace(owner,old.generation,{...old,generation:old.generation+1,local});
  render();
});
for(const [id,action] of Object.entries(actions))$(id).onclick=()=>run(action);
$('consent').onchange=()=>{$('copy').disabled=!backedUp||!$('consent').checked};
document.body.dataset.ready='yes';
function lockProfile(message){
  // Never let a failed snapshot prevent locking or expose a download after logout.
  try {
    if(mode==='account' && frame && frame.contentWindow.labSnapshot){
      const draft=working();
      recovery(draft).catch(()=>{ $('status').textContent=msg.draftFailed; });
    }
  } finally {
    forget();
    home(message);
  }
}
function checkAccess(){
  if(!current())lockProfile(msg.closed);
  else if(mode==='account'&&!token&&navigator.onLine)lockProfile(trustWords[2]);
}
addEventListener('storage',checkAccess);
addEventListener('pageshow',checkAccess);
addEventListener('online',()=>{
  checkAccess();
  if(mode==='account'&&token)run(sync);
});
home();
if(returningGoogle){if(pendingGoogle)run(finishGoogle);else $('status').textContent=googleFailure()}
else if(!navigator.onLine&&available())run(actions.resumeLocal);
else if(!available())localStorage.removeItem(deviceKey);
