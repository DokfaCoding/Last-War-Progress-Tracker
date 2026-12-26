import {ProfileSync,checkPayload} from './engine.mjs';
const $=id=>document.getElementById(id);
if(!window.trackerProfiles?.key)throw Error('Accounts disabled');
const {api,base,pages,signup,google}=window.trackerProfiles;
const ns=pages?'lwpt.pages.':'lab.';
$('labNotice').hidden=pages;
$('google').hidden=!google;
$('signup').hidden=$('resume').hidden=!signup;
$('invite').hidden=pages&&signup;

// Supabase owns the upstream Google state. The app binds the single-use
// Supabase code to this tab by S256, the fixed return URI and an email digest.
const googlePath=base+'profiles/index.html', flowKey=pages?'lwpt.pages.pkce.v1':'tracker.pkce.v1';
const googleMessages={
 fr:['Continuer avec Google','Connexion Google refusée, annulée ou expirée. Vérifiez le compte invité et réessayez.','Retour Google. Ressaisissez la clé publiable et la même adresse invitée.'],
 en:['Continue with Google','Google sign-in declined, cancelled or expired. Check the invited account and retry.','Enter the publishable key and the same invited email again.'],
 es:['Continuar con Google','Acceso rechazado, cancelado o caducado. Comprueba la cuenta invitada y vuelve a intentarlo.','Introduce de nuevo la clave publicable y el mismo correo invitado.'],
 'pt-BR':['Continuar com Google','Acesso negado, cancelado ou expirado. Verifique a conta convidada e tente novamente.','Insira novamente a chave publicável e o mesmo e-mail convidado.'],
 it:['Continua con Google','Accesso negato, annullato o scaduto. Controlla il tuo account invitato e riprova.','Inserisci di nuovo la chiave pubblicabile e la stessa email invitata.'],
 de:['Weiter mit Google','Anmeldung abgelehnt, abgebrochen oder abgelaufen. Eingeladenes Konto prüfen und erneut versuchen.','Öffentlichen Schlüssel und dieselbe eingeladene E-Mail-Adresse erneut eingeben.']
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
const extras=()=>mode==='guest'?Object.fromEntries(Object.keys(localStorage).filter(allowed).map(k=>[k,localStorage.getItem(k)])):engine.snapshot()?.local??{};
const allowed=k=>['rain.hero.language.v1','lwpt-appearance-v1','rain.hero.portraits.v1'].includes(k)||k.startsWith('lwpt.guide.v1.');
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
    getItem:k=>buffer[k]??null,
    setItem(k,v){if(k===progressKey||allowed(k))buffer[k]=String(v)},
    removeItem(k){delete buffer[k]}
  });
  frame=document.createElement('iframe');
  frame.title='Tracker local';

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
function home(message='Choisis ton mode de jeu.'){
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
  $('title').textContent=signed&&!token?trustWords[2]:signed?'Mon compte':'Invité · cet appareil';
  $('restoreBox').hidden=!signed||!!conflict||!record||Object.keys(extras()).length>0;
  $('empty').hidden=!!record;
  $('editor').hidden=!record;
  $('stock').value=record?.payload.stock??'';
  $('sync').hidden=!signed||!token;
  $('tracker').disabled=conflict;
  $('conflict').hidden=!conflict;
  $('stock').disabled=$('save').disabled=$('sync').disabled=conflict;
  $('remote').hidden=!record?.conflict;
  const summary=p=>p?'Serveur de jeu '+(p.server??'—')+' · '+p.stock+' médailles':'absent';
  $('difference').textContent=conflict?'Ici : '+summary(record.payload)+' / En ligne : '+summary(record.conflict?.payload):'';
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
// Draft strings restricted to the isolated authentication flow.
const labels={
 fr:'Le code ne remplace pas le mot de passe.|Créer un compte|Confirmer mon adresse|Mot de passe oublié|Saisir un code de récupération|Accepter une invitation|Code reçu par e-mail|Nouveau mot de passe|Valider le code|Retour|Consulte ta boîte de réception.|Code invalide ou expiré.|Adresse confirmée.|Mot de passe remplacé.|Invitation acceptée.|Se connecter|Adresse e-mail|Mot de passe|Continuer en invité|Google · simulation locale',
 en:'The code does not replace your password.|Create account|Confirm my email|Forgot password|Enter recovery code|Accept invitation|Email code|New password|Verify code|Back|Check e-mail.|Invalid or expired code.|Email confirmed.|Password changed.|Invitation accepted.|Sign in|Email|Password|Continue as guest|Google · local simulation',
 es:'El código no sustituye la contraseña.|Crear cuenta|Confirmar correo|Olvidé mi contraseña|Introducir código de recuperación|Aceptar invitación|Código por correo|Nueva contraseña|Verificar código|Volver|Consulta e-mail.|Código incorrecto o caducado.|Correo confirmado.|Contraseña cambiada.|Invitación aceptada.|Iniciar sesión|Correo electrónico|Contraseña|Continuar como invitado|Google · simulación local',
 'pt-BR':'O código não substitui a senha.|Criar conta|Confirmar e-mail|Esqueci a senha|Inserir código de recuperação|Aceitar convite|Código por e-mail|Nova senha|Verificar código|Voltar|Confira o e-mail.|Código inválido ou expirado.|E-mail confirmado.|Senha alterada.|Convite aceito.|Entrar|E-mail|Senha|Continuar como convidado|Google · simulação local',
 it:'Il codice non sostituisce la password.|Crea account|Conferma email|Password dimenticata|Inserisci codice di recupero|Accetta invito|Codice via email|Nuova password|Verifica codice|Indietro|Controlla e-mail.|Codice non valido o scaduto.|Email confermata.|Password cambiata.|Invito accettato.|Accedi|Email|Password|Continua come ospite|Google · simulazione locale',
 de:'Der Code ersetzt das Passwort nicht.|Konto erstellen|E-Mail bestätigen|Passwort vergessen|Wiederherstellungscode eingeben|Einladung annehmen|Code aus der E-Mail|Neues Passwort|Code prüfen|Zurück|e-mail prüfen.|Code ungültig oder abgelaufen.|E-Mail bestätigt.|Passwort geändert.|Einladung angenommen.|Anmelden|E-Mail|Passwort|Als Gast fortfahren|Google · lokale Simulation'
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
let words;
function translate(){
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
    else $('status').textContent='Aucun brouillon hors limite pour ce profil.';
  },
  async accept(){
    if(loadedProfile&&!frame.contentWindow.labLoaded)throw Error('invalid-profile');
    const {payload,local}=working();
    if(!payload.heroes?.length||!payload.squads?.length||!payload.resources)throw Error('invalid-profile');
    try {await stage(payload,local)}
    catch(e){
      if(!frame || (e.message!=='oversize' && e.name!=='QuotaExceededError'))throw e;
      await recovery({payload,local});
      $('status').textContent='Copie de secours locale enregistrée. Limite dépassée, synchronisation suspendue pour ce brouillon.';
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
    catch{$('status').textContent='Profil verrouillé ici. Révocation distante non confirmée.'}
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
      lockProfile('Session expirée. Reconnecte-toi.');
    }else if(frame)$('status').textContent='Non enregistré. Exporte le brouillon avant de quitter.';
    else if(mode==='account'&&engine.snapshot()?.dirty)$('status').textContent='Copie locale en attente. Vérifie la connexion avant de synchroniser.';
    else $('status').textContent='Opération non confirmée. Vérifie la saisie ou la connexion.';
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
      recovery(draft).catch(()=>{ $('status').textContent='Échec de sauvegarde du brouillon.'; });
    }
  } finally {
    forget();
    home(message);
  }
}
function checkAccess(){
  if(!current())lockProfile('Session locale fermée.');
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
