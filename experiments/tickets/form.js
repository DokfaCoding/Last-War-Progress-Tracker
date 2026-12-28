// Mounted only by the local harness. No endpoint, SDK, tracking or persistence.
(() => {
  if (location.hostname !== '127.0.0.1' || self !== top) return;
  const strings = {
    fr:'Test local · Données fictives uniquement|Signaler un bug|Proposer une idée|Titre|Description ou étapes pour reproduire|Facultatif|Module|Version|Appareil|Ordinateur|Je consens à transmettre ces champs à la boîte privée pour analyse. Aucun identifiant, contact, lien, code ou export. Pas de réponse automatique.|Tester l’envoi|Hors ligne. Rien envoyé.|Enregistrement non confirmé. Vérifiez les champs et la connexion.|Reçu de test|Vérification en cours',
    en:'Local test · Synthetic data only|Report a bug|Suggest an idea|Title|Description or steps to reproduce|Optional|Module|Version|Device|Computer|I agree to send these fields to the private inbox for review. No IDs, contact details, links, codes or exports. No automatic reply.|Test submission|Offline. Nothing sent.|Save unconfirmed. Check fields and connection.|Test receipt|Checking',
    es:'Prueba local · Solo datos ficticios|Informar de un error|Proponer una idea|Título|Descripción o pasos para reproducirlo|Opcional|Módulo|Versión|Dispositivo|Ordenador|Acepto enviar estos campos al buzón privado para su revisión. Sin identificadores, contactos, enlaces, códigos ni exportaciones. Sin respuesta automática.|Probar envío|Sin conexión. Nada enviado.|Registro sin confirmar. Revisa los campos y la conexión.|Recibo de prueba|Verificando',
    'pt-BR':'Teste local · Apenas dados fictícios|Relatar erro|Sugerir uma ideia|Título|Descrição ou passos para reproduzir|Opcional|Módulo|Versão|Dispositivo|Computador|Concordo em enviar estes campos à caixa privada para análise. Sem identificadores, contatos, links, códigos ou exportações. Sem resposta automática.|Testar envio|Offline. Nada enviado.|Registro não confirmado. Confira os campos e a conexão.|Recibo de teste|Verificando',
    it:'Test locale · Solo dati fittizi|Segnala un errore|Proponi un’idea|Titolo|Descrizione o passaggi per riprodurlo|Facoltativo|Modulo|Versione|Dispositivo|Computer|Acconsento a inviare questi campi alla casella privata per la valutazione. Niente identificativi, contatti, link, codici o esportazioni. Nessuna risposta automatica.|Prova invio|Offline. Nessun invio.|Registrazione non confermata. Controlla i campi e la connessione.|Ricevuta di prova|Verifica in corso',
    de:'Lokaler Test · Nur fiktive Daten|Fehler melden|Idee vorschlagen|Titel|Beschreibung oder Schritte zum Nachstellen|Optional|Modul|Version|Gerät|Computer|Ich stimme der Übermittlung dieser Felder an das private Postfach zur Prüfung zu. Keine Kennungen, Kontaktdaten, Links, Codes oder Exporte. Keine automatische Antwort.|Versand testen|Offline. Nichts gesendet.|Speicherung unbestätigt. Felder und Verbindung prüfen.|Testbeleg|Prüfung läuft'
  };
  const dialog = document.querySelector('#contactDialog');
  const box = document.createElement('details');
  box.id = 'ticketLab';
  dialog.append(box);
  let language;
  function mount() {
    if (language === document.documentElement.lang) return;
    language = document.documentElement.lang;
    const s = (strings[language] || strings.en).split('|');
    // Static labels only. Values never interpolated into markup.
    box.innerHTML = `<summary>${s[1]} / ${s[2]}</summary><form>
      <strong>${s[0]}</strong>
      <label><input type="radio" name="kind" value="bug" checked> ${s[1]}</label>
      <label><input type="radio" name="kind" value="idea"> ${s[2]}</label>
      <label>${s[3]} (3–80)<input name="title" required minlength="3" maxlength="80"></label>
      <label>${s[4]} (10–1200)<textarea rows="4" name="description" required minlength="10" maxlength="1200"></textarea></label>
      <label>${s[6]} · ${s[5]}<select name="module"><option value="">—</option><option>VS</option><option>OCR</option><option>Drone</option><option>PWA</option></select></label>
      <label>${s[7]} · ${s[5]}<input name="version" maxlength="11" placeholder="1.16.8" pattern="[0-9]{1,3}([.][0-9]{1,3}){2}"></label>
      <label>${s[8]} · ${s[5]}<select name="device"><option value="">—</option><option>Android</option><option>iOS</option><option value="Desktop">${s[9]}</option></select></label>
      <label><input type="checkbox" name="consent" required> ${s[10]}</label>
      <button type="submit">${s[11]}</button><output role="status"></output></form>`;
    const f = box.querySelector('form'), b = f.querySelector('button'), out = f.querySelector('output');
    f.style.cssText = 'display:grid;gap:12px;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;text-align:start';
    for (const el of f.querySelectorAll('textarea,select,input:not([type])'))
      el.style.cssText = 'display:block;width:100%;box-sizing:border-box;font-size:16px';
    f.oninput = () => { out.textContent = ''; };
    f.onsubmit = async e => {
      e.preventDefault();
      if (b.disabled) return;
      if (!navigator.onLine) { out.textContent = s[12]; return; }
      const body = Object.fromEntries(new FormData(f));
      body.consent = f.elements.consent.checked;
      for (const el of f.elements) el.disabled = true;
      out.textContent = s[15];
      let timer;
      try {
        const id = await Promise.race([window.ticketLabSubmit(body),
          new Promise(resolve => { timer = setTimeout(resolve,12000); })]);
        if (typeof id !== 'string' || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)) throw Error();
        f.reset();
        out.textContent = s[14]+' '+id;
      } catch { out.textContent = s[13]; }
      finally { clearTimeout(timer); for (const el of f.elements) el.disabled = false; }
    };
  }
  new MutationObserver(mount).observe(dialog,{attributes:true,attributeFilter:['open']});
  mount();
})();
