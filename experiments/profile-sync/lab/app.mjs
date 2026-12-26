import {ProfileSync,checkPayload} from '../engine.mjs';
const $=id=>document.getElementById(id);
if(location.origin!=='http://127.0.0.1:4173'||!window.localLabKey)throw Error('Local lab only');
const api='http://127.0.0.1:54321/';
const guestKey='lab.guest';
const empty=()=>({version:1,heroes:[],stock:0});
const guestRecord=()=>JSON.parse(localStorage.getItem(guestKey)??'null');
const guest=()=>checkPayload(guestRecord()?.payload??guestRecord()??empty());
let loadedProfile=false;
let owner='',frame=null,buffer=null,extraWrite,guestGeneration=0;
const progressKey='rain.hero.progress.v1', resumeKey='lab.tab';
const extras=()=>mode==='guest'?guestRecord()?.local??{}:engine.snapshot()?.local??{};
const allowed=k=>['rain.hero.language.v1','lwpt-appearance-v1','rain.hero.portraits.v1'].includes(k)||k.startsWith('lwpt.guide.v1.');
// Append-only recovery copies, never transmitted to the REST adapter.
async function recovery(draft){
  const partition=mode==='guest'?'guest':'account.'+owner;
  return new Promise((resolve,reject)=>{
    const opening=indexedDB.open('lab.recovery',1);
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
function forget(){
  const prior=JSON.parse(sessionStorage.getItem(resumeKey)??'null');
  sessionStorage.removeItem(resumeKey);
  if(prior && localStorage.getItem('lab.epoch.'+prior.id)===prior.epoch)
    localStorage.removeItem('lab.epoch.'+prior.id);
  owner='';
  $('resumeLocal').hidden=true;
}
function available(){
  const saved=JSON.parse(sessionStorage.getItem(resumeKey)??'null');
  return saved?.epoch && localStorage.getItem('lab.epoch.'+saved.id)===saved.epoch &&
    store.get(saved.id)?.owner===saved.id?saved:null;
}
function remember(id){
  forget();
  owner=id;
  const epoch=crypto.randomUUID();
  localStorage.setItem('lab.epoch.'+id,epoch);
  sessionStorage.setItem(resumeKey,JSON.stringify({id,epoch}));
}
function current(){
  if(mode!=='account')return true;
  const saved=JSON.parse(sessionStorage.getItem(resumeKey)??'null');
  return saved?.id===owner && localStorage.getItem('lab.epoch.'+owner)===saved.epoch;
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
  frame.style='width:100%;height:68vh;border:0';
  frame.src='./tracker/index.html';
  $('mount').replaceChildren(frame);
  view('work','Brouillon local · aucune synchronisation avant validation.');
}
function working(){
  const payload=frame.contentWindow.labSnapshot();
  const local=Object.fromEntries(Object.entries(buffer).filter(([k])=>allowed(k)));
  if(local['rain.hero.portraits.v1'])frame.contentWindow.labPack(JSON.parse(local['rain.hero.portraits.v1']));
  return {payload,local};
}
const store={
  get(id){return JSON.parse(localStorage.getItem('lab.account.'+id)??'null')},
  replace(id,generation,next){
    if((this.get(id)?.generation??0)!==generation)throw Error();
    if(extraWrite!==undefined)next.local=extraWrite;
    localStorage.setItem('lab.account.'+id,JSON.stringify(next));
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
  $('resumeLocal').hidden=!available();
  view('entry',message);
}
async function request(path,method='GET',body,bearer='',signal){
  const response=await fetch(api+path,{method,redirect:'error',cache:'no-store',
    headers:{apikey:window.localLabKey,Authorization:'Bearer '+(bearer||window.localLabKey),
      'Content-Type':'application/json',Prefer:'return=representation'},
    body:JSON.stringify(body),signal:signal||AbortSignal.timeout(12000)});
  const raw=await response.text(),data=raw?JSON.parse(raw):null;
  if(!response.ok){
    if(path==='auth/v1/verify' && data?.error_code==='otp_expired')throw Error('otp');
    if(response.status===409 && ['PT409','23505'].includes(data?.code))return null;
    throw Object.assign(Error(),{code:response.status===401?'UNAUTHORIZED':'REJECTED'});
  }
  return data;
}
const auth=(path,body,bearer)=>request('auth/v1/'+path,'POST',body,bearer);
function adapter(access,expectedOwner){
  const table='rest/v1/sample_progress?select=user_id,revision::text,payload';
  const one=rows=>{
    if(rows===null||rows.length===0)return null;
    if(!Array.isArray(rows)||rows.length!==1)throw Error();
    return rows[0];
  };
  return {
    async verify(signal){
      const u=await request('auth/v1/user','GET',undefined,access,signal);
      if(!u.id||u.id!==expectedOwner||u.is_anonymous||!u.email_confirmed_at)throw Error();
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
  guestGeneration=guestRecord()?.generation??0;
  ticket=signed?engine.editTicket():null;
  $('title').textContent=signed?'Mon compte de test':'Invité · cet appareil';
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
  view('profile',!signed?'Profil local':conflict?'Conflit':!record?'Compte vide':record.dirty?'En attente de synchronisation':token?'Synchronisé':'Copie locale · reconnecte-toi pour synchroniser');
}
async function sync(){
  if(mode!=='account'||!token||frame)return;
  if(navigator.onLine)await engine.onOnline();
  render();
}
async function stage(value,local){
  if(mode==='guest'){
    if((guestRecord()?.generation??0)!==guestGeneration)throw Error('stale-tab');
    localStorage.setItem(guestKey,JSON.stringify({payload:checkPayload(value),
      generation:guestGeneration+1,local:local??extras()}));
  }else{
    extraWrite=local;
    try {engine.stage(value,ticket)}finally{extraWrite=undefined}
  }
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
 fr:'Texte provisoire · Le code ne remplace pas le mot de passe.|Créer un compte|Confirmer mon adresse|Mot de passe oublié|Saisir un code de récupération|Accepter une invitation|Code reçu par e-mail|Nouveau mot de passe|Valider le code|Retour|Consulte la boîte de test Mailpit.|Code invalide ou expiré.|Adresse confirmée.|Mot de passe remplacé.|Invitation acceptée.|Se connecter|Adresse e-mail|Mot de passe|Continuer en invité|Google · simulation locale',
 en:'Draft · The code does not replace your password.|Create account|Confirm my email|Forgot password|Enter recovery code|Accept invitation|Email code|New password|Verify code|Back|Check Mailpit.|Invalid or expired code.|Email confirmed.|Password changed.|Invitation accepted.|Sign in|Email|Password|Continue as guest|Google · local simulation',
 es:'Texto provisional · El código no sustituye la contraseña.|Crear cuenta|Confirmar correo|Olvidé mi contraseña|Introducir código de recuperación|Aceptar invitación|Código por correo|Nueva contraseña|Verificar código|Volver|Consulta Mailpit.|Código incorrecto o caducado.|Correo confirmado.|Contraseña cambiada.|Invitación aceptada.|Iniciar sesión|Correo electrónico|Contraseña|Continuar como invitado|Google · simulación local',
 'pt-BR':'Texto provisório · O código não substitui a senha.|Criar conta|Confirmar e-mail|Esqueci a senha|Inserir código de recuperação|Aceitar convite|Código por e-mail|Nova senha|Verificar código|Voltar|Confira o Mailpit.|Código inválido ou expirado.|E-mail confirmado.|Senha alterada.|Convite aceito.|Entrar|E-mail|Senha|Continuar como convidado|Google · simulação local',
 it:'Testo provvisorio · Il codice non sostituisce la password.|Crea account|Conferma email|Password dimenticata|Inserisci codice di recupero|Accetta invito|Codice via email|Nuova password|Verifica codice|Indietro|Controlla Mailpit.|Codice non valido o scaduto.|Email confermata.|Password cambiata.|Invito accettato.|Accedi|Email|Password|Continua come ospite|Google · simulazione locale',
 de:'Entwurf · Der Code ersetzt das Passwort nicht.|Konto erstellen|E-Mail bestätigen|Passwort vergessen|Wiederherstellungscode eingeben|Einladung annehmen|Code aus der E-Mail|Neues Passwort|Code prüfen|Zurück|Mailpit prüfen.|Code ungültig oder abgelaufen.|E-Mail bestätigt.|Passwort geändert.|Einladung angenommen.|Anmelden|E-Mail|Passwort|Als Gast fortfahren|Google · lokale Simulation'
};
let words;
function translate(){
  document.documentElement.lang=$('locale').value;
  words=labels[$('locale').value].split('|');
  ['draft','signup','resume','recover','resumeRecovery','invite','code','newPassword','confirm','cancel',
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
  if(!/^[a-z0-9.-]+@example\.com$/i.test(address))throw Error();
  if(action==='login'){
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
async function verify(){
  const recovery=pending!=='signup';
  const code=$('code').value,password=$('newPassword').value;
  $('code').value=$('newPassword').value='';
  if(!/^\d{6}$/.test(code)||(recovery&&password.length<8))throw Error();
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
  resumeLocal(){
    const saved=available();
    if(!saved)throw Error('locked');
    engine.resumeLocal(saved.id);
    owner=saved.id;mode='account';render();
  },
  guest(){forget();mode='guest';render()},
  tracker:openTracker,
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
  async google(){
    const options={provider:'google',options:{redirectTo:location.origin+'/lab/callback',scopes:'openid email profile'}};
    // No SDK, external navigation, token or session in the simulation.
    const simulation={signInWithOAuth({provider,options}){
      const target=new URL('auth/v1/authorize',api);
      target.search=new URLSearchParams({provider,redirect_to:options.redirectTo,scopes:options.scopes});
      return {data:{url:target.href},error:null};
    }};
    const {data}=await simulation.signInWithOAuth(options);
    if(new URL(data.url).searchParams.get('provider')!=='google')throw Error();
    home('Simulation Google terminée. Aucune connexion réelle.');
  },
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
      forget();home('Session expirée. Reconnecte-toi.');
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
addEventListener('storage',event=>{
  if(event.key?.startsWith('lab.epoch.')&&!current())home('Session locale fermée.');
});
navigator.serviceWorker.register('./cache.js');
addEventListener('online',()=>{if(mode==='account')run(sync)});
home();
