const sectionGuide = (() => {
  const titles = {fr:"Guide",en:"Quick guide",es:"Guía rápida","pt-BR":"Guia rápido",it:"Guida rapida",de:"Kurzanleitung"};
  const tips={
  "dashboard": {
    "pics": [
      "team",
      "stock",
      "check"
    ],
    "rows": [
      [
        "Ouvre une escouade pour vérifier ses cinq places.",
        "Actualise tes stocks avant de lire les prévisions.",
        "Confirme une amélioration après l’avoir faite en jeu."
      ],
      [
        "Open a squad and check its five slots.",
        "Update your stocks before reading forecasts.",
        "Confirm an upgrade after making it in the game."
      ],
      [
        "Abre un escuadrón y revisa sus cinco posiciones.",
        "Actualiza las existencias antes de ver las previsiones.",
        "Confirma la mejora después de aplicarla en el juego."
      ],
      [
        "Abra um esquadrão e confira as cinco posições.",
        "Atualize os estoques antes de ver as previsões.",
        "Confirme a melhoria depois de aplicá-la no jogo."
      ],
      [
        "Apri una squadra e controlla i cinque posti.",
        "Aggiorna le scorte prima di leggere le previsioni.",
        "Conferma il potenziamento dopo averlo fatto nel gioco."
      ],
      [
        "Öffne einen Trupp und prüfe alle fünf Plätze.",
        "Aktualisiere vor der Prognose deine Vorräte.",
        "Bestätige das Upgrade erst nach der Verbesserung im Spiel."
      ]
    ]
  },
  "squads": {
    "pics": [
      "reports",
      "side",
      "wall",
      "team"
    ],
    "rows": [
      [
        "Dans Imports, commence par trois captures du même rapport par escouade.",
        "Choisis ton côté et vérifie les héros avant de valider.",
        "Complète les niveaux et puissances avec la formation défensive du mur.",
        "Dans Composition, vérifie les deux places avant et les trois arrière."
      ],
      [
        "In Imports, start with three shots from one battle report per squad.",
        "Select your side and check the heroes before confirming.",
        "Add levels and power from the wall’s defense formation.",
        "In Composition, check the two front and three back slots."
      ],
      [
        "En Importaciones, empieza con tres capturas de un mismo informe por escuadrón.",
        "Elige tu lado y revisa los héroes antes de confirmar.",
        "Completa niveles y poder con la formación defensiva de la muralla.",
        "En Composición, revisa dos posiciones delante y tres detrás."
      ],
      [
        "Em Importações, comece com três capturas do mesmo relatório por esquadrão.",
        "Escolha seu lado e confira os heróis antes de confirmar.",
        "Complete níveis e poder com a formação defensiva da muralha.",
        "Em Composição, confira duas posições na frente e três atrás."
      ],
      [
        "In Importazioni, inizia con tre schermate dello stesso rapporto per squadra.",
        "Scegli il tuo lato e verifica gli eroi prima di confermare.",
        "Completa livelli e potenza con la formazione difensiva delle mura.",
        "In Composizione, controlla due posti davanti e tre dietro."
      ],
      [
        "Starte unter Importe mit drei Bildern desselben Kampfberichts pro Trupp.",
        "Wähle deine Seite und prüfe die Helden vor dem Bestätigen.",
        "Ergänze Stufen und Stärke mit der Verteidigungsformation der Mauer.",
        "Prüfe in der Aufstellung zwei Plätze vorne und drei hinten."
      ]
    ]
  },
  "history": {
    "pics": [
      "wall",
      "date",
      "trend"
    ],
    "rows": [
      [
        "Sur le mur, capture la formation avec les puissances visibles.",
        "Vérifie la date et chaque valeur avant d’enregistrer.",
        "Compare deux relevés de la même escouade sur la période choisie."
      ],
      [
        "Capture the wall formation with power values visible.",
        "Check the date and each value before saving.",
        "Compare two readings for the same squad over the selected period."
      ],
      [
        "Captura la formación de la muralla con el poder visible.",
        "Revisa la fecha y cada valor antes de guardar.",
        "Compara dos registros del mismo escuadrón en el periodo elegido."
      ],
      [
        "Capture a formação da muralha com o poder visível.",
        "Confira a data e cada valor antes de salvar.",
        "Compare dois registros do mesmo esquadrão no período escolhido."
      ],
      [
        "Cattura la formazione delle mura con la potenza visibile.",
        "Controlla la data e ogni valore prima di salvare.",
        "Confronta due rilevazioni della stessa squadra nel periodo scelto."
      ],
      [
        "Fotografiere die Mauerformation mit sichtbaren Stärkewerten.",
        "Prüfe vor dem Speichern Datum und Werte.",
        "Vergleiche im gewählten Zeitraum zwei Werte desselben Trupps."
      ]
    ]
  },
  "heroes": {
    "pics": [
      "stars",
      "skills",
      "levels"
    ],
    "rows": [
      [
        "Dans la fiche du héros, recopie son niveau et ses étoiles.",
        "Dans Gestion, importe les vues EW et compétences du même rapport.",
        "Vérifie les niveaux lus avant de fixer tes objectifs."
      ],
      [
        "Enter the level and stars shown on the hero’s card.",
        "In Management, import EW and skills from the same report.",
        "Check the detected levels before setting targets."
      ],
      [
        "Copia el nivel y las estrellas de la ficha del héroe.",
        "En Gestión, importa EW y habilidades del mismo informe.",
        "Revisa los niveles detectados antes de fijar metas."
      ],
      [
        "Copie o nível e as estrelas da ficha do herói.",
        "Em Gestão, importe EW e habilidades do mesmo relatório.",
        "Confira os níveis detectados antes de definir metas."
      ],
      [
        "Copia livello e stelle dalla scheda dell’eroe.",
        "In Gestione, importa EW e abilità dallo stesso rapporto.",
        "Controlla i livelli rilevati prima di fissare gli obiettivi."
      ],
      [
        "Übertrage Stufe und Sterne aus dem Heldenprofil.",
        "Importiere in der Verwaltung EW und Fähigkeiten aus demselben Bericht.",
        "Prüfe die erkannten Stufen vor der Zielwahl."
      ]
    ]
  },
  "gear": {
    "pics": [
      "gear",
      "side",
      "levels"
    ],
    "rows": [
      [
        "Dans le rapport de bataille, capture la vue Équipements.",
        "Vérifie ton côté et le héros associé à chaque pièce.",
        "Corrige niveaux et promotions avant de choisir tes cibles."
      ],
      [
        "Capture the equipment view in the battle report.",
        "Check your side and the hero wearing each item.",
        "Correct levels and promotions before setting targets."
      ],
      [
        "Captura la vista de equipo del informe de batalla.",
        "Revisa tu lado y el héroe de cada pieza.",
        "Corrige niveles y ascensos antes de fijar objetivos."
      ],
      [
        "Capture a tela de equipamentos do relatório de batalha.",
        "Confira seu lado e o herói de cada peça.",
        "Corrija níveis e promoções antes de definir metas."
      ],
      [
        "Cattura la schermata equipaggiamento del rapporto di battaglia.",
        "Controlla il tuo lato e l’eroe di ogni pezzo.",
        "Correggi livelli e promozioni prima di scegliere gli obiettivi."
      ],
      [
        "Erfasse die Ausrüstungsansicht im Kampfbericht.",
        "Prüfe deine Seite und den Helden zu jedem Teil.",
        "Korrigiere Stufen und Aufwertungen vor der Zielwahl."
      ]
    ]
  },
  "drone": {
    "pics": [
      "segment",
      "six",
      "chips"
    ],
    "rows": [
      [
        "Recopie le niveau du drone et les segments déjà terminés.",
        "Capture les six composants ensemble pour leur import.",
        "Importe les puces séparément et vérifie leurs niveaux."
      ],
      [
        "Enter the drone level and completed segments.",
        "Capture all six components together for import.",
        "Import chips separately and check their levels."
      ],
      [
        "Introduce el nivel del dron y los segmentos completados.",
        "Captura los seis componentes juntos para importarlos.",
        "Importa los chips aparte y revisa sus niveles."
      ],
      [
        "Informe o nível do drone e os segmentos concluídos.",
        "Capture os seis componentes juntos para importar.",
        "Importe os chips separadamente e confira os níveis."
      ],
      [
        "Inserisci il livello del drone e i segmenti completati.",
        "Cattura insieme i sei componenti da importare.",
        "Importa i chip separatamente e controlla i livelli."
      ],
      [
        "Trage Drohnenstufe und abgeschlossene Abschnitte ein.",
        "Erfasse alle sechs Komponenten in einem Bild.",
        "Importiere Chips getrennt und prüfe die Stufen."
      ]
    ]
  },
  "gorilla": {
    "pics": [
      "training",
      "bond",
      "cap"
    ],
    "rows": [
      [
        "Recopie les trois niveaux d’entraînement du Suzerain.",
        "Renseigne ton grade d’affinité et tes badges.",
        "Seule la progression permise par l’entraînement compte pour le VS."
      ],
      [
        "Enter all three Overlord training levels.",
        "Enter your affinity rank and badges.",
        "Only progress allowed by training counts for VS."
      ],
      [
        "Copia los tres niveles de entrenamiento del Señor Supremo.",
        "Indica tu rango de afinidad y tus insignias.",
        "Solo el avance permitido por el entrenamiento cuenta para VS."
      ],
      [
        "Copie os três níveis de treinamento do Soberano.",
        "Informe seu grau de vínculo e suas insígnias.",
        "Só o avanço permitido pelo treinamento conta no VS."
      ],
      [
        "Copia i tre livelli di addestramento dell’Overlord.",
        "Inserisci il grado di affinità e i distintivi.",
        "Solo i progressi consentiti dall’addestramento contano per VS."
      ],
      [
        "Übertrage alle drei Trainingsstufen.",
        "Trage Bindungsrang und Abzeichen ein.",
        "Für VS zählt nur der durch Training erlaubte Fortschritt."
      ]
    ]
  },
  "armament": {
    "pics": [
      "zone",
      "percent",
      "stock"
    ],
    "rows": [
      [
        "Dans la Zone interdite, relève le dernier boss vaincu.",
        "Reporte la pièce en cours et son pourcentage dans Progression.",
        "Compare le coût avec tes matériaux, noyaux et pétrole."
      ],
      [
        "In the Restricted Area, check the last boss you defeated.",
        "In Progress, enter your current piece and percentage.",
        "Compare costs with your materials, cores and oil."
      ],
      [
        "En Área Restringida, identifica al último jefe derrotado.",
        "En Progreso, indica la pieza actual y su porcentaje.",
        "Compara el coste con tus materiales, núcleos y petróleo."
      ],
      [
        "Na Área Restrita, confira o último chefe derrotado.",
        "Em Progresso, informe a peça atual e a porcentagem.",
        "Compare o custo com seus materiais, núcleos e petróleo."
      ],
      [
        "Nell’Area Limitata controlla l’ultimo boss sconfitto.",
        "In Progressi indica il pezzo attuale e la percentuale.",
        "Confronta il costo con materiali, nuclei e petrolio."
      ],
      [
        "Prüfe in der Sperrzone den zuletzt besiegten Boss.",
        "Trage unter Fortschritt das aktuelle Teil und den Prozentsatz ein.",
        "Vergleiche die Kosten mit Material, Kernen und Öl."
      ]
    ]
  },
  "resources": {
    "pics": [
      "stock",
      "grid",
      "selection"
    ],
    "rows": [
      [
        "Saisis le stock actuel sans y ajouter les gains prévus.",
        "Dans Inventaire / OCR, importe les captures du même relevé.",
        "Vérifie les quantités et confirme seulement les lignes cochées."
      ],
      [
        "Enter your current inventory, keeping expected gains separate.",
        "Under Inventory / OCR, import shots taken at the same time.",
        "Verify the quantities and confirm only the checked items."
      ],
      [
        "Anota las existencias actuales sin sumar ganancias previstas.",
        "En Inventario / OCR, importa capturas del mismo momento.",
        "Revisa las cantidades y confirma solo los objetos marcados."
      ],
      [
        "Informe o estoque atual sem somar ganhos previstos.",
        "Em Inventário / OCR, importe capturas do mesmo momento.",
        "Confira as quantidades e confirme apenas os itens marcados."
      ],
      [
        "Inserisci le scorte attuali senza aggiungere i guadagni previsti.",
        "In Inventario / OCR importa schermate dello stesso momento.",
        "Controlla le quantità e conferma solo gli oggetti selezionati."
      ],
      [
        "Trage deine Vorräte ohne erwartete Gewinne ein.",
        "Importiere unter Inventar / OCR Bilder vom selben Zeitpunkt.",
        "Prüfe die Mengen und bestätige nur markierte Gegenstände."
      ]
    ]
  },
  "vs": {
    "pics": [
      "day",
      "target",
      "tier"
    ],
    "rows": [
      [
        "Choisis le jour et saisis tes points déjà gagnés.",
        "Active « Sans objectif » pour explorer ton maximum.",
        "« Tout utiliser » respecte les paliers connus sans dépenser ton stock."
      ],
      [
        "Pick the day and enter points already earned.",
        "Use no-target mode to explore your maximum.",
        "Use all respects known milestones without spending inventory."
      ],
      [
        "Elige el día e indica los puntos ya ganados.",
        "Activa el modo sin objetivo para ver tu máximo.",
        "Usar todo respeta los hitos conocidos sin gastar existencias."
      ],
      [
        "Escolha o dia e informe os pontos já ganhos.",
        "Ative o modo sem meta para ver seu máximo.",
        "Usar tudo respeita os patamares conhecidos sem gastar seu estoque."
      ],
      [
        "Scegli il giorno e inserisci i punti già ottenuti.",
        "Attiva la modalità senza obiettivo per vedere il massimo.",
        "Usa tutto rispetta le soglie note senza consumare scorte."
      ],
      [
        "Wähle den Tag und trage bereits erzielte Punkte ein.",
        "Teste dein Maximum ohne Zielvorgabe.",
        "Alles verwenden berücksichtigt bekannte Stufen und verbraucht keine Vorräte."
      ]
    ]
  },
  "rules": {
    "pics": [
      "export",
      "restore",
      "offline"
    ],
    "rows": [
      [
        "Exporte ton JSON avant de changer de navigateur.",
        "Sauvegarde aussi la destination avant de confirmer le remplacement.",
        "En ligne, attends la disponibilité hors connexion avant de partir."
      ],
      [
        "Export your JSON before changing browsers.",
        "Back up the destination too before confirming replacement.",
        "While online, wait for offline readiness before leaving."
      ],
      [
        "Exporta el JSON antes de cambiar de navegador.",
        "Guarda también el destino antes de confirmar el reemplazo.",
        "Con conexión, espera a que esté disponible sin conexión."
      ],
      [
        "Exporte o JSON antes de mudar de navegador.",
        "Salve também o destino antes de confirmar a substituição.",
        "Com internet, aguarde a indicação de acesso offline."
      ],
      [
        "Esporta il JSON prima di cambiare browser.",
        "Salva anche la destinazione prima di confermare la sostituzione.",
        "Mentre sei online, attendi la disponibilità offline."
      ],
      [
        "Exportiere vor dem Browserwechsel die JSON-Datei.",
        "Sichere auch die Zieldaten, bevor du das Ersetzen bestätigst.",
        "Warte online, bis die Offline-Verfügbarkeit bestätigt ist."
      ]
    ]
  },
  "report": {
    "pics": [
      "ew",
      "gear",
      "skill",
      "side"
    ],
    "rows": [
      [
        "Dans le rapport de bataille, capture les armes exclusives de ton escouade.",
        "Capture ensuite ses équipements dans ce même rapport.",
        "Ajoute la vue des compétences pour compléter le trio.",
        "À l’import, vérifie le côté, les héros et les niveaux avant validation."
      ],
      [
        "Capture your squad’s exclusive weapons in the battle report.",
        "Capture its equipment in the same report.",
        "Add the skills view to complete the set.",
        "Check your side, heroes and levels before confirming the import."
      ],
      [
        "Captura las armas exclusivas del escuadrón en el informe de batalla.",
        "Captura su equipo en el mismo informe.",
        "Añade la vista de habilidades para completar el trío.",
        "Verifica tu lado, héroes y niveles antes de confirmar la importación."
      ],
      [
        "Capture as armas exclusivas do esquadrão no relatório de batalha.",
        "Capture os equipamentos no mesmo relatório.",
        "Adicione a tela de habilidades para completar o trio.",
        "Confira seu lado, heróis e níveis antes de confirmar a importação."
      ],
      [
        "Cattura le armi esclusive della squadra nel rapporto di battaglia.",
        "Cattura l’equipaggiamento nello stesso rapporto.",
        "Aggiungi la schermata abilità per completare il trio.",
        "Controlla lato, eroi e livelli prima di confermare l’importazione."
      ],
      [
        "Erfasse die exklusiven Waffen deines Trupps im Kampfbericht.",
        "Erfasse seine Ausrüstung im selben Bericht.",
        "Ergänze die Ansicht der Fähigkeiten als drittes Bild.",
        "Prüfe Seite, Helden und Stufen vor dem Import."
      ]
    ]
  },
  "wall": {
    "pics": [
      "wall",
      "team",
      "check"
    ],
    "rows": [
      [
        "Dans le jeu, ouvre la formation défensive du mur.",
        "Garde les cinq portraits visibles, sans héros masqué par le Suzerain.",
        "Vérifie les positions et niveaux détectés avant d’appliquer."
      ],
      [
        "Open the wall’s defense formation in the game.",
        "Keep all five portraits visible without the Overlord covering a hero.",
        "Check detected positions and levels before applying."
      ],
      [
        "Abre la formación defensiva de la muralla en el juego.",
        "Deja visibles los cinco retratos sin que el Señor Supremo los tape.",
        "Revisa posiciones y niveles antes de aplicar."
      ],
      [
        "Abra a formação defensiva da muralha no jogo.",
        "Deixe os cinco retratos visíveis sem o Soberano cobrir heróis.",
        "Confira posições e níveis antes de aplicar."
      ],
      [
        "Apri la formazione difensiva delle mura nel gioco.",
        "Lascia visibili i cinque ritratti senza coprirli con l’Overlord.",
        "Verifica posizioni e livelli prima di applicare."
      ],
      [
        "Öffne im Spiel die Verteidigungsformation der Mauer.",
        "Alle fünf Porträts müssen ohne Überdeckung durch den Overlord sichtbar sein.",
        "Prüfe Positionen und Stufen vor dem Übernehmen."
      ]
    ]
  },
  "inventory": {
    "pics": [
      "grid",
      "count",
      "selection"
    ],
    "rows": [
      [
        "Dans Inventaire → Spécial, garde les quatre colonnes visibles.",
        "Vérifie l’objet et les milliers lus sur chaque ligne.",
        "Décoche les valeurs douteuses avant de confirmer les stocks."
      ],
      [
        "In Inventory → Special, keep all four columns visible.",
        "Check the item and thousands separators in each row.",
        "Uncheck uncertain values before confirming stocks."
      ],
      [
        "En Inventario → Especial, muestra las cuatro columnas.",
        "Comprueba el objeto y los separadores de miles de cada fila.",
        "Desmarca los valores dudosos antes de confirmar existencias."
      ],
      [
        "Em Inventário → Especial, mostre as quatro colunas.",
        "Confira o item e os separadores de milhar em cada linha.",
        "Desmarque os valores incertos antes de confirmar o estoque."
      ],
      [
        "In Inventario → Speciale, mostra tutte e quattro le colonne.",
        "Verifica oggetto e separatori delle migliaia in ogni riga.",
        "Deseleziona i valori incerti prima di confermare le scorte."
      ],
      [
        "Zeige im Spezialbereich des Inventars alle vier Spalten.",
        "Prüfe Gegenstand und Tausendertrennzeichen in jeder Zeile.",
        "Entferne vor der Bestätigung Häkchen bei unsicheren Werten."
      ]
    ]
  },
  "spend": {
    "pics": [
      "check",
      "subtract",
      "same",
      "pending"
    ],
    "rows": [
      [
        "Confirme uniquement un palier déjà atteint dans le jeu.",
        "Déduis la dépense si le stock affiché date d’avant l’achat.",
        "Si ton stock est déjà à jour, évite une seconde déduction.",
        "En cas de doute, ne déduis rien et actualise le stock ensuite."
      ],
      [
        "Confirm only a milestone already reached in the game.",
        "Deduct the cost if the saved stock predates the purchase.",
        "If stock is up to date, avoid deducting twice.",
        "If unsure, skip deduction and update stock later."
      ],
      [
        "Confirma solo un hito ya alcanzado en el juego.",
        "Descuenta el gasto si las existencias son anteriores a la compra.",
        "Si ya actualizaste las existencias, evita descontar dos veces.",
        "En caso de duda, no descuentes nada y actualiza después."
      ],
      [
        "Confirme apenas um patamar já alcançado no jogo.",
        "Desconte o gasto se o estoque for anterior à compra.",
        "Se o estoque já está atualizado, evite descontar duas vezes.",
        "Na dúvida, não desconte nada e atualize o estoque depois."
      ],
      [
        "Conferma solo una soglia già raggiunta nel gioco.",
        "Sottrai il costo se le scorte risalgono a prima dell’acquisto.",
        "Se le scorte sono aggiornate, evita una seconda detrazione.",
        "Nel dubbio non sottrarre nulla e aggiorna le scorte dopo."
      ],
      [
        "Bestätige nur eine im Spiel bereits erreichte Stufe.",
        "Ziehe die Kosten ab, wenn der Bestand noch von vor dem Kauf stammt.",
        "Ist der Bestand aktuell, ziehe die Kosten nicht erneut ab.",
        "Im Zweifel nichts abziehen und später den Bestand aktualisieren."
      ]
    ]
  }
};
  const codes = ['fr','en','es','pt-BR','it','de'];
  const labels = {
    report:['Rapport de bataille','Battle report','Informe de batalla','Relatório de batalha','Rapporto di battaglia','Kampfbericht'],
    wall:['Mur','Wall','Muralla','Muralha','Mura','Mauer'],
    inventory:['Inventaire / OCR','Inventory / OCR','Inventario / OCR','Inventário / OCR','Inventario / OCR','Inventar / OCR'],
    diagram:['Schéma','Diagram','Esquema','Esquema','Schema','Schema']
  };
  const css=document.createElement('style');
  css.textContent=`
  .spend-dialog button.lwHelp,#view button.lwHelp{box-sizing:border-box;display:inline-grid;place-items:center;width:44px;min-width:44px;height:44px;flex:0 0 44px;vertical-align:middle;padding:0;margin:0;background:none;border:0;box-shadow:none;color:var(--green);cursor:pointer}
  .lwHelp span{display:grid;place-items:center;border:1.5px solid;border-radius:50%;width:23px;height:23px;font:700 16px system-ui;background:var(--ui-inset)}
  .lwHelp:hover span{box-shadow:0 0 0 3px #61dcbc33}
  .lwHelp:focus-visible,#taskHelp :focus-visible{outline:3px solid #eab755;outline-offset:1px}
  #taskHelp{padding:0;margin:auto;color:#edf7ff;background:#0d1c2c;border:1px solid #39546c;border-radius:20px;width:min(430px,95vw);max-width:95vw;overflow:hidden;box-shadow:0 16px 62px #0008;font:500 15px/1.36 system-ui;text-align:left}
  #taskHelp::backdrop{background:#030a14bb}
  #taskHelp .sheet{display:flex;flex-direction:column;max-height:88vh;max-height:88dvh}
  #taskHelp .top{display:flex;align-items:center;gap:10px;padding:11px 12px;border-bottom:1px solid #31455a;background:#132940}
  #taskHelp .top img{width:44px;height:44px;border-radius:50%}
  #taskHelp h2{margin:0;font:700 17px/1.2 system-ui;color:inherit;overflow-wrap:anywhere}
  #taskHelp .top small{color:#85eacf;font:700 11px system-ui;letter-spacing:1px;text-transform:uppercase}
  #taskHelp .exit{margin:0 0 0 auto;flex:none;height:44px;width:44px;padding:0;background:#213d54;color:#fff;border:1px solid #52697e;border-radius:13px;font:400 26px/1 system-ui;cursor:pointer}
  #taskHelp ol{margin:0;padding:16px 14px 17px;list-style:none;overflow:auto;overscroll-behavior:contain}
  #taskHelp li{display:flex;align-items:center;gap:12px;position:relative;margin:0;padding:0}
  #taskHelp li:nth-child(even){flex-direction:row-reverse}
  #taskHelp li+li{margin-top:24px}
  #taskHelp li+li:before{content:"";position:absolute;top:-21px;left:calc(50% - 7px);width:14px;height:17px;background:#68dabd;clip-path:polygon(41% 0,59% 0,59% 64%,90% 38%,100% 53%,50% 100%,0 53%,10% 38%,41% 64%)}
  #taskHelp .visual{flex:0 0 37%;position:relative;min-width:0}
  #taskHelp li:last-child .visual{flex-basis:45%}
  #taskHelp .num{position:absolute;left:-5px;top:-6px;background:#ffd16a;color:#172334;width:25px;height:25px;display:grid;place-items:center;border-radius:9px;box-shadow:0 0 0 2px #0d1c2c;font:bold 14px system-ui;pointer-events:none}
  #taskHelp .caption{flex:1;min-width:0;overflow-wrap:anywhere}
  #taskHelp .caption small{display:block;margin-bottom:3px;font:650 11px system-ui;color:#8dddd2}
  #taskHelp svg,#taskHelp .photo{display:block;width:100%;height:auto;background:#152d44;border:1px solid #39546c;border-radius:12px;box-sizing:border-box}
  #taskHelp .photo{padding:0;position:relative;overflow:hidden;cursor:zoom-in}
  #taskHelp .photo img{display:block;width:100%;height:clamp(76px,23vw,99px);object-fit:cover;object-position:50% 39%}
  #taskHelp .photo b{position:absolute;bottom:2px;right:2px;border-radius:8px;background:#0d1c2ce8;color:white;font:600 18px system-ui;padding:1px 6px}
  @media(max-width:355px){#taskHelp{font-size:14px}#taskHelp ol{padding-inline:11px}#taskHelp li{gap:9px}}
  `;
  document.head.append(css);
  // Static examples only. No reads of player state, files or profile storage.
  function sketch(k){
    const mint='#67ebca',gold='#ffcf72',ice='#e4f4ff',blue='#73adff',dim='#395975';
    const rect=(x,y,w,h,c=dim)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`;
    const line=(d,c=mint,w=3)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const txt=(x,y,s,c=ice,size=13)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-family="system-ui" font-size="${size}" font-weight="700">${s}</text>`;
    const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
    const tick=(x,y)=>line(`M${x} ${y}l4 4 8 -9`);
    const arrow=line('M50 40h16m-6 -6 6 6 -6 6',gold);
    const field=(x,y,s)=>rect(x,y,35,24,'#0b1d31')+txt(x+17.5,y+17,s);
    const coin=(x,y,c)=>dot(x,y,8,c)+dot(x,y,5,'#183248')+dot(x,y,3,c);
    let art='';
    switch(k){
      case 'subtract':case 'same':case 'pending':
        art=txt(58,30,({subtract:'120 − 40',same:'80 − 0',pending:'?'})[k],gold,16)+rect(28,38,60,27,'#0b1d31')+txt(58,57,k==='pending'?'↻':'80',mint,17);break;
      case 'team':
        art=repeat(5,i=>{const x=[44,72,30,58,86][i],y=i<2?24:53,c=i<2?gold:mint;
          return rect(x-12,y-11,24,23,'#0b2034')+dot(x,y-3,4,c)+line(`M${x-6} ${y+6}q6 -8 12 0`,c,4)});
        break;
      case 'stock':case 'training':
        art=repeat(3,i=>{const y=18+i*21;return (k==='stock'?coin(25,y,[gold,blue,mint][i]):txt(25,y+4,i+1,mint))+rect(39,y-5,[25,15,20][i],9)+txt(86,y+4,(k==='stock'?[120,45,80]:[310,305,308])[i])});break;
      case 'check':case 'selection':case 'side':
        art=repeat(2,i=>{const x=14+i*47;return rect(x,15,42,47,i?dim:mint)+rect(x+2,17,38,43,'#0c2134')+
          (k==='side'?repeat(3,j=>dot(x+10+j*11,31,4,i?blue:mint)):txt(x+21,36,i?'?':120,i?gold:ice))+
          (i?rect(x+14,43,14,13):tick(x+15,49))});break;
      case 'date':case 'day':
        art=rect(19,18,36,41,ice)+rect(19,16,36,11,gold)+txt(37,48,'12','#112334',17)+rect(63,20,38,6)+txt(82,44,k==='date'?'12 M':'+500',mint,12)+tick(75,56);break;
      case 'trend':art=line('M16 17v45h86',dim)+line('M23 52l23 -9 19 3 30 -23')+dot(23,52,4,blue)+dot(95,23,5,gold)+txt(47,28,'+1 M',mint);break;
      case 'stars':art=field(41,14,'120')+repeat(5,i=>txt(22+i*18,59,'★',i<3?gold:dim,17));break;
      case 'levels':art=field(10,28,'15')+arrow+field(71,28,'20');break;
      case 'segment':case 'percent':
        art=txt(58,31,k==='segment'?'Lv. 80':'60%',ice,17)+repeat(5,i=>rect(15+i*18,44,15,12,i<3?mint:dim));break;
      case 'six':case 'chips':case 'grid':
        art=repeat(k==='grid'?8:6,i=>{const n=k==='grid'?4:3,x=58+((i%n)-(n-1)/2)*23,y=26+Math.floor(i/n)*24,c=[gold,blue,mint][i%3];
          return rect(x-10,y-10,20,20,'#091d30')+(k==='grid'?coin(x,y, c):k==='chips'?rect(x-6,y-6,12,12,c)+dot(x,y,3,dim):line(`M${x} ${y-7}l7 7 -7 7 -7 -7z`,c,3))});break;
      case 'bond':art=txt(59,31,'VIII',ice,21)+coin(37,52,gold)+txt(72,57,120);break;
      case 'cap':art=txt(58,23,'VIII → X',mint,15)+line('M80 31v28',gold)+rect(16,37,59,10,mint)+rect(85,37,16,10,dim)+txt(49,63,'−40',ice);break;
      case 'zone':art=repeat(3,i=>rect(18+i*28,24,25,28,i===1?mint:dim)+txt(31+i*28,43,4+i,i===1?'#091d30':ice))+tick(53,62);break;
      case 'count':art=coin(58,20,gold)+rect(17,33,82,28,'#0b1d31')+txt(58,53,'12 345',ice,17);break;
      case 'target':art=txt(58,27,'VS',gold,16)+rect(33,37,50,23,mint)+dot(71,48,9,'#10253c');break;
      case 'tier':art=txt(55,22,'7 000')+rect(13,29,90,10,dim)+rect(13,29,76,10,mint)+txt(42,58,'6 900',mint,14)+txt(89,58,'100',gold);break;
      case 'export':case 'restore':
        art=rect(19,18,50,41,ice)+txt(44,43,'JSON','#10253c')+line(k==='export'?'M88 20v28m-8 -8 8 8 8 -8':'M88 49V21m-8 8 8 -8 8 8')+line('M76 56h24',dim);break;
      case 'offline':art=line('M24 31Q50 6 76 31M33 40Q50 23 67 40M41 49Q50 40 59 49',blue,4)+dot(50,57,3,blue)+line('M25 15L74 63',ice)+tick(84,43);break;
    }
    return '<svg aria-hidden="true" viewBox="0 0 116 76">'+art+'</svg>';
  }
  const modal=document.createElement('dialog');
  modal.id='taskHelp';
  modal.setAttribute('aria-labelledby','taskTitle');
  document.body.append(modal);
  let trigger;
  modal.addEventListener('close',()=>trigger?.focus({preventScroll:true}));
  function title(id,i){if(id==='spend')return tr('Dépense réelle');return labels[id]?.[i]||tr(navLabels[id])}
  function photo(key){
    const x=importExampleFiles[key];
    return '<button type="button" class="photo" data-zoom="'+key+'" aria-haspopup="dialog" aria-label="'+esc(tr(x.label)+' · '+tr('Appuie pour agrandir'))+'"><img src="'+x.path+'" alt=""><b aria-hidden="true">＋</b></button>';
  }
  function show(b){
    const id=b.dataset.help,i=codes.indexOf(b.lang),task=tips[id];
    trigger=b;
    const steps=task.pics.map((pic,n)=>{
      const key=({reports:'ew',skill:'skills'})[pic]||pic;
      const example=importExampleFiles[key];
      const art=pic==='skills'?photo('ew')+photo('skills'):example?photo(key):sketch(pic);
      const label=pic==='skills'?'EW + '+tr(example.label):example?tr(example.label):labels.diagram[i];
      return '<li><div class="visual">'+art+'<span class="num">'+(n+1)+'</span></div><div class="caption"><small>'+esc(label)+'</small>'+esc(task.rows[i][n])+'</div></li>';
    });
    modal.lang=b.lang;
    modal.innerHTML='<div class="sheet"><div class="top"><img alt="" src="app-icon-192.png?v=1.16.11"><div><small>'+titles[b.lang]+'</small><h2 id="taskTitle">'+esc(title(id,i))+'</h2></div><button type="button" class="exit" aria-label="'+esc(tr('Fermer'))+'" autofocus>×</button></div><ol tabindex="0">'+steps.join('')+'</ol></div>';
    modal.showModal();
    modal.querySelector('.exit').focus();
  }
  window.addEventListener('click',e=>{
    const b=e.target.closest('button.lwHelp');
    if(!b&&!modal.contains(e.target))return;
    e.stopPropagation();
    const zoom=e.target.closest('[data-zoom]');
    if(b)show(b);
    else if(zoom)openImportExample(zoom.dataset.zoom,zoom);
    else if(e.target.closest('.exit'))modal.close();
  },true);
  function helpButton(id,lang){
    const b=document.createElement('button');
    b.type='button';b.className='lwHelp';b.dataset.help=id;b.lang=lang;
    b.innerHTML='<span aria-hidden="true">?</span>';
    b.setAttribute('aria-label',titles[lang]+' · '+title(id,codes.indexOf(lang)));
    b.setAttribute('aria-haspopup','dialog');
    return b;
  }
  document.addEventListener('beforetoggle',e=>{
    if(e.newState!=='open'||!e.target.matches('dialog.spend-dialog'))return;
    const legend=e.target.querySelector('fieldset legend');
    if(legend&&!legend.querySelector('.lwHelp'))legend.append(helpButton('spend',document.documentElement.lang));
  },true);
  // render() calls us before replacing the page. Only annotate the final DOM.
  let revision=0;
  return (tab,lang)=>{
    const current=++revision;
    queueMicrotask(()=>{
      if(current!==revision)return;
      const view=document.querySelector('#view');
      const used=new Set();
      function add(id,targets){
        if(!tips[id]||used.has(id))return;
        const el=targets.map(s=>view.querySelector(s)).find(x=>x&&!x.closest('[hidden]'));
        if(!el)return;
        const b=helpButton(id,lang);
        (el.closest('label,button,a,summary')||el).insertAdjacentElement(el.matches('h2,h3')&&!el.closest('button,summary')?'beforeend':'afterend',b);
        used.add(id);
      }
      add('report',['#brGuide','#brStart']);
      if(view.querySelector('#brScan,#brApply,#brFile')){
        add(brGearOnly?'gear':brSecondary?'heroes':'report',['#brScan','#brApply','#brFile']);
      }
      add('wall',['#wallGuide','#wallStart','#wallApply','#wallFile']);
      add('inventory',['#invStart','#invConfirm','#invFile']);
      add('heroes',['#brSecondaryStart']);
      add('gear',['#brGearStart']);
      add('history',['[data-power-action="wall"]','[data-power-action="apply"]']);
      add('rules',['#export']);
      add('vs',['[data-vs-max="all"]','#vsCalcAlready','#openVSCalculator']);
      add('gorilla',['#overlordToVS','#overlordKind']);
      add('drone',['#droneComponentOCR','#droneChipOCR']);
      add(tab,['h2.module-heading','h2','h3']);
    });
  };
})();
