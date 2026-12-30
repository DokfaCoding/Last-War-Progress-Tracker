// Temporary target. A zero selection is a proxy for the preceding final boss.
let zoneTarget=null;
function zoneSolve(api,a,march,tech,z,b,actual){
 const target=api.restrictedAreaBossPower(z,b);
 if(target==null)return {status:3};
 const required=target+1;
 if(actual.boss!=null&&api.restrictedAreaCleared(actual.zone,actual.boss)>=api.restrictedAreaCleared(z,b))
   return {required,status:2};
 const start=a&&api.armamentBaseIndex(a.piece,a.percent);
 if(start==null||!march||!tech||tech.some(v=>v==null))return {required,status:3};
 const costs={armCore:0,armMaterial:0,oil:0},route=[];
 let current=null,previous=null;
 // The cost table has one ordered path, including a breakthrough at 401.
 for(let tier=a.tier;tier<=4;tier++){
  const from=tier===a.tier?start:0;
  for(let i=from;i<=401;i++){
   if(tier>=2&&i<400&&i%2)continue;
   const p=api.armamentTroopPower(tier,i,march,tech);
   if(!p)return {required,status:3};
   if(tier===a.tier&&i===start)current=p.power;
   if(p.power>=required||i===401){
    const c=api.armamentTierRange(tier,from,i);
    if(!c)return {required,status:3};
    for(const k in costs)costs[k]+=c[k];
    if(i>from)route.push({tier,i});
    if(p.power>=required)return {required,status:5,current,previous,power:p.power,costs,route};
   }
   previous=p.power;
  }
 }
 return {required,status:4,current,power:previous};
}
const zoneWords={
 fr:["Objectif","Entrée estimée","Déjà vaincu · coût 0","Renseigne la progression, la marche et les technologies.","Hors portée au plafond du modèle","Premier palier vérifiable","Estimation à marche et technologies fixes. Pour l’entrée, on vise le dernier boss précédent, sans garantie de victoire ni de déblocage.","Puissance inconnue aux % impairs de 2 à 4 ★. Certains coûts sont reconstitués.","Coût · stock · manque"],
 en:["Target","Estimated entry","Already defeated · cost 0","Enter progress, march size and tech.","Beyond the model ceiling","First verifiable step","Fixed march size and tech. Entry uses the previous final boss. Victory and access are not guaranteed.","Unknown power at odd % from 2 to 4 ★. Some costs are reconstructed.","Cost · stock · missing"],
 es:["Objetivo","Entrada estimada","Ya derrotado · coste 0","Indica progreso, marcha y tecnologías.","Fuera del límite del modelo","Primer paso verificable","Marcha y tecnologías fijas. La entrada usa el jefe final anterior. Sin garantía de victoria ni de acceso.","Potencia desconocida en % impares de 2 a 4 ★. Algunos costes son estimados.","Coste · stock · falta"],
 "pt-BR":["Meta","Entrada estimada","Já derrotado · custo 0","Informe progresso, marcha e tecnologias.","Acima do limite do modelo","Primeira etapa verificável","Marcha e tecnologias fixas. A entrada usa o último chefe anterior. Sem garantia de vitória ou acesso.","Poder desconhecido em % ímpares de 2 a 4 ★. Alguns custos são estimados.","Custo · estoque · falta"],
 it:["Obiettivo","Ingresso stimato","Già sconfitto · costo 0","Indica progressi, marcia e tecnologie.","Oltre il limite del modello","Primo passo verificabile","Marcia e tecnologie fisse. Per entrare si considera il boss finale precedente. Vittoria e accesso non garantiti.","Potenza ignota alle % dispari da 2 a 4 ★. Alcuni costi sono stimati.","Costo · scorte · mancante"],
 de:["Ziel","Geschätzter Zugang","Bereits besiegt · Kosten 0","Fortschritt, Marschgröße und Technologien eingeben.","Über der Modellgrenze","Erste überprüfbare Stufe","Feste Marschgröße und Technologien. Für den Zugang zählt hier der vorherige Endboss. Sieg und Zugang ohne Gewähr.","Kraft bei ungeraden % ab 2 bis 4 ★ unbekannt. Einige Kosten sind geschätzt.","Kosten · Vorrat · fehlt"]
};
const zoneLabels={
 fr:["Simulation temporaire","Réinitialiser","Actuel","Coût supplémentaire depuis le palier simulé","Marche manuelle : total bonus inclus. En automatique, les escouades enregistrées sont recalculées."],
 en:["Temporary simulation","Reset","Current","Additional cost from simulated step","Manual total includes bonuses. Automatic mode recalculates saved squads."],
 es:["Simulación temporal","Restablecer","Actual","Coste adicional desde el paso simulado","El total manual incluye los bonos. El modo automático recalcula las escuadras guardadas."],
 "pt-BR":["Simulação temporária","Redefinir","Atual","Custo adicional desde a etapa simulada","O total manual inclui bônus. O modo automático recalcula os esquadrões salvos."],
 it:["Simulazione temporanea","Ripristina","Attuale","Costo aggiuntivo dalla fase simulata","Il totale manuale include i bonus. La modalità automatica ricalcola le squadre salvate."],
 de:["Temporäre Simulation","Zurücksetzen","Aktuell","Zusatzkosten ab simulierter Stufe","Manuelle Gesamtzahl inklusive Boni. Automatisch werden gespeicherte Trupps neu berechnet."]
};
function zoneScenario(){
 const r=state.resources,g=r.gorilla??gorillaDefault(),a=r.armamentProgress;
 const cfg=LWInventory.cleanTroopPowerSettings(r.troopPower);
 return {cfg,hq:state.hqEstimated?null:state.hq??null,bond:g.bond,tier:a?.tier??null,piece:a?.piece??null,percent:a?.percent??null,
  levels:troopMarchSquads(cfg).rows.map(row=>row.members.map(m=>m.level))};
}
function zoneMarch(s){
 const {cfg,bond}=s,c=cfg.components;
 if(cfg.mode==="manual")return cfg.march;
 const {rows,invalidAssignment}=troopMarchSquads(cfg);
 if(!rows.length||invalidAssignment)return null;
 const totals=rows.map((r,i)=>LWInventory.marchSquadBreakdown(
  r.members.map((m,j)=>({...m,level:s.levels[i][j]})),c,
  r.has?{total:LWInventory.marchOverlordTotal(c,bond)}:null)?.total);
 return totals.every(Number.isSafeInteger)?Math.max(...totals):null;
}
function zoneOutput(d,s,z,b){
 const api=LWInventory,w=zoneWords[language],l=zoneLabels[language],t=x=>esc(tr(x));
 const march=zoneMarch(s),i=api.armamentBaseIndex(s.piece,s.percent);
 const p=api.armamentTroopPower(s.tier,i,march,s.cfg.tech),area=p&&api.restrictedAreaPower(p.power);
 const at=(zone,boss)=>t("Zone")+" "+zone+" · "+t("Boss")+" "+boss;
 const pieces=["Casque","Armure corporelle","Accessoires","Arme","Palier final du rang"];
 let h='<p>'+(i==null||s.tier==null?"—":s.tier+" ★ · "+t(pieces[s.piece])+" "+s.percent+"%")+'</p><small>'+["Technologies PV (%)","Technologies ATQ (%)","Technologies DEF (%)"].map((k,j)=>t(k)+" "+(s.cfg.tech[j]==null?"—":new Intl.NumberFormat(language).format(s.cfg.tech[j]))).join(" · ")+'</small>';
 h+='<p>'+t("Taille de marche utilisée")+' '+fmt(march)+' · '+t("Puissance des troupes")+' '+fmt(p?.power??null)+'</p>';
 if(area)h+='<p>'+t("Boss théoriquement vaincus")+' · '+at(area.zone,area.boss)+'</p>';
 if(b==null)return h;
 const zone=b?z:z-1,boss=b||api.restrictedAreaRows[zone-1].bosses;
 const x=zoneSolve(api,Number.isInteger(s.tier)?s:null,march,s.cfg.tech,zone,boss,d);
 h+='<p>'+at(zone,boss)+' ≥ '+fmt(x.required)+'</p><b>'+w[x.status]+'</b>';
 if(x.power!=null)h+='<p>'+t("Puissance des troupes")+' → '+fmt(x.power)+'</p>';
 if(x.costs){
  for(const {tier,i} of x.route){
   const section=i===401?t("Rang terminé"):i===400?t("Arme")+" 100%":t(["Casque","Armure corporelle","Accessoires","Arme"][Math.floor((i-1)/100)])+' '+((i-1)%100+1)+'%';
   h+='<p>→ '+(tier?tier+' ★':t("Base — déblocage T11"))+' · '+section+'</p>';
  }
  h+='<strong>'+w[8]+'</strong>';
  for(const [k,n] of Object.entries(x.costs)){
   const stock=state.resources.staleStocks?.[k]?null:dashStock(k);
   h+='<p>'+resourceLabel(k)+'<br>'+fmt(n)+' · '+fmt(stock)+' · '+fmt(stock==null?null:Math.max(0,n-stock))+'</p>';
  }
 }
 return h;
}
function zoneSnapshot(d){return JSON.stringify([state.hq,state.hqEstimated,state.resources.armamentProgress,state.resources.troopPower,state.resources.gorilla?.bond,zoneScenario().levels,d])}
function zoneGoalPanel(d){
 const w=zoneWords[language],l=zoneLabels[language],t=x=>esc(tr(x)),rows=LWInventory.restrictedAreaRows;
 const snapshot=zoneSnapshot(d);
 if(zoneTarget&&zoneTarget.snapshot!==snapshot)zoneTarget=null;
 const z=zoneTarget?.z??d.zone,b=zoneTarget?.b??null,s=zoneTarget?.s??zoneScenario(),c=s.cfg.components;
 const options=(n,start=1)=>Array.from({length:n-start+1},(_,i)=>[String(i+start),String(i+start)]);
 const select=(key,label,value,opts)=>'<label>'+t(label)+'<select data-zfield="'+key+'">'+bulkOptions([["","—"],...opts],String(value??""))+'</select></label>';
 const field=(key,label,v,min,max,step=1)=>'<label>'+t(label)+'<input data-zfield="'+key+'" type="number" inputmode="'+(step===1?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+(v??"")+'"></label>';
 let h='<section class="resource-item" id="zoneSim"><h4>'+w[0]+' · '+t("Zone interdite")+'</h4><div class="resource-edit">'+select("z","Zone",z,options(rows.length))+select("b","Boss",b,[...(z>1?[["0",w[1]]]:[]),...options(rows[z-1].bosses)])+'</div><small>'+w[6]+' '+w[7]+'</small>';
 h+='<h4>'+l[2]+'</h4>'+zoneOutput(d,zoneScenario(),z,b)+'<details id="zoneParams" '+(zoneTarget?.open?'open':'')+'><summary>'+l[0]+' · '+t("Modifier")+'</summary><p>'+l[4]+'</p><div class="resource-edit">';
 h+=select("tier","Rang actuel",s.tier,[[0,tr("Base — déblocage T11")],...options(4).map(([k])=>[k,k+" ★"])])+select("piece","Section actuelle",s.piece,["Casque","Armure corporelle","Accessoires","Arme","Palier final du rang"].map((x,i)=>[String(i),tr(x)]))+select("percent","%",s.percent,s.piece===4?[["0","0"],["100","100"]]:options(100,0));
 h+='</div><details id="zoneAdvanced" '+(zoneTarget?.advanced?'open':'')+'><summary>'+t("Puissance et marche")+'</summary><div class="resource-edit">';
 h+=["Technologies PV (%)","Technologies ATQ (%)","Technologies DEF (%)"].map((x,i)=>field("cfg.tech."+i,x,s.cfg.tech[i],0,60,.01)).join("");
 h+=select("cfg.mode","Mode de calcul de la marche",s.cfg.mode,[["manual",tr("Saisie manuelle")],["auto",tr("Calcul depuis mes escouades")]]);
 if(s.cfg.mode==="manual")h+=field("cfg.march","Taille de marche maximale",s.cfg.march,1,1000000);
 else{
  h+='</div><div class="resource-edit">';
  h+=select("cfg.components.shirley","Shirley (étoiles)",c.shirley,[["-1",tr("Non débloquée")],...options(5,0)])+select("cfg.components.decoration","Dieu du jugement (niveau)",c.decoration,options(5,0));
  for(const [k,name] of [["tank","Tank"],["air","Aviation"],["missile","Missile"]]){
   h+='</div><h5>'+t(name)+'</h5><div class="resource-edit">';
   h+=select("cfg.components.centers."+k,tr(name)+" · "+tr("Centre"),c.centers[k],options(35,0));
   for(let i=0;i<2;i++)h+=select("cfg.components.mastery."+k+"."+i,tr(name)+" · "+tr(i?"Recherche de marche II":"Recherche de marche I"),c.mastery[k][i],options(5,0));
  }
  const cap=s.hq===null?null:heroLevelCap(s.hq);
  h+='</div><div class="resource-edit">'+select("hq","Niveau de QG",s.hq,options(35,Math.max(1,Math.ceil(Math.max(0,...s.levels.flat())/5))))+'<small>'+t("Niveau maximal des héros")+' · '+fmt(cap)+'</small>';
  troopMarchSquads(s.cfg).rows.forEach((r,i)=>{
   h+='</div><h5>'+esc(r.name)+'</h5><div class="resource-edit">';
   if(r.has)h+=field("bond","Affinité",s.bond,11,120)+field("cfg.components.overlordRaw","Capacité brute du Suzerain",c.overlordBond===s.bond?c.overlordRaw:null,1,1000000)+'<small>'+t("Estimation d’après l’affinité")+' '+fmt(LWInventory.marchOverlordEstimate(s.bond))+'</small>';
   r.members.forEach((m,j)=>h+=field("levels."+i+"."+j,r.name+" · "+m.name+" · "+tr("Niveau"),s.levels[i][j],1,cap??175));
  });
 }
 return h+'</div></details><button type="button" id="zoneReset">'+l[1]+'</button></details><div role="status"><h4>'+l[0]+'</h4><small>'+l[3]+'</small>'+zoneOutput(d,s,z,b)+'</div></section>';
}
document.addEventListener("change",({target:e})=>{
 const key=e.dataset?.zfield;if(!key||!e.closest("#zoneSim"))return;
 e.setCustomValidity("");
 if(!e.checkValidity()||(!e.value&&["z","cfg.mode","bond"].includes(key))){
  e.setCustomValidity(tr("Valeur invalide"));e.reportValidity();
  $("#zoneSim [role=status]").textContent=tr("Valeur invalide");return
 }
 const d=LWInventory.cleanRestrictedAreaSettings(state.resources.restrictedArea);
 const a=zoneTarget??={s:zoneScenario(),snapshot:zoneSnapshot(d),z:d.zone,b:null};
 a.open=$("#zoneParams").open;
 a.advanced=$("#zoneAdvanced").open;
 const v=e.value===""?null:Number(e.value);
 if(key==="z"){a.z=v;a.b=null}
 else if(key==="b")a.b=v;
 else{
  const path=key.split("."),last=path.pop();
  let dest=a.s;
  for(const k of path){
   if(!Object.hasOwn(dest,k)||!dest[k]||typeof dest[k]!=="object")return;
   dest=dest[k];
  }
  if(!Object.hasOwn(dest,last)||typeof dest[last]==="object"&&dest[last]!==null)return;
  dest[last]=key==="cfg.mode"?e.value:v;
  if(key==="cfg.components.overlordRaw")a.s.cfg.components.overlordBond=a.s.bond;
  if(key==="piece"&&v===4&&a.s.percent!==100)a.s.percent=0;
 }
 const host=$("#zoneSim");
 if(e.type==="number"&&key!=="bond"&&!key.startsWith("levels.")){
  const temp=document.createElement("template");
  temp.innerHTML=zoneGoalPanel(d);
  if(host.querySelector(":invalid"))return;
  host.querySelector('[role="status"]').replaceWith(temp.content.querySelector('[role="status"]'));
 }else{
  host.outerHTML=zoneGoalPanel(d);
  document.querySelector('[data-zfield="'+key+'"]')?.focus();
 }
});
document.addEventListener("click",e=>{
 if(e.target.id!=="zoneReset")return;
 if(zoneTarget){zoneTarget.s=zoneScenario();zoneTarget.open=true}
 $("#zoneSim").outerHTML=zoneGoalPanel(LWInventory.cleanRestrictedAreaSettings(state.resources.restrictedArea));$("#zoneSim summary").focus();
});
