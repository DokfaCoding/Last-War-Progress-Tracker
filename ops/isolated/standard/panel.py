"""Packaging overlays for the dedicated origin. Only invoked with --standard."""
import json

# Descriptive labels only. Do not expose provider errors or account existence.
copy={
'fr':['Compte facultatif. Utilise Google ou ton adresse e-mail et ton mot de passe.','Code à 8 chiffres','Saisis les 8 chiffres reçus par e-mail.','Trop de demandes. Patiente avant de réessayer.','Choisis un mot de passe de 8 caractères minimum.','Connexion impossible. Vérifie tes informations et réessaie.','Adresse confirmée. Connecte-toi avec ton mot de passe.'],
'en':['Accounts are optional. Use Google or your email and password.','8-digit code','Enter the 8 digits sent by email.','Too many requests. Wait before trying again.','Choose a password with at least 8 characters.','Could not sign in. Check your details and try again.','Email confirmed. Sign in with your password.'],
'es':['La cuenta es opcional. Usa Google o tu correo y contraseña.','Código de 8 dígitos','Introduce los 8 dígitos recibidos por correo.','Demasiadas solicitudes. Espera antes de volver a intentarlo.','Elige una contraseña de al menos 8 caracteres.','No se pudo iniciar sesión. Comprueba tus datos e inténtalo de nuevo.','Correo confirmado. Inicia sesión con tu contraseña.'],
'pt-BR':['A conta é opcional. Use o Google ou seu e-mail e senha.','Código de 8 dígitos','Digite os 8 dígitos recebidos por e-mail.','Muitas solicitações. Aguarde antes de tentar novamente.','Escolha uma senha com pelo menos 8 caracteres.','Não foi possível entrar. Confira seus dados e tente novamente.','E-mail confirmado. Entre com sua senha.'],
'it':["L’account è facoltativo. Usa Google oppure e-mail e password.",'Codice di 8 cifre','Inserisci le 8 cifre ricevute via e-mail.','Troppe richieste. Attendi prima di riprovare.','Scegli una password di almeno 8 caratteri.','Accesso non riuscito. Controlla i dati e riprova.','E-mail confermata. Accedi con la password.'],
'de':['Ein Konto ist freiwillig. Nutze Google oder deine E-Mail-Adresse und dein Passwort.','8-stelliger Code','Gib die 8 Ziffern aus der E-Mail ein.','Zu viele Anfragen. Warte vor dem nächsten Versuch.','Wähle ein Passwort mit mindestens 8 Zeichen.','Anmeldung fehlgeschlagen. Prüfe deine Angaben und versuche es erneut.','E-Mail-Adresse bestätigt. Melde dich mit deinem Passwort an.']
}
def prepare(app,panel,cfg,once,splice):
    cfg.write_text(once(cfg.read_text(),'signup:false, google:true, ownerPilot:true','signup:true, google:true, standard:true'))
    h=panel.read_text()
    h=once(h,'<button id="invite"></button>','')
    h=once(h,'<button id="google">Continuer avec Google</button>','')
    h=once(h,'<h2>Par e-mail</h2>','<button id="google" class="primary">Google</button><h2>Par e-mail</h2>')
    trust=h[h.index('<label><input id="trust"'):h.index('<button id="login"')]
    h=once(h,trust,'')
    h=once(h,'<button id="google"',trust+'<button id="google"')
    h=once(h,'minlength="6" maxlength="10" pattern="[0-9]{6,10}"','minlength="8" pattern="[0-9]{8}"')
    h=once(h,'id="code" inputmode','id="code" autocomplete="one-time-code" inputmode').replace('pattern="[0-9]{8}" autocomplete="one-time-code"','pattern="[0-9]{8}"')
    h=once(h,'<aside hidden id="labNotice">LABORATOIRE LOCAL · Données fictives</aside>','')
    h=once(h,'Comptes désactivés.','')
    panel.write_text(h)
    s=app.read_text()
    s=once(s,'!window.trackerProfiles?.ownerPilot || window.trackerProfiles.signup!==false','!window.trackerProfiles?.standard || window.trackerProfiles.signup!==true')
    s=once(s,"$('labNotice').hidden=pages;",'')
    s=once(s,"$('invite').hidden=pages&&signup;",'')
    s=once(s,"const googleFailure=()=>googleText()[1]+' ['+googleReason+']';","const googleFailure=()=>googleText()[1];")
    # No typed email required for Google. Bind the code to this tab, and verify
    # both Auth responses, the verified Google identity and the server UID.
    s=once(s,"  const email=canon($('email').value);","  $('email').value='';")
    s=once(s,"!email||!$('email').checkValidity()?'G03':","")
    s=once(s,'expected:await digest(verifier+email),','')
    s=once(s,'await digest(f.verifier+mail)!==f.expected||','')
    s=once(s,"if(!fresh(f)){googleReason='G10'", "if(!fresh(f)||!f.standard){googleReason='G10'")
    s=once(s,'{verifier,trusted:', '{verifier,standard:true,trusted:')
    s=once(s,'the fixed return URI and an email digest','the fixed return URI')
    s=splice(s,'  const ownerText=', '  words[19]=googleText()[0];',"""  const notes=publicCopy[$('locale').value];
  words[0]=notes[0];words[6]=notes[1];words[10]=notes[2];words[12]=notes[6];
""")
    s=once(s,'let words,msg;', 'const publicCopy='+json.dumps(copy,ensure_ascii=False)+';\nlet words,msg;')
    s=once(s,"'resumeRecovery','invite','code'", "'resumeRecovery',null,'code'")
    s=once(s,"  invite:()=>emailFlow('invite'),resumeRecovery:","  resumeRecovery:")
    s=once(s,"  if(!['login','recover','resumeRecovery','invite'].includes(action))throw Error();","""  if(!['login','signup','resume','recover','resumeRecovery'].includes(action))throw Error();
  if(action==='signup' && [...password].length<8)throw Error('short');
  if(action==='login' && !password)throw Error('invalid');""")
    s=splice(s,"  if(action==='recover')await auth(", "  $('newLabel').hidden=", """  if(action==='recover'||action==='signup'){
    if(!navigator.onLine)throw Error();
    if(Date.now()<nextMail)throw Error('rate');
    const result=await auth(action,action==='signup'?{email:address,password}:{email:address});
    if(result?.access_token){
      await auth('logout?scope=local',undefined,result.access_token);
      throw Error('confirmation-required');
    }
    nextMail=Date.now()+60000;
  }
  pending=action==='signup'||action==='resume'?'signup':'recovery';
  $('purpose').textContent=words[pending==='signup'?2:4];
""")
    s=once(s,'async function emailFlow(action){','let nextMail=0;\nasync function emailFlow(action){')
    s=once(s,'// Reject oversized or non-numeric pastes before maxlength can clip them.','// Keep OTP as a string. Never silently clip a paste or autofill.')
    s=once(s,'+text.length>10','+text.length>8')
    s=once(s,"if(!['invite','recovery'].includes(pending))throw Error();\n  const recovery=true;", "if(!['signup','recovery'].includes(pending))throw Error();\n  const recovery=pending==='recovery';")
    s=once(s,"if(!/^[0-9]{6,10}$/.test(code)||(recovery&&password.length<8))throw Error();","if(!/^[0-9]{8}$/.test(code))throw Error('otp');\n  if(recovery&&[...password].length<8)throw Error('short');")
    s=once(s,"if(session.user?.email!==address)throw Error();","if(canon(session.user?.email)!==address || !session.user?.email_confirmed_at || session.user.is_anonymous)throw Error();")
    s=once(s,"home(words[{signup:12,recovery:13,invite:14}[pending]]);","home(words[recovery?13:12]);")
    s=once(s,"    if(path==='auth/v1/verify' && data?.error_code==='otp_expired')", """    if(response.status===429)throw Error('rate');
    if(path==='auth/v1/token?grant_type=password')throw Error('invalid');
    if(path==='auth/v1/verify' && [400,401,403,422].includes(response.status))""")
    s=once(s,"    if(e.message==='otp')", """    if(['rate','short','invalid'].includes(e.message))
      $('status').textContent=publicCopy[$('locale').value][{rate:3,short:4,invalid:5}[e.message]];
    else if(e.message==='otp')""")
    app.write_text(s)
