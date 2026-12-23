// Each pair is one manual starting point and one next step or supported import.
const sectionGuide = (() => {
  const titles = {fr:"Guide",en:"Quick guide",es:"Guía rápida","pt-BR":"Guia rápido",it:"Guida rapida",de:"Kurzanleitung"};
  const tips = {
    dashboard: {
      "fr": ["Commence par tes escouades, puis renseigne les niveaux de tes héros et tes stocks.","Lis les coûts proposés. Confirme une amélioration seulement après l’avoir faite en jeu."],
      "en": ["Set up your squads first, then enter your heroes’ levels and available resources.","Review the suggested costs. Confirm an upgrade only after making it in the game."],
      "es": ["Configura tus escuadrones e indica los niveles de tus héroes y tus existencias.","Revisa los costes propuestos. Confirma cada mejora solo después de realizarla en el juego."],
      "pt-BR": ["Configure seus esquadrões e informe os níveis dos heróis e seus estoques.","Confira os custos sugeridos. Confirme cada melhoria só depois de realizá-la no jogo."],
      "it": ["Configura le squadre, poi inserisci i livelli degli eroi e le scorte.","Controlla i costi suggeriti. Conferma un miglioramento solo dopo averlo fatto nel gioco."],
      "de": ["Richte deine Trupps ein und gib Heldenstufen und Bestände an.","Prüfe die vorgeschlagenen Kosten. Bestätige Verbesserungen erst, wenn du sie im Spiel durchgeführt hast."]
    },
    squads: {
      "fr": ["Place tes héros à l’avant et à l’arrière, dans l’ordre de tes équipes.","Dans Imports, choisis le mur avec cinq portraits entiers par équipe ou les captures d’un rapport de bataille. Vérifie les positions avant de valider."],
      "en": ["Place your heroes in the front and back rows of each squad in priority order.","In Imports, use a wall screenshot with five full portraits per squad or screenshots from a battle report. Check positions before confirming."],
      "es": ["Coloca a tus héroes delante y detrás por orden de escuadrón.","En Importaciones, usa una captura de la muralla con cinco retratos completos por escuadrón o capturas de un informe de batalla. Revisa las posiciones antes de confirmar."],
      "pt-BR": ["Posicione os heróis na frente e atrás por ordem de esquadrão.","Em Importações, use uma captura da muralha com cinco retratos inteiros por esquadrão ou capturas de um relatório de batalha. Confira as posições antes de confirmar."],
      "it": ["Disponi gli eroi davanti e dietro in ordine di squadra.","In Importazioni usa una schermata delle mura con cinque ritratti interi per squadra o schermate di un rapporto di battaglia. Verifica le posizioni prima di confermare."],
      "de": ["Ordne die Helden jedes Trupps nach Priorität vorne und hinten an.","Nutze unter Importe ein Mauerbild mit fünf vollständigen Porträts pro Trupp oder Bilder eines Kampfberichts. Prüfe vor der Bestätigung die Positionen."]
    },
    history: {
      "fr": ["Ajoute un relevé daté avec la puissance de chaque escouade.","Tu peux importer le mur avec ta formation réelle. Vérifie les valeurs et la date, puis compare les relevés sur la période choisie."],
      "en": ["Add a dated entry with each squad’s power.","You can import a wall screenshot showing your actual formation. Check the numbers and date, then compare entries over your chosen period."],
      "es": ["Registra la fecha y el poder de cada escuadrón.","Puedes importar la muralla con tu formación real. Revisa los valores y la fecha y compara los registros del período elegido."],
      "pt-BR": ["Registre a data e o poder de cada esquadrão.","Você pode importar a muralha com sua formação real. Confira os valores e a data e compare os registros do período escolhido."],
      "it": ["Registra la data e la potenza di ogni squadra.","Puoi importare le mura con la formazione reale. Controlla valori e data, poi confronta i dati del periodo scelto."],
      "de": ["Erfasse Datum und Stärke jedes Trupps.","Du kannst ein Mauerbild mit deiner tatsächlichen Aufstellung importieren. Prüfe Werte und Datum und vergleiche die Einträge im gewünschten Zeitraum."]
    },
    heroes: {
      "fr": ["Renseigne le niveau, les étoiles et les compétences actuelles avant de fixer tes objectifs.","Dans Gestion des héros, importe les captures EW et compétences d’un même rapport. Vérifie les héros et les niveaux détectés."],
      "en": ["Enter current levels, stars and skills before setting goals.","In Manage heroes, import EW and skill screenshots from the same report. Check the heroes and levels detected."],
      "es": ["Indica niveles, estrellas y habilidades actuales antes de fijar objetivos.","En Gestionar héroes, importa capturas de EW y habilidades del mismo informe. Revisa los héroes y niveles detectados."],
      "pt-BR": ["Informe níveis, estrelas e habilidades atuais antes de definir metas.","Em Gerenciar heróis, importe capturas de EW e habilidades do mesmo relatório. Confira os heróis e níveis detectados."],
      "it": ["Inserisci livelli, stelle e abilità attuali prima di fissare gli obiettivi.","In Gestione eroi importa schermate di EW e abilità dello stesso rapporto. Verifica eroi e livelli rilevati."],
      "de": ["Gib aktuelle Stufen, Sterne und Fähigkeiten an, bevor du Ziele setzt.","Importiere in der Heldenverwaltung EW- und Fähigkeitsbilder desselben Berichts. Prüfe erkannte Helden und Stufen."]
    },
    gear: {
      "fr": ["Vérifie les pièces, niveaux et promotions de chaque héros avant de choisir les objectifs.","Pour gagner du temps, importe les captures d’équipements d’un rapport de bataille. Vérifie le côté du rapport et chaque pièce avant de valider."],
      "en": ["Check each hero’s gear, levels and promotions before setting goals.","You can import gear screenshots from a battle report. Check the side of the report and each item before confirming."],
      "es": ["Revisa las piezas, niveles y promociones de cada héroe antes de fijar objetivos.","Puedes importar capturas de equipo de un informe de batalla. Comprueba el lado del informe y cada pieza antes de confirmar."],
      "pt-BR": ["Confira itens, níveis e promoções de cada herói antes de definir metas.","Você pode importar capturas de equipamentos de um relatório de batalha. Confira o lado do relatório e cada item antes de confirmar."],
      "it": ["Controlla pezzi, livelli e promozioni di ogni eroe prima di fissare gli obiettivi.","Puoi importare schermate dell’equipaggiamento di un rapporto di battaglia. Verifica il lato del rapporto e ogni pezzo prima di confermare."],
      "de": ["Prüfe vor der Zielwahl Ausrüstung, Stufen und Aufwertungen jedes Helden.","Du kannst Ausrüstungsbilder eines Kampfberichts importieren. Prüfe vor der Bestätigung die Berichtsseite und jedes Teil."]
    },
    drone: {
      "fr": ["Indique le niveau du drone et les segments déjà terminés pour estimer le coût de ta cible.","Pour les composants, capture les six ensemble. Pour les puces, utilise leur import dédié. Vérifie les niveaux lus avant de valider."],
      "en": ["Enter your drone level and completed segments to estimate the cost of your target.","Capture all six components together. Use the separate chip import for chips. Review the detected levels before confirming."],
      "es": ["Indica el nivel del dron y los segmentos completados para estimar el coste del objetivo.","Captura los seis componentes juntos. Para los chips usa su importación específica. Revisa los niveles antes de confirmar."],
      "pt-BR": ["Informe o nível do drone e os segmentos concluídos para estimar o custo da meta.","Capture os seis componentes juntos. Para chips, use a importação específica. Confira os níveis antes de confirmar."],
      "it": ["Inserisci il livello del drone e i segmenti completati per stimare il costo dell’obiettivo.","Cattura insieme i sei componenti. Per i chip usa l’importazione dedicata. Verifica i livelli prima di confermare."],
      "de": ["Gib Drohnenstufe und abgeschlossene Abschnitte für die Kostenschätzung an.","Zeige alle sechs Komponenten auf einem Bild. Nutze für Chips den eigenen Import. Prüfe die erkannten Stufen vor der Bestätigung."]
    },
    gorilla: {
      "fr": ["Recopie les niveaux des trois entraînements, puis l’affinité et la promotion de ton Suzerain.","Dans Calcul des coûts, indique tes stocks et choisis une cible pour voir ce qui te manque."],
      "en": ["Copy the three training levels, then your Overlord’s bond and promotion.","In the cost calculator, enter your stocks and choose a goal to see what you still need."],
      "es": ["Copia los tres niveles de entrenamiento, el vínculo y la promoción del Señor Supremo.","En Cálculo de costes, indica tus existencias y elige un objetivo para ver qué te falta."],
      "pt-BR": ["Copie os três níveis de treino, o vínculo e a promoção do Soberano.","Em Cálculo de custos, informe os estoques e escolha uma meta para ver o que falta."],
      "it": ["Copia i tre livelli di allenamento, l’affinità e la promozione dell’Overlord.","In Calcolo costi inserisci le scorte e scegli un obiettivo per vedere cosa manca."],
      "de": ["Übertrage die drei Trainingsstufen, die Bindung und die Aufwertung des Overlords.","Gib in der Kostenberechnung deine Bestände an und wähle ein Ziel, um den Fehlbedarf zu sehen."]
    },
    armament: {
      "fr": ["Dans la Zone interdite, relève la zone, le dernier boss vaincu et la puissance affichée.","Pour simuler la suite, indique le rang, la progression de la pièce et tes stocks de matériaux, de noyaux et de pétrole."],
      "en": ["In the Restricted Area, note the zone, last boss defeated and displayed troop power.","To simulate upgrades, enter the rank, item progress and your stocks of materials, cores and oil."],
      "es": ["En «Entrenamiento de Área Restringida», anota el nivel del Área Restringida, el último jefe derrotado y el valor de «Poder».","Para simular mejoras, indica el rango, el progreso de la pieza y tus reservas de materiales, núcleos y petróleo."],
      "pt-BR": ["Em “Treinamento em Área Restrita”, anote o nível da Área Restrita, o último chefe derrotado e o valor de “Poder”.","Para simular melhorias, informe o grau, o progresso do item e os estoques de materiais, núcleos e petróleo."],
      "it": ["In «Addestramento Area Limitata», annota il livello dell’Area Limitata, l’ultimo boss sconfitto e il valore di «Potenza».","Per simulare miglioramenti inserisci grado, progressi del pezzo e scorte di materiali, nuclei e petrolio."],
      "de": ["Notiere unter „Sperrzonenausbildung“ das Sperrzonen-Lv., den letzten besiegten Boss und die angezeigte Kampfkraft.","Gib für die Simulation Rang, Fortschritt des Teils und Bestände an Material, Kernen und Öl an."]
    },
    resources: {
      "fr": ["Indique les stocks actuels et tes gains estimés pour prévoir quand tes objectifs seront accessibles.","Dans Inventaire / OCR, utilise des captures du même relevé. Vérifie les quantités et laisse les valeurs inconnues vides."],
      "en": ["Enter current stocks and estimated income to forecast when you can reach your goals.","In Inventory / OCR, use screenshots from the same inventory check. Verify quantities and leave unknown values blank."],
      "es": ["Indica existencias y ganancias estimadas para prever cuándo alcanzarás tus objetivos.","En Inventario / OCR, usa capturas del mismo registro. Comprueba las cantidades y deja en blanco los valores desconocidos."],
      "pt-BR": ["Informe estoques e ganhos estimados para prever quando poderá atingir suas metas.","Em Inventário / OCR, use capturas do mesmo registro. Confira as quantidades e deixe valores desconhecidos em branco."],
      "it": ["Inserisci scorte e guadagni stimati per prevedere quando raggiungerai gli obiettivi.","In Inventario / OCR usa schermate della stessa rilevazione. Verifica le quantità e lascia vuoti i valori ignoti."],
      "de": ["Gib aktuelle Bestände und geschätzte Erträge für die Zielprognose an.","Nutze unter Inventar / OCR Bilder derselben Bestandsaufnahme. Prüfe die Mengen und lass unbekannte Werte leer."]
    },
    vs: {
      "fr": ["Choisis le jour et la saison, puis indique ton objectif de points et ton score actuel.","Saisis les quantités que tu peux réellement dépenser. Vérifie le barème de ton serveur avant de comparer les points."],
      "en": ["Choose the day and season, then enter your target score and current points.","Enter amounts you can actually spend. Check your server’s scoring rules before comparing points."],
      "es": ["Elige el día y la temporada e indica tu objetivo y puntuación actual.","Introduce las cantidades que puedes gastar. Comprueba la tabla de tu servidor antes de comparar puntos."],
      "pt-BR": ["Escolha o dia e a temporada e informe a meta e a pontuação atual.","Insira as quantidades que pode gastar. Confira a tabela do servidor antes de comparar pontos."],
      "it": ["Scegli giorno e stagione, poi inserisci obiettivo e punteggio attuale.","Indica le quantità che puoi spendere. Controlla la tabella del server prima di confrontare i punti."],
      "de": ["Wähle Tag und Saison und gib Punkteziel und aktuellen Punktestand an.","Trage nur verfügbare Mengen ein. Prüfe vor dem Vergleich die Punktetabelle deines Servers."]
    },
    rules: {
      "fr": ["Vérifie ton serveur, ta saison et ton QG. Choisis ensuite tes raccourcis et tes préférences de suivi.","Exporte une sauvegarde JSON avant tout remplacement de données. Pour la restaurer, utilise Importer JSON."],
      "en": ["Check your server, season and HQ. Then set up your shortcuts and tracking preferences.","Export a JSON backup before replacing data. Use Import JSON to restore it."],
      "es": ["Comprueba tu servidor, temporada y cuartel general. Elige accesos directos y preferencias de seguimiento.","Exporta una copia JSON antes de reemplazar datos. Usa Importar JSON para restaurarla."],
      "pt-BR": ["Confira servidor, temporada e QG. Escolha atalhos e preferências de acompanhamento.","Exporte um backup JSON antes de substituir dados. Use Importar JSON para restaurá-lo."],
      "it": ["Verifica server, stagione e QG. Scegli scorciatoie e preferenze di monitoraggio.","Esporta un backup JSON prima di sostituire i dati. Usa Importa JSON per ripristinarlo."],
      "de": ["Prüfe Server, Saison und Hauptquartier. Wähle Verknüpfungen und Einstellungen für die Fortschrittsanzeige.","Exportiere vor dem Ersetzen von Daten eine JSON-Sicherung. Mit JSON importieren stellst du sie wieder her."]
    }
  };
  const seen = new Set();
  let current = null;
  let displayedLanguage = null;

  function firstVisit(id) {
    if (seen.has(id)) return false;
    seen.add(id);
    // UI preference only. Do not touch the player's state or JSON exports.
    const key = "lwpt.guide.v1." + id;
    try {
      if (localStorage.getItem(key) === "1") return false;
      localStorage.setItem(key, "1");
    } catch {
      // Storage unavailable: the in-memory set still covers this page session.
    }
    return true;
  }

  return function showGuide(id, lang, label) {
    const panel = document.getElementById("sectionGuide");
    if (!id || !Object.hasOwn(tips, id)) {
      panel.hidden = true;
      current = null;
      return;
    }
    if (id === current && displayedLanguage === lang) return;
    const trigger = panel.querySelector("summary");
    const close = panel.querySelector("button");
    const copy = tips[id][lang] || tips[id].en;
    trigger.textContent = (titles[lang] || titles.en) + " · " + label;
    panel.querySelectorAll("li").forEach((item,i) => { item.textContent = copy[i]; });
    close.textContent = tr("Fermer");
    close.onclick = event => {
      event.stopPropagation();
      panel.open = false;
      trigger.focus({preventScroll:true});
    };
    if (current !== id) panel.open = firstVisit(id);
    current = id;
    displayedLanguage = lang;
    panel.hidden = false;
  };
})();
