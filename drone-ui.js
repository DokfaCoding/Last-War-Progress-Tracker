/* Mobile-first Drone UI for the tracker. Runs alongside the existing calculators. */
let droneSection="level",droneComponentDraft=null,droneOcrBusy=false,droneOcrMessage="",droneChipFaction=null,droneChipRarity="legendary",droneChipPosition="top";
const droneComponentOrder=["radar","thermal_imaging","turbo_engine","fuel_cell","external_armor","airborne_missile"];
const droneLabels={radar:"Radar",turbo_engine:"Moteur turbo",external_armor:"Armure externe",thermal_imaging:"Imagerie thermique",fuel_cell:"Cellule combustible",airborne_missile:"Missile aéroporté"},
 droneFactions={tank:"Tank",aircraft:"Aviation",missile:"Missile"},
 dronePositionNames={top:"Attaque",center:"Mouvement initial",left:"Interférence",right:"Défense"};
const droneT=x=>esc(tr(x));
Object.assign(translations.en,{"Composants entièrement reconnus":"Fully recognized components","Sélectionner les relevés complets":"Select complete readings","Boost de combat":"Combat Boost",
 "Niveau du drone":"Drone level","Composants de drone":"Drone components","Puces de compétence":"Skill chips","Matériel de Puce Basique":"Basic Chip Material",
 "Radar":"Radar","Moteur turbo":"Turbo engine","Armure externe":"External armor","Imagerie thermique":"Thermal imaging","Cellule combustible":"Fuel cell","Missile aéroporté":"Airborne missile",
 "Attaque":"Attack","Mouvement initial":"Initial move","Interférence":"Interference","Défense":"Defense","Haut":"Top","Milieu":"Center","Gauche":"Left","Droite":"Right",
 "Relevé de composants":"Component reading","Ajouter un relevé":"Add a reading","Importer une capture des composants (bêta)":"Import component screenshot (beta)","Date du relevé":"Reading date",
 "Équivalent composants niv. 1":"Level 1 component equivalent","Restant jusqu’au niveau suivant":"Remaining to next level","Restant jusqu’au prochain palier":"Remaining to next milestone",
 "Estimation d’après les relevés":"Estimate from recorded progress","Pas encore assez de relevés":"Not enough readings yet","Niveau maximal":"Maximum level",
 "Niveau actuel":"Current level","Progression (%)":"Progress (%)","Points de recherche exacts (facultatif)":"Exact research points (optional)",
 "Coche uniquement les composants que tu as vérifiés. Les autres restent inchangés.":"Select only the components you have checked. The others stay unchanged.",
 "Vérifie les niveaux et pourcentages avant de valider.":"Review levels and percentages before confirming.","Enregistrer le relevé":"Save reading",
 "Capture attendue : onglet Composants du Drone, avec les six icônes visibles.":"Expected screenshot: Drone Components tab, all six icons visible.",
 "Les points exacts sont facultatifs. Les pourcentages affichés donnent une estimation, non un coût exact.":"Exact points are optional. Displayed percentages provide an estimate, not an exact cost.",
 "Le total restant n’inclut pas les composants non fusionnés en réserve.":"Remaining total excludes spare, unfused components.",
 "Réserve les coffres de choix au missile aéroporté jusqu’à son maximum.":"Reserve choice chests for the airborne missile until maxed.",
 "Le délai apparaît après au moins deux relevés exploitables espacés de 14 jours ; il dépend du rythme réellement observé, sans garantie.":"An ETA appears after at least two usable readings 14 days apart; it reflects observed progress, not a guarantee.",
 "Lecture terminée : vérifie les valeurs reconnues.":"Scan finished: review recognized values.","Écran non reconnu ou lecture incomplète. Utilise la capture du drone avec les six composants, ou la saisie manuelle.":"Screen not recognized or incomplete reading. Use the drone screenshot with all six components, or enter manually.",
 "Enregistrement impossible : vérifie la date, les niveaux, les points et les pourcentages.":"Could not save: check date, levels, points and percentages.",
 "Relevé enregistré":"Reading saved","Progression enregistrée":"Recorded progress","Enregistrer les valeurs actuelles":"Save current values","Valeurs enregistrées":"Saved values",
 "Disponibilité des puces":"Chip availability","Disponibles":"Available","Pas encore débloquées":"Not yet unlocked",
 "Déblocage au jour 82 de l’après-saison.":"Unlocks on day 82 of the off-season.","Priorité des factions par escouade":"Squad faction priority","Auto (composition)":"Auto (composition)",
 "Progression équilibrée":"Balanced progression","T1 niveau 40 en priorité":"T1 level 40 first","Ordre de progression des puces":"Chip progression order",
 "Puce non acquise":"Chip not acquired","Acquise, sans étoile (niv. 0)":"Acquired, no star (Lv. 0)","Exemplaires identiques en réserve":"Identical spare copies","Exemplaires nécessaires":"Required copies",
 "Puce SSR":"SSR chip","Puce UR":"UR chip","Puces SSR temporaires":"Temporary SSR chips","Utiliser les UR dès leur acquisition. La SSR gauche de T1 peut rester utile uniquement pour les codes DPS sans dégâts subis.":"Use UR chips when acquired. The T1 left SSR may remain useful only in DPS-only codes with no damage taken.",
 "Fabriquer une UR : 800 matériaux premium.":"Crafting a UR: 800 premium materials.","Fabriquer une SSR : 400 matériaux basiques.":"Crafting an SSR: 400 basic materials.",
 "Matériaux et coffres disponibles":"Available materials and chests","Enregistrer les stocks":"Save stocks","Les coffres aléatoires ne sont pas comptés comme des puces au choix.":"Random chests are not counted as choice chips.",
 "Choix ciblés uniquement pour l’équipe prioritaire.":"Targeted investments only for the priority team.","Toutes les puces de niveau 8 doivent être atteintes individuellement.":"All four chips must individually reach level 8.",
 "Choisir la faction de l’escouade":"Choose the squad faction","Renseigner les niveaux UR":"Enter UR levels","Acquérir la puce":"Acquire chip","Puce à améliorer":"Chip to upgrade","Objectif stratégique":"Strategic target","Étape suivante":"Next step","Coût en doublons":"Duplicate cost","En réserve":"In reserve","Exemplaires manquants":"Missing copies",
 "Si tout est fabriqué":"If all are crafted","Si tout est obtenu via les coffres de choix":"If all are obtained from choice chests","Après utilisation des coffres de choix disponibles":"After using available choice chests",
 "Le bonus de matériaux obtenu à l’ouverture des coffres n’est pas anticipé dans cette estimation.":"Materials gained when opening chests are not anticipated in this estimate.",
 "Pas de dépense automatique : actualise les niveaux et les stocks après l’amélioration.":"No automatic spending: update levels and stocks after upgrading.",
 "Objectifs UR terminés":"UR goals complete","Renseigne la disponibilité des puces.":"Enter chip availability.","Débloquer les puces avant de planifier.":"Unlock chips before planning.",
 "Complète les quatre niveaux UR de cette faction, même si certaines puces ne sont pas acquises.":"Complete all four UR levels for this faction, even if some chips are not acquired.",
 "Choisis une faction distincte pour cette escouade.":"Choose a distinct faction for this squad.","Consulter les puces":"View chips",
 "Sélectionner un niveau":"Select level","Ressources non renseignées : pas d’estimation de financement.":"Resources not entered: no funding estimate.",
 "Choix de puces légendaires":"Legendary chip choices","Enregistrer la puce":"Save chip","Choisir une puce":"Choose a chip","Niveau non renseigné":"Level not entered",
 "SSR : suivi descriptif, sans ordre d’investissement automatique.":"SSR: descriptive tracking, without automatic investment order.",
 "Atteint avec les ressources indiquées":"Reachable with entered resources","Réserve à compléter":"More resources needed","Progression approximative":"Approximate progress",
 "Les valeurs intermédiaires de statistiques ne sont pas calculées.":"Intermediate stat values are not calculated.",
 "Sélectionner tous les composants":"Select all components","Saisie manuelle":"Manual entry","Lecture en cours…":"Reading…","jours":"days","Pas de changement de stock sans validation.":"Stocks do not change without confirmation.",
 "Coût brut, hors composants en réserve.":"Gross cost, excluding spare components.","Délai non estimable avant le niveau 8.":"ETA unavailable before level 8."
});
function droneModel(){return LWDrone.clean(state.resources.droneProgress)}
function droneSaveModel(d){const old=state.resources.droneProgress;state.resources.droneProgress=LWDrone.clean(d);if(!save()){if(old===undefined)delete state.resources.droneProgress;else state.resources.droneProgress=old;return false}return true}
function droneRead(n){return n===""||n==null?null:Number(n)}
function droneOpt(items,v){return items.map(([value,label])=>'<option value="'+esc(value)+'" '+(String(value)===String(v??"")?"selected":"")+'>'+label+'</option>').join("")}
function droneInput(id,label,value,min,max,attrs=""){return '<label>'+droneT(label)+'<input type="number" inputmode="numeric" id="'+id+'" min="'+min+'" max="'+max+'" step="1" value="'+esc(value??"")+'" '+attrs+'></label>'}
function droneIcon(kind,row,col){
 const cols=kind==="component"?4:8,rows=kind==="component"?6:3;return '<span aria-hidden="true" class="drone-art '+kind+'" style="--sprite-x:'+col/(cols-1)*100+'%;--sprite-y:'+row/(rows-1)*100+'%"><span></span></span>'
}
function droneComponentIcon(id,level){const m=LWDroneData.components.find(x=>x.id===id);return droneIcon("component",m.atlas_row,level>=8?3:level>=5?2:level>=3?1:0)}
function droneChipIcon(f,r,p){const m=LWDroneData.chips.find(x=>x.id===LWDrone.chipId(f,r,p));return droneIcon("chip",m.atlas_row,m.atlas_column)}
function droneAssets(){
 if(!document.head||document.getElementById("droneStyles"))return;
 const s=document.createElement("style");s.id="droneStyles";s.textContent=
 '.drone-switch{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:0 0 12px}.drone-switch button,.drone-faction-switch button{white-space:normal;line-height:1.15;min-height:44px}.drone-switch .active,.drone-faction-switch .active{border-color:#65c8ff;background:#18364b;color:#e8f7ff;box-shadow:inset 0 -2px #65c8ff}.drone-component-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.drone-component-card{border:1px solid #35495e;border-radius:12px;padding:12px;min-width:0;background:#172534;display:flex;flex-direction:column;gap:8px}.drone-component-card .drone-card-head{display:flex;gap:8px;align-items:center;min-height:52px}.drone-component-card .drone-card-head b{font-size:.87rem;overflow-wrap:anywhere;line-height:1.2}.drone-art{display:inline-block;width:48px;height:48px;flex:none;border-radius:8px;overflow:hidden;vertical-align:middle;border:1px solid #708094;background:#171e29}.drone-art>span{display:block;width:100%;height:100%;background-repeat:no-repeat;background-position:var(--sprite-x) var(--sprite-y)}.drone-art.component>span{background-image:url('+LWDroneData.componentAtlas+');background-size:400% 600%;transform:scale(1.24)}.drone-art.chip>span{background-image:url('+LWDroneData.chipAtlas+');background-size:800% 300%}.drone-component-card .drone-progress-line{display:flex;align-items:center;justify-content:space-between;font-size:.95rem;gap:4px}.drone-progress-track{height:8px;background:#0b1521;border-radius:6px;overflow:hidden;position:relative}.drone-progress-track>span{height:100%;background:linear-gradient(90deg,#35a9dd,#77d5fa);display:block}.drone-progress-track::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0,transparent calc(20% - 1px),#192737 calc(20% - 1px),#192737 20%)}.drone-component-card .muted{font-size:.77rem;line-height:1.3}.drone-component-card strong{font-variant-numeric:tabular-nums}.drone-edit-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.drone-edit-item{border:1px solid #405065;padding:9px;border-radius:8px;min-width:0}.drone-edit-item label{display:block;min-width:0}.drone-edit-item label[for]{margin:0}.drone-edit-item label>input[type=checkbox]{width:auto;margin-right:5px}.drone-edit-item input[type=number],.drone-edit-item select{box-sizing:border-box;width:100%;max-width:100%;min-width:0}.drone-faction-switch{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0}.drone-chip-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-areas:"blank top blank2" "left center right";gap:7px;max-width:440px;margin:12px auto}.drone-chip-button{display:flex;flex-direction:column;gap:4px;align-items:center;min-width:0;padding:7px 3px;text-align:center;border-radius:12px;min-height:112px;background:#172534;border:1px solid #405a74}.drone-chip-button .drone-art{width:53px;height:53px}.drone-chip-button.active{border:2px solid #7acffe;background:#20384c}.drone-chip-button.recommended{box-shadow:0 0 0 2px #e4b85c}.drone-chip-button small{font-size:.76rem;line-height:1.2;overflow-wrap:anywhere}.drone-chip-button b{font-size:.85rem}.drone-chip-edit{padding:10px;border:1px solid #435b72;border-radius:10px}.drone-chip-edit .drone-art{width:44px;height:44px}.drone-note{font-size:.84rem;line-height:1.4}.drone-stock-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.drone-recommendation{border-left:3px solid #e8c36c;padding:10px 12px;margin:8px 0;background:#182b3c;border-radius:7px}.drone-recommendation .drone-art{width:44px;height:44px}.drone-results{display:grid;gap:4px}.drone-results span{display:flex;justify-content:space-between;gap:6px;align-items:baseline}.drone-results b{white-space:nowrap}.drone-results small{line-height:1.3}@media(min-width:740px){.drone-switch{grid-template-columns:repeat(4,minmax(0,1fr))}.drone-component-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.drone-edit-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}';
 s.textContent+=".drone-results b{white-space:normal;text-align:right;overflow-wrap:anywhere;max-width:60%}"; document.head.appendChild(s)
}
function droneDays(r){if(!r)return "—";const f=n=>n>365?((n/365).toFixed(1).replace(".",language==="fr"?",":"."))+(language==="fr"?" an(s)":" yr"):fmt(n)+" "+tr("jours");return r.minDays===r.maxDays?f(r.minDays):f(r.minDays)+" – "+f(r.maxDays)}
function droneRemaining(r,exact){return (exact?"":"≈ ")+fmt(r.estimate)}
function droneComponentCard(id,d){
 const r=LWDrone.latest(d,id),q=LWDrone.progress(r),et=LWDrone.eta(d.history[id]),known=r?.level!=null,level=r?.level;
 const p=level>=8&&level<12?(r.percent??(r.points!=null?Math.floor(r.points/LWDrone.need(level)*100):null)):null;
 let h='<article class="drone-component-card"><div class="drone-card-head">'+droneComponentIcon(id,level??1)+'<b>'+droneT(droneLabels[id])+'</b></div><div class="drone-progress-line"><strong>'+(known?(language==="fr"?"Niv. ":"Lv. ")+level:droneT("Non renseigné"))+'</strong>'+(p!=null?'<b>'+p+' %</b>':"")+'</div>';
 if(level===12)h+='<small class="ok">'+droneT("Niveau maximal")+'</small>';
 else if(q){
  if(p!=null)h+='<div class="drone-progress-track" aria-label="'+p+' %"><span style="width:'+p+'%"></span></div>';
  if(level>=8)h+='<small>'+droneT("Prochain palier")+' · '+q.next+' %</small><strong>'+droneRemaining(q.milestone,q.exact)+'</strong>';
  h+='<small>'+droneT("Restant jusqu’au niveau suivant")+'</small><strong>'+droneRemaining(q.remaining,q.exact)+'</strong><small class="muted">'+droneT("Équivalent composants niv. 1")+'</small>';
  if(et)h+='<small>'+droneT("Estimation d’après les relevés")+'</small><strong>'+droneDays(et.level)+'</strong>'+(q.next<100?'<small>'+q.next+' % · '+droneDays(et.milestone)+'</small>':"");
  else h+='<small class="muted">'+droneT(level<8?"Délai non estimable avant le niveau 8.":"Pas encore assez de relevés")+'</small>';
 }else if(known&&level>=8)h+='<small class="muted">'+droneT("Progression (%)")+' — '+droneT("Non renseigné")+'</small>';
 if(r)h+='<small class="muted">'+esc(resourceWeekLabel(r.date))+'</small>';
 return h+'</article>'
}
function droneDraftStart(d){
 const rows={};for(const id of LWDrone.ids){const a=LWDrone.latest(d,id);rows[id]={level:a?.level??null,percent:a?.percent??null,points:a?.points??null,use:false}}
 droneComponentDraft={date:localDayKey(new Date()),rows,ocr:false};droneOcrMessage=""
}
function droneComponentEditor(){
 const d=droneComponentDraft;if(!d)return "";
 const fields=droneComponentOrder.map(id=>{const r=d.rows[id]||{use:false,level:null,percent:null,points:null},n=LWDrone.need(r.level),research=r.level>=8&&r.level<12;
 return '<div class="drone-edit-item" data-drone-edit="'+id+'"><label><input type="checkbox" data-drone-read-use="'+id+'" '+(r.use?"checked":"")+'> '+droneComponentIcon(id,r.level??1)+' '+droneT(droneLabels[id])+'</label>'+
 droneInput("drone-edit-"+id+"-level","Niveau actuel",r.level,1,12,'data-drone-read="'+id+':level"')+
 droneInput("drone-edit-"+id+"-pct","Progression (%)",r.percent,0,99,'data-drone-read="'+id+':percent" '+(!research?"disabled":""))+
 droneInput("drone-edit-"+id+"-points","Points de recherche exacts (facultatif)",r.points,0,n==null?0:n-1,'data-drone-read="'+id+':points" '+(!research?"disabled":""))+
 (research?'<small> / '+fmt(n)+'</small>':"")+'</div>'}).join("");
 return '<section class="panel"><h3>'+droneT("Relevé de composants")+'</h3>'+(d.ocr?'<p class="drone-note">'+Object.values(d.rows).filter(droneComponentComplete).length+'/6 · '+droneT("Composants entièrement reconnus")+'</p>':"")+'<label>'+droneT("Date du relevé")+'<input type="date" id="droneReadingDate" min="2000-01-01" max="'+localDayKey(new Date())+'" value="'+esc(d.date)+'"></label><p class="drone-note">'+droneT(d.ocr?"Vérifie les niveaux et pourcentages avant de valider.":"Coche uniquement les composants que tu as vérifiés. Les autres restent inchangés.")+'</p><button type="button" id="droneSelectAll">'+droneT("Sélectionner les relevés complets")+'</button><div class="drone-edit-grid">'+fields+'</div><p class="drone-note">'+droneT("Les points exacts sont facultatifs. Les pourcentages affichés donnent une estimation, non un coût exact.")+'</p><div class="row"><button id="droneReadingSave" class="primary">'+droneT("Enregistrer le relevé")+'</button><button id="droneReadingCancel">'+droneT("Annuler")+'</button></div></section>'
}
function droneComponentsPanel(){
 const d=droneModel();return '<section class="panel"><div class="row between"><h3>'+droneT("Composants de drone")+'</h3><button id="droneReadingStart" '+(droneOcrBusy?"disabled":"")+'>'+droneT("Ajouter un relevé")+'</button></div><label>'+droneT("Importer une capture des composants (bêta)")+'<input id="droneComponentOCR" type="file" accept="image/*" '+(droneOcrBusy?"disabled":"")+'></label><small>'+droneT("Capture attendue : onglet Composants du Drone, avec les six icônes visibles.")+'</small><p id="droneOcrStatus" role="status">'+esc(droneOcrMessage?tr(droneOcrMessage):"")+'</p><div class="drone-component-grid">'+droneComponentOrder.map(id=>droneComponentCard(id,d)).join("")+'</div><p class="drone-note">'+droneT("Le total restant n’inclut pas les composants non fusionnés en réserve.")+' '+droneT("Les points exacts sont facultatifs. Les pourcentages affichés donnent une estimation, non un coût exact.")+'</p><p class="drone-note">'+droneT("Le délai apparaît après au moins deux relevés exploitables espacés de 14 jours ; il dépend du rythme réellement observé, sans garantie.")+'</p><p class="ok">'+droneT("Réserve les coffres de choix au missile aéroporté jusqu’à son maximum.")+'</p></section>'+droneComponentEditor()
}
function droneAutoFaction(i){
 const q=state.squads[i-1];if(!q)return null;
 const profile=LWStrategy?.composition(q.slots);if(profile?.f)return profile.f==="air"?"aircraft":profile.f;
 const counts={tank:0,aircraft:0,missile:0};for(const id of q.slots||[]){const f=catalog[id]?.[1];const k=f==="Tank"?"tank":f==="Aviation"?"aircraft":f==="Missile"?"missile":null;if(k)counts[k]++}
 const most=Object.entries(counts).sort((a,b)=>b[1]-a[1]);if(most[0][1]>=3&&most[0][1]>most[1][1])return most[0][0];
 if(most.every(x=>x[1]===0))return Object.keys(droneFactions).find(k=>droneFactions[k]===q.name)||null;
 return null
}
function droneFactionOrder(d){return [1,2,3].map(i=>d.overrides[i]||droneAutoFaction(i))}
function droneChipRecommendation(){const d=droneModel(),r=LWDrone.nextChip(d,droneFactionOrder(d));return {...r,kind:"droneChip"}}
function droneChipLevelName(v){return v===null?droneT("Niveau non renseigné"):v===-1?droneT("Puce non acquise"):v===0?droneT("Acquise, sans étoile (niv. 0)"):(language==="fr"?"Niv. ":"Lv. ")+v}
let droneChipDraft=null,droneChipOcrBusy=false,droneChipOcrMessage="";
Object.assign(translations.en,{
 "Importer les puces (OCR, bêta)":"Import chips (OCR, beta)",
 "Capture de Puce de Compétence avec les étoiles visibles. Plusieurs captures peuvent être sélectionnées ensemble.":"Screenshot of Skill Chips with stars visible. Multiple screenshots can be selected together.",
 "Saisie groupée des puces":"Bulk chip entry",
 "Vérifier les puces avant de valider":"Review chips before confirming",
 "Niveaux reconnus":"Recognized levels",
 "Aucun niveau reconnu. Vérifie la capture ou complète la saisie groupée.":"No levels recognized. Check the screenshot or complete the bulk entry.",
 "Les puces non sélectionnées et les exemplaires en réserve restent inchangés.":"Unselected chips and spare copies stay unchanged.",
 "Valeurs contradictoires : choisis le bon niveau.":"Conflicting readings: choose the correct level.",
 "Enregistrer les puces sélectionnées":"Save selected chips",
 "Puces enregistrées":"Chips saved",
 "Au moins une puce valide doit être sélectionnée.":"Select at least one valid chip.",
 "Capture non lue":"Unread screenshot",
 "Niveau déjà enregistré":"Saved level",
 "Puce non reconnue":"Chip not recognized",
 "Inclure les puces SSR":"Include SSR chips"
});
function droneChipDraftStart(observations=[],manual=false){
 const rows={};for(const m of LWDroneData.chips)rows[m.id]={level:null,use:false,seen:false,conflict:false};
 for(const q of observations){
  const r=rows[q.id];if(!r||!int(q.level,-1,10))continue;
  if(r.seen&&r.level!==q.level){r.level=null;r.conflict=true;r.use=false}
  else if(!r.conflict){r.level=q.level;r.use=true}
  r.seen=true
 }
 return {rows,manual}
}
function droneChipApply(d,rows){
 const selected=Object.entries(rows).filter(([id,r])=>r.use);
 if(!selected.length||selected.some(([id,r])=>!LWDroneData.chips.some(m=>m.id===id)||!int(r.level,-1,10)))return null;
 for(const [id,r] of selected)d.chips[id]={...LWDrone.cleanChip(d.chips[id]),level:r.level};
 if(d.availability===null||selected.some(([id,r])=>r.level>=0))d.availability="available";
 return d
}
function droneChipImportEditor(){
 const draft=droneChipDraft;if(!draft)return "";
 const d=droneModel(),levels=[["",droneT("Sélectionner un niveau")],["-1",droneT("Puce non acquise")],["0",droneT("Acquise, sans étoile (niv. 0)")],...Array.from({length:10},(_,i)=>[String(i+1),(language==="fr"?"Niv. ":"Lv. ")+(i+1)])];
 const recognized=Object.values(draft.rows).filter(r=>r.seen&&!r.conflict).length;
 function faction(f,r){
  return '<h4>'+droneT(droneFactions[f])+'</h4><div class="drone-edit-grid">'+LWDrone.positions.map(p=>{
   const id=LWDrone.chipId(f,r,p),q=draft.rows[id],old=LWDrone.cleanChip(d.chips[id]);
   return '<div class="drone-edit-item"><label><input type="checkbox" data-drone-chip-import-use="'+id+'" '+(q.use?"checked":"")+'> '+droneChipIcon(f,r,p)+' '+droneT(dronePositionNames[p])+'</label><small>'+droneT("Niveau déjà enregistré")+' : '+droneChipLevelName(old.level)+'</small><label>'+droneT("Niveau actuel")+'<select data-drone-chip-import-level="'+id+'">'+droneOpt(levels,q.level)+'</select></label>'+(q.conflict?'<small class="warn">'+droneT("Valeurs contradictoires : choisis le bon niveau.")+'</small>':(!q.seen&&!draft.manual?'<small class="drone-note">'+droneT("Puce non reconnue")+'</small>':""))+'</div>'
  }).join("")+'</div>'
 }
 const ssrSeen=Object.entries(draft.rows).some(([id,q])=>id.includes("_epic_")&&(q.seen||q.use));
 return '<div class="drone-chip-edit"><h4>'+droneT("Vérifier les puces avant de valider")+'</h4>'+(!draft.manual?'<p>'+droneT("Niveaux reconnus")+' : '+recognized+'</p>':"")+'<p class="drone-note">'+droneT("Les puces non sélectionnées et les exemplaires en réserve restent inchangés.")+'</p>'+LWDrone.factions.map(f=>faction(f,"legendary")).join("")+'<details '+(ssrSeen?"open":"")+'><summary>'+droneT("Inclure les puces SSR")+'</summary>'+LWDrone.factions.map(f=>faction(f,"epic")).join("")+'</details><div class="row"><button id="droneChipImportSave" class="primary">'+droneT("Enregistrer les puces sélectionnées")+'</button><button id="droneChipImportCancel">'+droneT("Annuler")+'</button></div></div>'
}
function droneChipImportPanel(){
 return '<div class="drone-chip-edit"><label>'+droneT("Importer les puces (OCR, bêta)")+'<input id="droneChipOCR" type="file" accept="image/*" multiple '+(droneChipOcrBusy?"disabled":"")+'></label><small>'+droneT("Capture de Puce de Compétence avec les étoiles visibles. Plusieurs captures peuvent être sélectionnées ensemble.")+'</small><p id="droneChipOcrStatus" role="status">'+droneT(droneChipOcrMessage)+'</p><button id="droneChipBulk" '+(droneChipOcrBusy?"disabled":"")+'>'+droneT("Saisie groupée des puces")+'</button>'+droneChipImportEditor()+'</div>'
}
async function droneRunChipOCR(file){
 const c=await invImage(file),ctx=c.getContext("2d");
 return LWDroneOCR.chipLevelScan(ctx.getImageData(0,0,c.width,c.height))
}

