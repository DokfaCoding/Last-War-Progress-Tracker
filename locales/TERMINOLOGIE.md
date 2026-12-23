# Terminologie du Tracker

Le [relevé horodaté](VIDEOS.md) remplace les premières propositions. Il distingue les textes lus dans le jeu, les confirmations de Christopher et les descriptions de l’application.

Les identifiants des héros, les grades UR, SSR et SR, EW et les repères de saison restent inchangés.

## Captures du 23 décembre

Transcription visuellement contrôlée par le coordinateur. Les deux colonnes de boss distinguent l’action sur l’écran d’entraînement et le titre du défi. Les formes et la ponctuation suivent les écrans, même lorsque la traduction du jeu est inhabituelle.

| Captures | Entraînement | Zone · exemple | Action | Défi | Automatique |
|---|---|---|---|---|---|
| 1–2 DE | Sperrzonenausbildung | Sperrzonen-Lv. 6 (Sperrzone) | Boss herausfordern | Boss-Herausforderung | Auto-Challenge |
| 3–4 PT-BR | Treinamento em Área Restrita | Área Restrita Nv. 6 | Chefe de Desafio | Desafio do Chefão | Desafio Automático |
| 6–7 ES | Entrenamiento de Área Restringida | Área Restringida Nvl. 6 | Desafiar al Jefe | Desafío del Jefe | Desafío Automático |
| 9–10 IT | Addestramento Area Limitata | Area Limitata Lv. 6 | Sfida Boss | Sfida del boss | Sfida automatica |

| Captures | Durée | État | Puissance | Effectif | Butin | Récompense |
|---|---|---|---|---|---|---|
| 1–2 DE | Ausbildungsdauer | Abgeschlossen! | Kampfkraft | Einheitenanzahl | Beute | Belohnungen |
| 3–4 PT-BR | Tempo de Treinamento | Concluído! | Poder | Contagem | Saque | Recompensa do Desafio |
| 6–7 ES | Tiempo de Entrenamiento | ¡Completado! | Poder | Conteo | Botín | Recompensa de Desafío |
| 9–10 IT | Tempo Addestramento | Completato! | Potenza | Quantità | Bottino | Premio Sfida |

**Capture 5 · PT-BR · Loja → Honra**

- Projeto de Equipamento (MR), Projeto de Equipamento (UR), Cerâmica Dielétrica.
- Baú de Chip de Habilidade (UR), Núcleo de Armamento, Insígnia de Vínculo.
- Baú de Decoração, Componente de decoração universal, Fragmento Universal de Herói UR.
- Peças de Drone, Fragmento de Arma Exclusiva Universal, Baú de Escolha de Recurso (UR).

**Capture 8 · ES · DIOS DEL JUICIO**

Salud del Héroe y del Señor Supremo, Ataque del Héroe y del Señor Supremo, Defensa del Héroe y del Señor Supremo, Capacidad de Tropa. Ces attributs concernent la décoration, sans substitution générale dans les calculs de marche.

## Contrôle des traductions

Les 236 clés signalées le 1er passage comprennent 231 textes traduits par langue, trois codes de rareté (`UR`, `SSR`, `SR`), le libellé hérité `Ultimate Overlord` (plafond non vérifié) et le domaine `lastwargame.online`. Ces cinq derniers restent identiques. Les noms de héros et de sources cités dans les phrases sont conservés.

Le contrôle supplémentaire des exemples d’import couvre aussi le singulier et le pluriel du titre, la consigne et la commande d’agrandissement, le titre du mur et l’avertissement sur le dernier portrait. Les unités de durée du drone sont localisées. Le test de parcours vérifie les appels à `tr` sur un profil synthétique. Il ne garantit pas la couverture de toutes les combinaisons de comptes, d’objectifs ou de messages d’erreur.

Depuis la racine, exécuter `node test-i18n.cjs`, `node test-sw.cjs`, `python test-i18n-browser.py` et `python test-i18n-update.py ../baseline`. Le dernier test attend une copie de V1.16.1 dans `../baseline` au commit `77b7fee`. Les tests Python utilisent Chromium avec Playwright et acceptent la variable `CHROMIUM_PATH`.
