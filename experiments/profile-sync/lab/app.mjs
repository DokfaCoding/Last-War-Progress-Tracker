import {ProfileSync,checkPayload} from '../engine.mjs';
const $=id=>document.getElementById(id);
if(location.origin!=='http://127.0.0.1:4173'||!window.localLabKey)throw Error('Local lab only');
const api='http://127.0.0.1:54321/';
const guestKey='lab.guest';
const empty=()=>({version:1,heroes:[],stock:0});
const guest=()=>checkPayload(JSON.parse(localStorage.getItem(guestKey)??'null')??empty());
const store={
  get(id){return JSON.parse(localStorage.getItem('lab.account.'+id)??'null')},
  replace(id,generation,next){
    if((this.get(id)?.generation??0)!==generation)throw Error();
    localStorage.setItem('lab.account.'+id,JSON.stringify(next));
  }
};
const engine=new ProfileSync(store);
let mode='entry',token='',pending='',address='',ticket,backedUp=null,busy=false;
function view(id,text){
  for(const name of ['entry','verify','profile'])$(name).hidden=name!==id;
  $('status').textContent=text;
}
function home(message='Choisis ton mode de jeu.'){
  engine.logout();
  mode='entry'; token='';pending='';address='';ticket=null;backedUp=null;
  for(const id of ['password','code','newPassword','email','stock'])$(id).value='';
  $('consent').checked=false;
  $('copy').disabled=true;
  $('difference').textContent='';
  $('title').textContent='';
  view('entry',message);
}
async function request(path,method='GET',body,bearer='',signal){
  const response=await fetch(api+path,{method,redirect:'error',cache:'no-store',
    headers:{apikey:window.localLabKey,Authorization:'Bearer '+(bearer||window.localLabKey),
      'Content-Type':'application/json',Prefer:'return=representation'},
    body:JSON.stringify(body),signal:signal||AbortSignal.timeout(12000)});
  const raw=await response.text(),data=raw?JSON.parse(raw):null;
  if(!response.ok){
    if(response.status===409 && ['PT409','23505'].includes(data?.code))return null;
    throw Object.assign(Error(),{code:response.status===401?'UNAUTHORIZED':'REJECTED'});
  }
  return data;
}
const auth=(path,body,bearer)=>request('auth/v1/'+path,'POST',body,bearer);
function adapter(access){
  const table='rest/v1/sample_progress?select=user_id,revision::text,payload';
  const one=rows=>{
    if(rows===null||rows.length===0)return null;
    if(!Array.isArray(rows)||rows.length!==1)throw Error();
    return rows[0];
  };
  return {
    async verify(signal){
      const u=await request('auth/v1/user','GET',undefined,access,signal);
      if(!u.id||u.is_anonymous||!u.email_confirmed_at)throw Error();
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
  ticket=signed?engine.editTicket():null;
  $('title').textContent=signed?'Mon compte de test':'Invité · cet appareil';
  $('empty').hidden=!!record;
  $('editor').hidden=!record;
  $('stock').value=record?.payload.stock??'';
  $('sync').hidden=!signed;
  $('conflict').hidden=!conflict;
  $('stock').disabled=$('save').disabled=$('sync').disabled=conflict;
  $('remote').hidden=!record?.conflict;
  $('difference').textContent=conflict?'Ici : '+record.payload.stock+' · Serveur : '+(record.conflict?.payload.stock??'absent'):'';
  view('profile',!signed?'Profil local':conflict?'Conflit':!record?'Compte vide':record.dirty?'En attente de synchronisation':'Synchronisé');
}
async function sync(){
  if(mode!=='account')return;
  if(navigator.onLine)await engine.onOnline();
  render();
}
async function stage(value){
  if(mode==='guest')localStorage.setItem(guestKey,JSON.stringify(checkPayload(value)));
  else engine.stage(value,ticket);
  render();
  await sync();
}
function download(name,value){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([value],{type:'application/json'}));
  link.download=name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
async function emailFlow(action){
  address=$('email').value.trim();
  const password=$('password').value;
  $('password').value='';
  if(!/^[a-z0-9.-]+@example\.com$/i.test(address))throw Error();
  if(action==='login'){
    const session=await auth('token?grant_type=password',{email:address,password});
    const state=await engine.connect(adapter(session.access_token));
    token=session.access_token;mode='account';render();
    if(state==='pending')await sync();
    return;
  }
  if(action!=='resume')await auth(action,action==='signup'?{email:address,password}:{email:address});
  if(action==='resume')action='signup';
  pending=action;
  $('purpose').textContent=action==='signup'?'Confirmer mon adresse':'Réinitialiser mon accès';
  $('newLabel').hidden=action==='signup';
  view('verify','Consulte la boîte de test Mailpit.');
}
async function verify(){
  const recovery=pending==='recover';
  const code=$('code').value,password=$('newPassword').value;
  $('code').value=$('newPassword').value='';
  if(!/^\d{6}$/.test(code)||(recovery&&password.length<8))throw Error();
  const session=await auth('verify',{type:recovery?'recovery':'signup',email:address,token:code});
  try {
    if(recovery)await request('auth/v1/user','PUT',{password},session.access_token);
  } finally {
    await auth('logout?scope=local',undefined,session.access_token);
  }
  home(recovery?'Mot de passe remplacé.':'Adresse confirmée.');
}
const actions={
  guest(){mode='guest';render()},
  login:()=>emailFlow('login'),signup:()=>emailFlow('signup'),recover:()=>emailFlow('recover'),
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
    home();
    if(previous)try{await auth('logout?scope=local',undefined,previous)}
    catch{$('status').textContent='Profil verrouillé ici. Révocation distante non confirmée.'}
  }
};
async function run(action){
  if(busy)return;
  busy=true;document.body.dataset.ready='no';
  try {await navigator.locks.request('profile-lab',action)}
  catch(e){
    if(e.code==='UNAUTHORIZED'||e.message==='locked')home('Session expirée. Reconnecte-toi.');
    else if(mode==='account'&&engine.snapshot()?.dirty)$('status').textContent='Copie locale en attente. Vérifie la connexion avant de synchroniser.';
    else $('status').textContent='Opération non confirmée. Vérifie la saisie ou la connexion.';
  } finally {
    busy=false;document.body.dataset.ready='yes';
    $('copy').disabled=!backedUp||!$('consent').checked;
  }
}
for(const [id,action] of Object.entries(actions))$(id).onclick=()=>run(action);
$('consent').onchange=()=>{$('copy').disabled=!backedUp||!$('consent').checked};
document.body.dataset.ready='yes';
addEventListener('online',()=>{if(mode==='account')run(sync)});
home();
