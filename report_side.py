import json
def update(html):
    labels={
      'fr':['Indique de quel côté tu apparais dans le rapport de bataille','Indique ton côté','Gauche','Droite','Aucune donnée exploitable. Vérifie si tu apparais à gauche ou à droite et contrôle tes captures.'],
      'en':['Where do you appear in the battle report?','Select your side','Left','Right','No usable data. Check whether you appear on the left or right and review your screenshots.'],
      'es':['¿En qué lado apareces en el informe de batalla?','Indica tu lado','Izquierda','Derecha','Sin datos útiles. Comprueba si apareces a la izquierda o a la derecha y revisa las capturas.'],
      'pt-BR':['De que lado você aparece no relatório de batalha?','Indique seu lado','Esquerda','Direita','Nenhum dado válido. Confira se você aparece à esquerda ou à direita e verifique as capturas.'],
      'it':['Da che lato appari nel rapporto di battaglia?','Indica il tuo lato','Sinistra','Destra','Nessun dato utile. Controlla se appari a sinistra o a destra e verifica le schermate.'],
      'de':['Auf welcher Seite bist du im Kampfbericht zu sehen?','Seite auswählen','Links','Rechts','Keine verwertbaren Daten. Prüfe, ob du links oder rechts zu sehen bist, und kontrolliere die Screenshots.']}
    old=['Ton côté','Choisir un côté','Gauche — attaque','Droite — défense','Aucune donnée exploitable détectée. Vérifie le côté et les captures.']
    # Only change display strings inside the report views and scan feedback.
    anchor='Object.assign(translations.en,brEN);'
    before,after=html.split(anchor)
    for key,label in zip(old,labels['fr']):
        quoted=json.dumps(key,ensure_ascii=False)
        assert after.count(quoted)==(1 if key==old[-1] else 3 if key in old[2:4] else 2)
        after=after.replace(quoted,json.dumps(label,ensure_ascii=False))
    translations=''.join('\nObject.assign(translations["'+lang+'"],'+json.dumps(dict(zip(labels['fr'],words)),ensure_ascii=False)+');' for lang,words in labels.items() if lang!='fr')
    for fn in ['t','tr']:
        oldLabel="""<label>'+"""+fn+'("'+labels['fr'][0]+'")'
        assert after.count(oldLabel)==1
        after=after.replace(oldLabel,oldLabel.replace('<label>','<label style="grid-column:1/-1;min-width:0">'))
    return before+anchor+translations+after
