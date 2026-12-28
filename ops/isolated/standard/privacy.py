"""Static notice, no scripts, tracking or remote contact form."""
from html import escape
copy={
'fr':('Confidentialité et mentions','Vérification Cloudflare en cours','Vérification interrompue, expirée ou indisponible. Vérifie ta connexion et réessaie.','Annuler',"""Brouillon • Outil indépendant non officiel, sans affiliation avec l’éditeur de Last War. Responsable, hébergeur légal, bases juridiques, transferts et durées à valider avant ouverture.
GitHub Pages sert le site et peut traiter des données techniques comme l’adresse IP. En invité, progression, préférences et portraits restent dans le navigateur. Le cache permet le hors-ligne. Garde tes exports JSON privés.
Le compte facultatif utilise Supabase pour ton adresse, ton identifiant, tes sessions et ta progression synchronisée. Brevo transmet les codes par e-mail et peut réécrire l’expéditeur. Les réponses vont à l’adresse dédiée ci-dessous. Avec Google, Supabase reçoit l’identité, l’adresse et les informations de profil autorisées. La copie de l’invité vers un compte vide nécessite ton accord. Sur appareil de confiance, le profil reste accessible hors ligne.
La lecture des captures est locale. Aucun envoi de contribution OCR dans cette version. Tout partage manuel est volontaire. Certaines illustrations peuvent contacter des hébergeurs externes. Aucun module publicitaire intégré. Si activé, Cloudflare Turnstile analyse des signaux techniques contre les abus lors des demandes par e-mail.
Accès, rectification ou suppression • Exporter le JSON puis contacter le responsable depuis l’adresse du compte à l’adresse ci-dessous. Préciser la demande, sans code ni mot de passe. Une suppression cloud ne retire pas les copies locales ni les exports. Réclamation possible auprès de l’autorité compétente."""),
'en':('Privacy and legal notice','Cloudflare verification in progress','Verification cancelled, expired or unavailable. Check your connection and retry.','Cancel',"""Draft • Unofficial independent tool, unaffiliated with the Last War publisher. Controller, legal hosting details, lawful bases, transfers and retention periods require approval before launch.
GitHub Pages serves the site and may process technical data such as IP addresses. Guest progress, preferences and portraits stay in your browser. Cache enables offline use. Keep JSON exports private.
Optional accounts use Supabase for email, ID, sessions and synced progress. Brevo delivers email codes and may rewrite the sender. Replies go to the dedicated address below. With Google, Supabase receives authorized identity, email and profile information. Copying guest data to an empty account requires consent. Trusted devices keep offline access.
Screenshot recognition runs locally. This build sends no OCR contributions. Manual sharing is voluntary. Some images may contact external hosts. No advertising module is integrated. If enabled, Cloudflare Turnstile processes technical signals to prevent abuse during email requests.
Access, correction or deletion • Export JSON then contact the controller from your account address at the address below. Specify your request without passwords or codes. Cloud deletion leaves local copies and exports intact. You may complain to the competent authority."""),
'es':('Privacidad y aviso legal','Verificación de Cloudflare en curso','Verificación cancelada, caducada o no disponible. Comprueba tu conexión e inténtalo de nuevo.','Cancelar',"""Borrador • Herramienta independiente no oficial, sin afiliación con el editor de Last War. Pendientes de validar el responsable, alojamiento legal, bases jurídicas, transferencias y plazos de conservación.
GitHub Pages sirve el sitio y puede tratar datos técnicos como la IP. En modo invitado, el progreso, las preferencias y los retratos quedan en el navegador. La caché permite trabajar sin conexión. Protege tus archivos JSON.
La cuenta opcional usa Supabase para correo, identificador, sesiones y progreso sincronizado. Brevo envía códigos por correo y puede cambiar el remitente. Las respuestas llegan a la dirección de abajo. Con Google, Supabase recibe identidad, correo y perfil autorizados. Copiar el invitado a una cuenta vacía requiere consentimiento. Un dispositivo de confianza conserva el acceso sin conexión.
El OCR es local. No se envían contribuciones OCR. Compartir manualmente es voluntario. Algunas imágenes usan servidores externos. Sin módulo publicitario integrado. Si se activa, Cloudflare Turnstile analiza señales técnicas contra abusos en las solicitudes por correo.
Acceso, rectificación o supresión • Exporta el JSON y escribe al responsable desde el correo de la cuenta a la dirección indicada abajo. No envíes códigos ni contraseñas. Borrar la copia en la nube no elimina datos locales ni exportaciones. Puedes reclamar ante la autoridad competente."""),
'pt-BR':('Privacidade e aviso legal','Verificação da Cloudflare em andamento','Verificação cancelada, expirada ou indisponível. Confira a conexão e tente novamente.','Cancelar',"""Rascunho • Ferramenta independente não oficial, sem vínculo com a editora de Last War. Responsável, dados legais da hospedagem, bases legais, transferências e prazos de retenção ainda precisam de validação.
O GitHub Pages hospeda o site e pode tratar dados técnicos como IP. Como visitante, progresso, preferências e retratos ficam no navegador. O cache permite o uso offline. Proteja seus arquivos JSON.
A conta opcional usa Supabase para e-mail, identificador, sessões e progresso sincronizado. A Brevo envia os códigos e pode alterar o remetente. As respostas vão para o endereço abaixo. Com Google, o Supabase recebe identidade, e-mail e perfil autorizados. Copiar o visitante para uma conta vazia exige consentimento. Um aparelho confiável mantém o acesso offline.
OCR local, sem envio de contribuições OCR. Compartilhar manualmente é opcional. Algumas imagens usam servidores externos. Sem módulo de publicidade integrado. Se ativado, o Cloudflare Turnstile analisa sinais técnicos contra abusos em solicitações por e-mail.
Acesso, correção ou exclusão • Exporte o JSON e escreva ao responsável pelo e-mail da conta para o endereço abaixo. Não envie códigos ou senhas. Excluir na nuvem não apaga cópias locais nem exportações. É possível reclamar à autoridade competente."""),
'it':('Privacy e note legali','Verifica Cloudflare in corso','Verifica annullata, scaduta o non disponibile. Controlla la connessione e riprova.','Annulla',"""Bozza • Strumento indipendente non ufficiale, non affiliato all’editore di Last War. Da confermare titolare, dati legali dell’hosting, basi giuridiche, trasferimenti e tempi di conservazione.
GitHub Pages ospita il sito e può trattare dati tecnici come l’IP. In modalità ospite progressi, preferenze e ritratti restano nel browser. La cache consente l’uso offline. Proteggi i file JSON.
L’account facoltativo usa Supabase per e-mail, identificativo, sessioni e progressi sincronizzati. Brevo invia i codici e può riscrivere il mittente. Le risposte arrivano all’indirizzo qui sotto. Con Google, Supabase riceve identità, e-mail e profilo autorizzati. Copiare l’ospite su un account vuoto richiede consenso. I dispositivi attendibili mantengono l’accesso offline.
OCR locale, senza invio di contributi OCR. La condivisione manuale è volontaria. Alcune immagini usano server esterni. Nessun modulo pubblicitario integrato. Se attivo, Cloudflare Turnstile analizza segnali tecnici contro gli abusi nelle richieste via e-mail.
Accesso, rettifica o cancellazione • Esporta il JSON e scrivi al titolare dall’e-mail dell’account all’indirizzo qui sotto. Non inviare codici o password. La cancellazione nel cloud lascia intatte copie locali ed esportazioni. Puoi rivolgerti all’autorità competente."""),
'de':('Datenschutz und Impressum','Cloudflare-Prüfung läuft','Prüfung abgebrochen, abgelaufen oder nicht verfügbar. Verbindung prüfen und erneut versuchen.','Abbrechen',"""Entwurf • Unabhängiges, inoffizielles Werkzeug ohne Verbindung zum Herausgeber von Last War. Verantwortliche, Anbieterangaben, Rechtsgrundlagen, Übermittlungen und Speicherfristen sind noch zu bestätigen.
GitHub Pages stellt die Website bereit und kann technische Daten wie IP-Adressen verarbeiten. Gastfortschritt, Einstellungen und Porträts bleiben im Browser. Der Cache ermöglicht die Offline-Nutzung. JSON-Exporte privat aufbewahren.
Das optionale Konto nutzt Supabase für E-Mail, Kennung, Sitzungen und synchronisierten Fortschritt. Brevo versendet Codes und kann den Absender ändern. Antworten gehen an die unten stehende Adresse. Bei Google erhält Supabase freigegebene Identitäts-, E-Mail- und Profildaten. Die Übernahme in ein leeres Konto erfordert Zustimmung. Vertrauenswürdige Geräte behalten Offline-Zugriff.
Lokale OCR ohne Versand von OCR-Beiträgen. Manuelles Teilen ist freiwillig. Einzelne Bilder nutzen externe Server. Kein integriertes Werbemodul. Falls aktiviert, prüft Cloudflare Turnstile technische Signale bei E-Mail-Anfragen zum Schutz vor Missbrauch.
Auskunft, Berichtigung oder Löschung • JSON exportieren und vom Konto aus per E-Mail an die unten stehende Adresse schreiben. Keine Codes oder Passwörter senden. Lokale Kopien und Exporte bleiben nach Löschung in der Cloud erhalten. Beschwerde bei der zuständigen Behörde möglich.""")}
def notice(root,panel):
    style='.privacyLink{display:none;color:#92e5ff;background:#102133;padding:10px;text-align:center;overflow-wrap:anywhere}'+''.join(f'html:lang({k}) .notice-{k}{{display:block}}' for k in copy)
    links=''.join(f'<a class="privacyLink notice-{k}" href="/privacy.html#{k}" target="_blank" rel="noopener noreferrer">{v[0]}</a>' for k,v in copy.items())
    for p,tag in [(panel,'<main>'),(root/'index.html','</header>')]:
        s=p.read_text()
        assert tag in s
        p.write_text(s.replace('</style>',style+'</style>',1).replace(tag,tag+links,1))
    nav=' '.join(f'<a href="#{k}">{k}</a>' for k in copy)
    text="""<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>Last War Progress Tracker · Confidentialité / Privacy</title><style>body{background:#101d2a;color:#eff6ff;font:1rem/1.6 system-ui;max-width:42rem;margin:auto;padding:1rem;overflow-wrap:anywhere}a{color:#92e5ff;padding:.5rem;display:inline-block}section{display:none}section:target,body:not(:has(:target)) #fr{display:block}</style>"""
    contact='lastwar.progress.tracker@gmail.com'
    mail=f'<p><a href="mailto:{contact}">{contact}</a></p>'
    (root/'privacy.html').write_text(text+'<nav>'+nav+'</nav>'+''.join(f'<section id="{k}" lang="{k}"><h1>{v[0]}</h1>'+''.join('<p>'+escape(line)+'</p>' for line in v[4].splitlines())+mail+f'<a href="/">Last War Progress Tracker</a></section>' for k,v in copy.items()))