function droneChipCardText(r){
 if(r.status!=="next")return '<p class="'+(r.status==="complete"?"ok":"warn")+'">'+(r.team?'T'+r.team+' · ':"")+droneT({locked:"Débloquer les puces avant de planifier.",availability:"Renseigne la disponibilité des puces.",faction:"Choisis une faction distincte pour cette escouade.",unknown:"Complète les quatre niveaux UR de cette faction, même si certaines puces ne sont pas acquises.",complete:"Objectifs UR terminés"}[r.status])+'</p>';
 const f=LWDrone.funding(r,dashStock("chip"),dashStock("chipChestChoiceGold")),a=r.from===-1?droneT("Acquérir la puce"):droneT("Puce à améliorer");
 let h='<div class="row" style="align-items:center">'+droneChipIcon(r.faction,"legendary",r.position)+'<div><small>T'+r.team+' · '+droneT(droneFactions[r.faction])+'</small><b style="display:block">'+a+' · '+droneT(dronePositionNames[r.position])+'</b><small>'+droneT("Objectif stratégique")+' : '+droneChipLevelName(r.from)+' → '+droneChipLevelName(r.target)+'</small></div></div><p><b>'+droneT("Exemplaires nécessaires")+' : '+fmt(r.cost)+'</b>'+(r.nextLevel!==r.target?'<small style="display:block">'+droneT("Étape suivante")+' : '+r.nextLevel+' · '+fmt(r.stepCost)+' '+droneT("Coût en doublons").toLowerCase()+'</small>':"")+'</p>';
 if(f){h+='<div class="drone-results"><span><small>'+droneT("En réserve")+'</small><b>'+fmt(r.copies)+'</b></span><span><small>'+droneT("Exemplaires manquants")+'</small><b>'+fmt(r.missing)+'</b></span>';
 if(r.missing>0){h+='<span><small>'+droneT("Si tout est fabriqué")+'</small><b>'+fmt(f.craftOnly)+' '+droneT("Matériel de puces premium")+'</b></span><span><small>'+droneT("Si tout est obtenu via les coffres de choix")+'</small><b>'+fmt(f.choicesOnly)+'</b></span>';if(f.usedChoices!==null&&f.usedChoices>0)h+='<span><small>'+droneT("Après utilisation des coffres de choix disponibles")+'</small><b>'+fmt(f.craftAfterChoices)+' '+droneT("Matériel de puces premium")+'</b></span>';if(f.canFinish||f.knownMaterials!==null&&f.knownChoices!==null)h+='<small class="'+(f.canFinish?"ok":"warn")+'">'+droneT(f.canFinish?"Atteint avec les ressources indiquées":"Réserve à compléter")+'</small>'}
 h+='</div>';
 }else h+='<small>'+droneT("Ressources non renseignées : pas d’estimation de financement.")+'</small>';
 return h
}
function droneChipDashCard(r){droneAssets();return '<article class="next-upgrade-card"><h3>'+droneT("Puces de compétence")+'</h3>'+droneChipCardText(r)+'<button data-tab="drone" data-drone-jump="chips">'+droneT("Consulter les puces")+'</button></article>'}
function droneChipPanel(){
 const d=droneModel(),order=droneFactionOrder(d),rec=droneChipRecommendation();
 if(!LWDrone.factions.includes(droneChipFaction))droneChipFaction=order.find(x=>LWDrone.factions.includes(x))||"tank";
 const f=droneChipFaction,r=droneChipRarity,pos=droneChipPosition,id=LWDrone.chipId(f,r,pos),v=LWDrone.cleanChip(d.chips[id]),m=LWDroneData.chips.find(x=>x.id===id);
 const teamFields=[1,2,3].map(i=>'<label>T'+i+'<select data-drone-team="'+i+'">'+droneOpt([["",droneT("Auto (composition)")+' · '+(droneAutoFaction(i)?droneT(droneFactions[droneAutoFaction(i)]):"—")],...LWDrone.factions.map(k=>[k,droneT(droneFactions[k])])],d.overrides[i])+'</select></label>').join("");
 const tiles=LWDrone.positions.map(p=>{const a=LWDrone.cleanChip(d.chips[LWDrone.chipId(f,r,p)]),isRec=r==="legendary"&&rec.status==="next"&&rec.faction===f&&rec.position===p;
 return '<button type="button" data-drone-chip-position="'+p+'" class="drone-chip-button '+(p===pos?"active ":"")+(isRec?"recommended":"")+'" style="grid-area:'+p+'" aria-pressed="'+(p===pos)+'">'+droneChipIcon(f,r,p)+'<small>'+droneT(dronePositionNames[p])+'</small><b>'+(a.level===null?"—":a.level===-1?droneT("Puce non acquise"):(language==="fr"?"Niv. ":"Lv. ")+a.level)+'</b></button>'}).join("");
 const levels=[["",droneT("Non renseigné")],["-1",droneT("Puce non acquise")],["0",droneT("Acquise, sans étoile (niv. 0)")],...Array.from({length:10},(_,i)=>[String(i+1),(language==="fr"?"Niv. ":"Lv. ")+(i+1)])];
 const knownUR=LWDrone.positions.map(p=>LWDrone.cleanChip(d.chips[LWDrone.chipId(f,"legendary",p)]).level);
 const sum=knownUR.every(n=>n!==null)?knownUR.reduce((s,n)=>s+Math.max(0,n),0):null;
 return '<section class="panel"><h3>'+droneT("Puces de compétence")+'</h3>'+droneChipImportPanel()+'<div class="resource-edit"><label>'+droneT("Disponibilité des puces")+'<select id="droneChipAvailability">'+droneOpt([["",droneT("Non renseigné")],["available",droneT("Disponibles")],["locked",droneT("Pas encore débloquées")]],d.availability)+'</select></label><label>'+droneT("Ordre de progression des puces")+'<select id="droneChipMode">'+droneOpt([["balanced",droneT("Progression équilibrée")],["focus",droneT("T1 niveau 40 en priorité")]],d.mode)+'</select></label></div><small>'+droneT("Déblocage au jour 82 de l’après-saison.")+'</small><details><summary>'+droneT("Priorité des factions par escouade")+'</summary><div class="resource-edit">'+teamFields+'</div></details><div class="drone-recommendation">'+droneChipCardText(rec)+'</div><div class="drone-faction-switch">'+LWDrone.factions.map(k=>'<button data-drone-faction="'+k+'" class="'+(f===k?"active":"")+'">'+droneT(droneFactions[k])+(order.includes(k)?' · T'+(order.indexOf(k)+1):"")+'</button>').join("")+'</div><div class="row"><button data-drone-rarity="legendary" class="'+(r==="legendary"?"primary":"")+'">UR'+(sum!==null?" · "+sum+"/40":"")+'</button><button data-drone-rarity="epic" class="'+(r==="epic"?"primary":"")+'">SSR</button></div><div class="drone-chip-grid">'+tiles+'</div><div class="drone-chip-edit"><div class="row" style="align-items:center">'+droneChipIcon(f,r,pos)+'<div><b>'+droneT(dronePositionNames[pos])+' · '+(r==="legendary"?"UR":"SSR")+'</b>'+(m?.name_fr&&language==="fr"?'<small style="display:block">'+esc(m.name_fr)+'</small>':"")+'</div></div><div class="resource-edit"><label>'+droneT("Niveau actuel")+'<select id="droneChipLevel">'+droneOpt(levels,v.level)+'</select></label>'+droneInput("droneChipCopies","Exemplaires identiques en réserve",v.copies,0,1e9)+'</div><button id="droneChipSave" class="primary">'+droneT("Enregistrer la puce")+'</button></div>'+
 (r==="epic"?'<p class="drone-note">'+droneT("SSR : suivi descriptif, sans ordre d’investissement automatique.")+' '+droneT("Utiliser les UR dès leur acquisition. La SSR gauche de T1 peut rester utile uniquement pour les codes DPS sans dégâts subis.")+'</p>':"")+
 '<details><summary>'+droneT("Matériaux et coffres disponibles")+'</summary><div class="drone-stock-grid">'+droneInput("dronePremiumStock","Matériel de puces premium",dashStock("chip"),0,1e12)+droneInput("droneBasicStock","Matériel de Puce Basique",dashStock("chipBasic"),0,1e12)+droneInput("droneChoiceStock","Choix de puces légendaires",dashStock("chipChestChoiceGold"),0,1e12)+'</div><button id="droneChipStockSave">'+droneT("Enregistrer les stocks")+'</button><p class="drone-note">'+droneT("Fabriquer une UR : 800 matériaux premium.")+' '+droneT("Fabriquer une SSR : 400 matériaux basiques.")+'</p></details><p class="drone-note">'+droneT("Les coffres aléatoires ne sont pas comptés comme des puces au choix.")+' '+droneT("Le bonus de matériaux obtenu à l’ouverture des coffres n’est pas anticipé dans cette estimation.")+'</p><p class="drone-note">'+droneT("Pas de dépense automatique : actualise les niveaux et les stocks après l’amélioration.")+'</p></section>'
}
let droneLoadedState=null;
function droneLoadCalculators(){
 if(droneLoadedState===state)return;droneLoadedState=state;
 const d=droneModel();
 Object.assign(droneCalc,{from:150,to:155,segment:0,cap:250,parts:null,data:null},d.level||{});
 Object.assign(boostCalc,{from:450,to:600,invested:0,stock:null},d.boost||{});
}
function droneCalcTracking(kind){
 const d=droneModel(),r=kind==="level"?d.level:d.boost;
 return '<section class="panel"><div class="row between"><div><small>'+droneT("Progression enregistrée")+'</small><h3>'+(r?(language==="fr"?"Niv. ":"Lv. ")+r.from:droneT("Non renseigné"))+'</h3></div><button data-drone-calc-save="'+kind+'">'+droneT("Enregistrer les valeurs actuelles")+'</button></div></section>'
}
function droneTrackerView(){
 droneAssets();droneLoadCalculators();if(droneSection==="level")droneCalc.open=true;if(droneSection==="boost")boostCalc.open=true;
 const titles={level:"Niveau du drone",components:"Composants de drone",boost:"Boost de combat",chips:"Puces de compétence"};
 return moduleTitle("Drone")+'<nav class="drone-switch" aria-label="Drone">'+Object.keys(titles).map(k=>'<button data-drone-section="'+k+'" class="'+(k===droneSection?"active":"")+'" aria-pressed="'+(k===droneSection)+'">'+droneT(titles[k])+'</button>').join("")+'</nav>'+
 (droneSection==="components"?droneComponentsPanel():droneSection==="chips"?droneChipPanel():droneSection==="boost"?droneCalcTracking("boost")+boostCalculatorPanel():droneCalcTracking("level")+droneCalculatorPanel())
}
function droneOcrParse(text,kind){
 const s=String(text||"").replace(/\s/g,"").replace(/\.+$/,"");
 if(kind==="level"){const m=s.match(/^(?:NIV|LV)\.?([0-9]{1,2})$/i);return m&&Number(m[1])>=1&&Number(m[1])<=12?Number(m[1]):null}
 const m=s.match(/^([0-9]{1,2})%$/);return m&&Number(m[1])<=99?Number(m[1]):null
}
function droneComponentComplete(r){return r&&Number.isInteger(r.level)&&r.level>=1&&r.level<=12&&(r.level<8||r.level===12||Number.isInteger(r.percent)&&r.percent>=0&&r.percent<=99||Number.isInteger(r.points)&&r.points>=0&&r.points<LWDrone.need(r.level))}
async function droneOcrFallback(norm,box,kind){
 try{
  const c=brCrop(norm,...box,5),ctx=c.getContext("2d"),im=ctx.getImageData(0,0,c.width,c.height),yellow=kind==="percent";
  for(let n=0;n<im.data.length;n+=4){const r=im.data[n],g=im.data[n+1],b=im.data[n+2],x=(yellow?r>150&&g>110&&r-b>45&&g-b>25:Math.min(r,g,b)>155&&Math.max(r,g,b)-Math.min(r,g,b)<65)?0:255;im.data[n]=im.data[n+1]=im.data[n+2]=x;im.data[n+3]=255}ctx.putImageData(im,0,0);
  const worker=await brOCRWorker();await worker.setParameters({tessedit_char_whitelist:yellow?"0123456789%":"0123456789.NivLlv",tessedit_pageseg_mode:7});const a=(await worker.recognize(c)).data;return Number(a.confidence)>=45?droneOcrParse(a.text,kind):null
 }catch{return null}
}
async function droneRunOCR(file){
 const c=await invImage(file);if(c.height<1460||c.height>1612)throw Error("aspect");
 const norm=brCanvas(691,1536);norm.getContext("2d").drawImage(c,0,0,691,1536);
 const scan=LWDroneOCR.componentScan(norm.getContext("2d").getImageData(0,0,691,1536)),rows={};let step=0;
 if(Object.values(scan).filter(x=>x.frame).length<3)throw Error("recognition");
 for(const [id,q] of Object.entries(scan)){
  let {level,percent}=q;
  if(q.frame&&level===null)level=await droneOcrFallback(norm,q.levelBox,"level");
  if(q.frame&&level>=8&&level<12&&percent===null)percent=await droneOcrFallback(norm,q.percentBox,"percent");
  const row={level,percent,points:null,use:false};row.use=droneComponentComplete(row);rows[id]=row;
  const e=document.getElementById("droneOcrStatus");if(e)e.textContent=tr("Lecture en cours…")+" "+(++step)+"/6";
 }
 if(!Object.values(rows).some(r=>r.level!==null))throw Error("recognition");
 return {date:localDayKey(new Date()),rows,ocr:true}
}
document.addEventListener("change",async e=>{
 const el=e.target;
 if(el.id==="droneChipOCR"){
  if(droneChipOcrBusy||!el.files?.length)return;
  const files=Array.from(el.files);droneChipOcrBusy=true;droneChipOcrMessage="Lecture en cours…";droneChipDraft=null;render();
  const observations=[];let failures=0,done=0;
  try{
   for(const file of files){try{observations.push(...await droneRunChipOCR(file))}catch{failures++}done++;const status=document.getElementById("droneChipOcrStatus");if(status)status.textContent=tr("Lecture en cours…")+" "+done+"/"+files.length}
   droneChipDraft=droneChipDraftStart(observations);
   droneChipOcrMessage=observations.length?"Lecture terminée : vérifie les valeurs reconnues.":"Aucun niveau reconnu. Vérifie la capture ou complète la saisie groupée.";
   if(failures)droneChipOcrMessage=tr(droneChipOcrMessage)+" · "+tr("Capture non lue")+" : "+failures;
  }finally{droneChipOcrBusy=false;render()}return
 }
 if(el.dataset?.droneChipImportUse&&droneChipDraft){droneChipDraft.rows[el.dataset.droneChipImportUse].use=el.checked;return}
 if(el.dataset?.droneChipImportLevel&&droneChipDraft){const id=el.dataset.droneChipImportLevel,r=droneChipDraft.rows[id];r.level=droneRead(el.value);r.use=int(r.level,-1,10);r.conflict=false;const ck=document.querySelector('[data-drone-chip-import-use="'+id+'"]');if(ck)ck.checked=r.use;return}
 if(el.id==="droneComponentOCR"){
  if(droneOcrBusy||!el.files?.[0])return;const file=el.files[0];droneOcrBusy=true;droneOcrMessage="Lecture en cours…";droneComponentDraft=null;render();
  try{droneComponentDraft=await droneRunOCR(file);droneOcrMessage="Lecture terminée : vérifie les valeurs reconnues."}
  catch(err){droneOcrMessage="Écran non reconnu ou lecture incomplète. Utilise la capture du drone avec les six composants, ou la saisie manuelle."}
  finally{droneOcrBusy=false;render()}return
 }
 if(el.id==="droneReadingDate"&&droneComponentDraft){droneComponentDraft.date=el.value;return}
 if(el.dataset?.droneReadUse&&droneComponentDraft){droneComponentDraft.rows[el.dataset.droneReadUse].use=el.checked;return}
 if(el.dataset?.droneRead&&droneComponentDraft){
  const [id,key]=el.dataset.droneRead.split(":"),r=droneComponentDraft.rows[id];if(!r)return;r[key]=droneRead(el.value);r.use=true;
  if(key==="level"){r.percent=null;r.points=null;render()}else{const ck=document.querySelector('[data-drone-read-use="'+id+'"]');if(ck)ck.checked=true}
  return
 }
 if(el.id==="droneChipAvailability"||el.id==="droneChipMode"||el.dataset?.droneTeam){
  const d=droneModel();if(el.id==="droneChipAvailability")d.availability=el.value||null;else if(el.id==="droneChipMode")d.mode=el.value;else{const k=el.dataset.droneTeam;if(el.value)d.overrides[k]=el.value;else delete d.overrides[k]}
  droneSaveModel(d);render()
 }
});
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.dataset.droneJump){droneSection=b.dataset.droneJump;return}
 if(b.dataset.droneSection){droneSection=b.dataset.droneSection;if(droneSection==="level")droneCalc.open=true;if(droneSection==="boost")boostCalc.open=true;render();return}
 if(b.id==="droneReadingStart"&&!droneOcrBusy){droneDraftStart(droneModel());render();return}
 if(b.id==="droneReadingCancel"){droneComponentDraft=null;render();return}
 if(b.id==="droneSelectAll"&&droneComponentDraft){for(const r of Object.values(droneComponentDraft.rows))r.use=droneComponentComplete(r);render();return}
 if(b.id==="droneReadingSave"&&droneComponentDraft){
  const d=droneComponentDraft,rows={};for(const [id,r] of Object.entries(d.rows))if(r.use){if(!droneComponentComplete(r)){alert(tr("Enregistrement impossible : vérifie la date, les niveaux, les points et les pourcentages."));return}rows[id]=r}
  const out=d.date<=localDayKey(new Date())?LWDrone.record(droneModel(),d.date,rows):null;
  if(!out){alert(tr("Enregistrement impossible : vérifie la date, les niveaux, les points et les pourcentages."));return}
  if(droneSaveModel(out)){droneComponentDraft=null;droneOcrMessage="Relevé enregistré";render()}return
 }
 if(b.id==="droneChipBulk"&&!droneChipOcrBusy){droneChipDraft=droneChipDraftStart([],true);droneChipOcrMessage="";render();return}
 if(b.id==="droneChipImportCancel"){droneChipDraft=null;droneChipOcrMessage="";render();return}
 if(b.id==="droneChipImportSave"&&droneChipDraft){
  const d=droneChipApply(droneModel(),droneChipDraft.rows);
  if(!d){alert(tr("Au moins une puce valide doit être sélectionnée."));return}
  if(droneSaveModel(d)){droneChipDraft=null;droneChipOcrMessage="Puces enregistrées";render()}return
 }
 if(b.dataset.droneFaction){droneChipFaction=b.dataset.droneFaction;render();return}
 if(b.dataset.droneRarity){droneChipRarity=b.dataset.droneRarity;render();return}
 if(b.dataset.droneChipPosition){droneChipPosition=b.dataset.droneChipPosition;render();return}
 if(b.id==="droneChipSave"){
  const level=droneRead(document.getElementById("droneChipLevel").value),copies=droneRead(document.getElementById("droneChipCopies").value);
  if(level!==null&&!int(level,-1,10)||copies!==null&&!int(copies,0,1e9)){alert(tr("Valeur invalide"));return}
  const d=droneModel(),id=LWDrone.chipId(droneChipFaction,droneChipRarity,droneChipPosition);d.chips[id]={level,copies};if(d.availability===null&&level!==null)d.availability="available";droneSaveModel(d);render();return
 }
 if(b.id==="droneChipStockSave"){
  const fields={chip:"dronePremiumStock",chipBasic:"droneBasicStock",chipChestChoiceGold:"droneChoiceStock"},changes={};for(const [key,id] of Object.entries(fields)){const n=droneRead(document.getElementById(id).value);if(n!==null&&!int(n,0,1e12)){alert(tr("Valeur invalide"));return}changes[key]=n}
  const old=JSON.parse(JSON.stringify(state.resources));for(const [key,n] of Object.entries(changes)){if((dashStock(key)??null)===n)continue;const a=state.resources.shared[key]??={};if(n===null)delete a.stock;else a.stock=n;invClear(key);spendMarkFresh(key)}
  if(!save())state.resources=old;render();return
 }
 if(b.dataset.droneCalcSave){const d=droneModel();if(b.dataset.droneCalcSave==="level"){const {from,to,segment,cap}=droneCalc;d.level={from,to,segment,cap}}else{const {from,to,invested}=boostCalc;d.boost={from,to,invested}}droneSaveModel(d);render()}
});
