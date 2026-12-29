// A manual reset is a UTC instant. A change of display zone never moves a boundary.
const serverCalendar = (() => {
  const day = 86400000, slot = 'lwpt.manual-calendar.v1';
  function valid(entry){
    if(!entry || !/^[1-7]$/.test(entry.season) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(entry.time))return false;
    const date = s=>typeof s==='string' && /^[1-9]\d{3}-\d\d-\d\d$/.test(s) &&
      Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0,10)===s;
    return ['season','time','start','pre'].every(k=>typeof entry[k]==='string') &&
      date(entry.start) && (entry.pre==='' || (date(entry.pre) && entry.pre<entry.start));
  }
  function calculate(entry,now){
    if(!valid(entry)||!Number.isFinite(now))throw RangeError('calendar');
    const at=date=>Date.parse(date+'T'+entry.time+':00Z');
    const start=at(entry.start), pre=entry.pre?at(entry.pre):null;
    const first=pre??start;
    function position(t){
      if(t<first)return null;
      const phase=t<start?'pre':'season';
      const n=Math.floor((t-(phase==='pre'?pre:start))/day);
      return {phase,day:n+1,week:Math.floor(n/7)+1};
    }
    const current=position(now);
    const anchor=first+Math.max(0,Math.floor((now-first)/day)-2)*day;
    return {current,start,pre,rows:Array.from({length:7},(_,i)=>{
      const time=anchor+i*day;
      return {...position(time),time,status:time>now?'future':time+day<=now?'past':'now'};
    })};
  }
  if(typeof document==='undefined')return {calculate,valid};
  const strings={
    title:['Calendrier manuel','Manual calendar','Calendario manual','Calendário manual','Calendario manuale','Manueller Kalender'],
    need:['Indique le serveur ci-dessus pour commencer.','Enter your server above to begin.','Indica tu servidor arriba para empezar.','Informe o servidor acima para começar.','Inserisci il server sopra per iniziare.','Trage oben deinen Server ein.'],
    start:['Début de saison','Season start','Inicio de temporada','Início da temporada','Inizio stagione','Saisonbeginn'],
    pre:['Pré-saison','Preseason','Pretemporada','Pré-temporada','Prestagione','Vorsaison'],
    optional:['facultatif','optional','opcional','opcional','facoltativo','optional'],
    time:['Reset quotidien','Daily reset','Reinicio diario','Reinício diário','Reset giornaliero','Täglicher Reset'],
    display:['Affichage','Display','Mostrar en','Exibição','Visualizza in','Anzeige'],
    save:['Enregistrer les dates','Save dates','Guardar fechas','Salvar datas','Salva date','Daten speichern'],
    clear:['Retirer ces dates','Remove dates','Quitar fechas','Remover datas','Rimuovi date','Daten entfernen'],
    confirm:['Retirer les dates de ce serveur ?','Remove dates for this server?','¿Quitar las fechas de este servidor?','Remover as datas deste servidor?','Rimuovere le date di questo server?','Daten für diesen Server entfernen?'],
    none:['Aucune date renseignée','No dates entered','Sin fechas','Sem datas','Nessuna data','Keine Daten eingetragen'],
    invalid:['Vérifie les dates et l’heure. La pré-saison doit commencer avant la saison.','Check dates and time. Preseason must start before the season.','Revisa las fechas y la hora. La pretemporada debe empezar antes.','Confira as datas e a hora. A pré-temporada deve começar antes.','Controlla le date e l’ora. La prestagione deve iniziare prima.','Prüfe Datum und Uhrzeit. Die Vorsaison muss früher beginnen.'],
    error:['Enregistrement indisponible ou modifié ailleurs. Rouvre les réglages.','Storage unavailable or changed elsewhere. Reopen settings.','Datos no disponibles o modificados. Vuelve a abrir los ajustes.','Dados indisponíveis ou alterados. Reabra as configurações.','Dati non disponibili o modificati. Riapri le impostazioni.','Speicher nicht verfügbar oder geändert. Einstellungen erneut öffnen.'],
    now:['En cours','Current','Actual','Atual','In corso','Aktuell'],
    future:['À venir','Upcoming','Próximo','A seguir','In arrivo','Demnächst'],
    past:['Passé','Past','Pasado','Passado','Passato','Vergangen'],
    week:['Semaine','Week','Semana','Semana','Settimana','Woche'],
    local:['Une saison par serveur sur ce navigateur, hors JSON et synchronisation.','One season per server in this browser, outside JSON and sync.','Una temporada por servidor en este navegador, fuera del JSON y la sincronización.','Uma temporada por servidor neste navegador, fora do JSON e da sincronização.','Una stagione per server in questo browser, esclusa da JSON e sincronizzazione.','Eine Saison je Server in diesem Browser, ohne JSON-Export oder Synchronisierung.'],
    session:['Aperçu temporaire dans ce panneau, perdu à la fermeture.','Temporary preview in this panel, lost when closed.','Vista temporal en este panel, se pierde al cerrar.','Prévia temporária neste painel, perdida ao fechar.','Anteprima temporanea, persa alla chiusura del pannello.','Temporäre Vorschau bis zum Schließen dieses Bereichs.'],
    preview:['Calculer','Calculate','Calcular','Calcular','Calcola','Berechnen'],
    note:['Dates manuelles, sans effet sur la progression. Aucune fin de saison déduite.','Manual dates do not affect progress. No season end is inferred.','Fechas manuales sin efecto en el progreso. No se calcula el fin de temporada.','Datas manuais sem efeito no progresso. O fim da temporada não é calculado.','Date manuali senza effetti sui progressi. Nessuna fine stagione dedotta.','Manuelle Daten ändern den Fortschritt nicht. Kein berechnetes Saisonende.'],
    first:['Choisis la saison à suivre indépendamment de ta progression.','Choose the season to track independently of your progress.','Elige la temporada sin cambiar tu progreso.','Escolha a temporada sem alterar o progresso.','Scegli la stagione senza cambiare i progressi.','Wähle die Saison unabhängig von deinem Fortschritt.'],
    second:['Saisis les dates connues en UTC. Les deux débuts utilisent la même heure de reset.','Enter known UTC dates. Both starts use the same reset time.','Introduce fechas conocidas en UTC. Ambos inicios usan la misma hora de reinicio.','Informe as datas conhecidas em UTC. Ambos os inícios usam o mesmo horário de reinício.','Inserisci date note in UTC. Entrambi gli inizi usano la stessa ora di reset.','Trage bekannte UTC-Daten ein. Beide Phasen beginnen zur selben Reset-Uhrzeit.'],
    third:['Chaque phase commence au jour 1. Le fuseau change seulement les dates affichées.','Each phase starts on day 1. The zone only changes displayed dates.','Cada fase empieza el día 1. La zona solo cambia las fechas mostradas.','Cada fase começa no dia 1. O fuso altera apenas as datas exibidas.','Ogni fase inizia al giorno 1. Il fuso cambia solo le date visualizzate.','Jede Phase beginnt mit Tag 1. Die Zeitzone ändert nur die Anzeige.'],
    edit:['Modifier les dates','Edit dates','Editar fechas','Editar datas','Modifica date','Daten bearbeiten']
  };
  const framed=self!==top;
  let session=null;
  const read=()=>framed?session:localStorage.getItem(slot);
  function record(raw){
    const map=JSON.parse(raw??'{}');
    if(!map||Array.isArray(map)||typeof map!=='object'||Object.keys(map).some(k=>!/^[1-9]\d{0,4}$/.test(k)||!valid(map[k])))throw Error();
    return map;
  }
  class Calendar extends HTMLElement{
    connectedCallback(){
      const root=this.shadowRoot||this.attachShadow({mode:'open'});
      const server=state.server;
      const lang=['fr','en','es','pt-BR','it','de'].indexOf(language);
      const l=k=>strings[k][lang], q=s=>root.querySelector(s);
      const device=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
      const zone=framed?'session':'local';
      root.innerHTML=`<style>
        :host{display:block;margin:12px 0;min-width:0;line-height:1.4}
        *{box-sizing:border-box}
        article{padding:14px;border:1px solid #32516a;border-radius:16px;color:#ecf5ff;background:#102235;font:14px/1.45 system-ui;overflow-wrap:anywhere}
        header,.bar,li{display:flex;align-items:center;gap:8px;justify-content:space-between}
        h2{font-size:17px;margin:0}small,label,p{color:#bdcfe2;font-size:13px}
        button,select,input,summary{font:inherit;min-height:44px;border:1px solid #45617b;color:#f3faff;background:#172f47;padding:8px;border-radius:10px;cursor:pointer}
        button{font-weight:650}button:first-child{background:#82ead1;color:#102235}
        #help{width:44px;flex:none;border-radius:50%;font-size:18px;color:#82ead1}
        :focus-visible{outline:3px solid #ffcd67;outline-offset:2px}
        label{display:block;min-width:0;margin-top:9px}
        select,input{width:100%;min-width:0;display:block;color-scheme:dark;font-size:16px;margin-top:3px}
        .pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .bar{margin-top:12px;flex-wrap:wrap}
        summary{color:#83ead3;margin-top:10px}details[open] summary{display:none}
        ul{list-style:none;padding:0;margin:10px 0 0}
        li{border-top:1px solid #33485b;padding:9px 3px;font-size:13px}
        li.now,.current{color:#83ead3;background:#153c46}
        li.past{color:#b5c6d8}
        li span{text-align:right}
        .current{padding:10px;border-radius:10px;font-size:16px;font-weight:bold}
        #alert{color:#ffd486}dialog{max-width:min(92vw,390px);border:1px solid #51718b;background:#102235;color:white;border-radius:16px}
        dialog::backdrop{background:#030913bb}dialog b{color:#83ead3}
        @media(max-width:360px){.pair{grid-template-columns:1fr}}
      </style><article>
        <header><h2>${l('title')}${server?' · #'+Number(server):''}</h2>
        <button id="help" aria-label="${l('title')} ?" aria-haspopup="dialog">?</button></header>
        <dialog aria-labelledby="how"><h2 id="how">${l('title')}</h2>
        ${['first','second','third'].map((k,i)=>`<p><b>${i+1} · </b>${l(k)}</p>`).join('')}
        <button autofocus>${esc(tr('Fermer'))}</button></dialog>
        <small>${l(zone)}</small><div id="alert" role="alert"></div>
        <div id="content"></div></article>`;
      const dialog=q('dialog');
      q('#help').onclick=()=>dialog.showModal();
      q('dialog button').onclick=()=>dialog.close();
      if(!Number.isInteger(server)||server<1||server>99999){q('#content').textContent=l('need');return}
      const error=()=>q('#alert').textContent=l('error');
      let raw,entry;
      try{raw=read();entry=record(raw)[server]}catch{return error()}
      q('#content').innerHTML=`<p>${l('note')}</p>
        <details><summary>${l('edit')}</summary><form>
          <div class="pair"><label>${esc(tr('Saison'))}<select required id="season"><option value="">—</option>
          ${Array.from({length:7},(_,i)=>'<option value="'+(i+1)+'">S'+(i+1)+'</option>').join('')}</select></label>
          <label>${l('time')} · UTC<input type="time" id="time" required value="02:00"></label></div>
          <label>${l('start')} · UTC<input type="date" required id="start"></label>
          <label>${l('pre')} · UTC (${l('optional')})<input type="date" id="pre"></label>
          <div class="bar"><button type="submit">${l(framed?'preview':'save')}</button>
          <button type="button" id="cancel">${esc(tr('Annuler'))}</button><button type="button" id="remove">${l('clear')}</button></div></form>
        </details>
        <label id="zoneLabel">${l('display')}<select id="zone"><option>UTC</option></select></label>
        <div id="status" role="status"></div><ul></ul>`;
      if(device!=='UTC')q('#zone').add(new Option(device,device));
      const fields=['season','time','start','pre'];
      const draw=()=>{
        q('#cancel').hidden=q('#remove').hidden=q('#zoneLabel').hidden=!entry;
        if(!entry){q('#status').textContent=l('none');q('ul').replaceChildren();return}
        const fmt=new Intl.DateTimeFormat(language,{dateStyle:'medium',timeStyle:'short',timeZone:q('#zone').value});
        const {current,start,pre,rows}=calculate(entry,Date.now());
        const phase=r=>(r.phase==='pre'?l('pre')+' ':'')+'S'+entry.season;
        const position=r=>l('week')+' '+r.week+' · '+esc(tr('Jour'))+' '+r.day;
        q('#status').innerHTML=`<p class="current">${current?phase(current)+'<br>'+position(current):l('future')+' · '+phase(rows[0])}</p>
          ${pre?l('pre')+' · '+fmt.format(pre)+'<br>':''}${l('start')} · ${fmt.format(start)}`;
        q('ul').innerHTML=rows.map(r=>`<li class="${r.status}"><div>${l(r.status)}<br>${fmt.format(r.time)}</div><span>${phase(r)}<br>${position(r)}</span></li>`).join('');
      };
      function reset(){
        q('form').reset();
        if(entry)for(const k of fields)q('#'+k).value=entry[k];
        q('details').open=!entry;
        draw();
      }
      function write(value){
        try{
          if(raw!==read())return error();
          const map=record(raw);
          if(value)map[server]=value;
          else delete map[server];
          const next=Object.keys(map).length?JSON.stringify(map):null;
          if(framed)session=next;
          else if(next)localStorage.setItem(slot,next);
          else localStorage.removeItem(slot);
          raw=next;entry=value;
        }catch{return error()}
        q('#alert').textContent='';
        reset();
        q(value?'summary':'#season').focus();
      }
      q('form').onsubmit=e=>{
        e.preventDefault();
        const item=Object.fromEntries(fields.map(k=>[k,q('#'+k).value]));
        if(!valid(item)){q('#alert').textContent=l('invalid');return}
        write(item);
      };
      q('#cancel').onclick=()=>{q('#alert').textContent='';reset();q('summary').focus()};
      q('#remove').onclick=()=>{if(confirm(l('confirm')))write(null)};
      q('#zone').onchange=draw;
      reset();
      this.refresh=()=>{
        try{if(raw!==read())return error()}catch{return error()}
        draw();
      };
      // Align with the minute boundary, including after a device resumes.
      const schedule=()=>{
        this.timer=setTimeout(()=>{this.refresh();schedule()},60000-Date.now()%60000);
      };
      schedule();
      document.addEventListener('visibilitychange',this.refresh);
    }
    disconnectedCallback(){
      clearTimeout(this.timer);
      if(this.refresh)document.removeEventListener('visibilitychange',this.refresh);
    }
  }
  customElements.define('server-calendar',Calendar);
  return {slot};
})();