SITE='0x4AAAAAAHFnRtB1lXZWWl5t'
def prepare(root,panel,app,once,test,owner):
    assert not (test and owner)
    import json
    notice(root,panel)
    # Only the local
    # harness may exercise the documented public dummy sitekey.
    site='1x00000000000000000000AA' if test else SITE if owner else ''
    html=once(panel.read_text(),'<button id="login"',"""<div id="anti" hidden><div role="status" id="antiText"></div><div id="challenge"></div><button type="button" id="stopCheck"></button></div><button id="login" """)
    s=app.read_text()
    if site:
        for path in ['profiles/','index.html']:
            extra=' https://challenges.cloudflare.com'
            s=once(s,path+';',path+extra+';')
            html=once(html,path+';',path+extra+';')
    panel.write_text(html)
    guard="""const siteKey=SITEKEY;
const guardCopy=COPY;
const checkWords=()=>guardCopy[$('locale').value]||guardCopy.fr;
function verifyHuman(){
  return new Promise((resolve,reject)=>{
    let closed=false,widget,script;
    const box=$('anti'),cancel=$('stopCheck'),previous=document.activeElement;
    const done=value=>{
      if(closed)return;
      closed=true;
      clearTimeout(timer);
      window.removeEventListener('offline',fail);
      cancel.onclick=null;
      try{if(widget!==undefined)window.turnstile.remove(widget)}catch{}
      $('challenge').replaceChildren();box.hidden=true;
      previous?.focus();
      if(navigator.onLine && typeof value==='string' && value && value.length<=2048)resolve(value);
      else reject(Error('challenge'));
    };
    const fail=()=>{done(null);return true};
    const timer=setTimeout(fail,120000);
    const render=()=>{
      if(closed)return;
      try{
        window.turnstile.ready(()=>{
          if(closed)return;
          try{
            widget=window.turnstile.render('#challenge',{sitekey:siteKey,size:'compact',language:$('locale').value,
              callback:done,'expired-callback':fail,'timeout-callback':fail,'error-callback':fail,
              'response-field':false,retry:'never'});
          }catch{fail()}
        });
      }catch{fail()}
    };
    $('antiText').textContent=checkWords()[0];cancel.textContent=checkWords()[2];
    box.hidden=false;cancel.onclick=fail;cancel.focus();
    window.addEventListener('offline',fail,{once:true});
    if(!navigator.onLine)return fail();
    if(window.turnstile)return render();
    script=document.createElement('script');
    script.referrerPolicy='no-referrer';
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onerror=()=>{script.remove();fail()};script.onload=render;
    document.head.append(script);
  });
}
async function auth(path,body,bearer){
  if(siteKey && ['signup','recover','token?grant_type=password'].includes(path)){
    const answer=await verifyHuman();
    body={...body,gotrue_meta_security:{captcha_token:answer}};
  }
  return request('auth/v1/'+path,'POST',body,bearer);
}""".replace('SITEKEY',json.dumps(site)).replace('COPY',json.dumps({k:v[1:4] for k,v in copy.items()},ensure_ascii=False))
    s=once(s,"const auth=(path,body,bearer)=>request('auth/v1/'+path,'POST',body,bearer);",guard)
    s=once(s,"if(['rate','short','invalid'].includes(e.message))","if(e.message==='challenge')$('status').textContent=checkWords()[1];\n    else if(['rate','short','invalid'].includes(e.message))")
    s=once(s,"    if(response.status===429)", "    if(data?.error_code==='captcha_failed'||data?.code==='captcha_failed')throw Error('challenge');\n    if(response.status===429)")
    s=once(s,"function translate(){" ,"""function translate(){
  if(!$('anti').hidden){$('antiText').textContent=checkWords()[0];$('stopCheck').textContent=checkWords()[2]}""")
    app.write_text(s)
