# Le journal du projet

Case 39 est fini : trois affaires, en six langues, de la lettre du commissaire au générique. Cette page raconte dans quel ordre il s'est construit, et ce qui pourrait encore lui arriver.

## Dans l'ordre

| Étape | Ce qu'elle a apporté |
| --- | --- |
| Le papier | L'affaire 1 écrite, vérifiée par programme, et un kit à imprimer |
| Le style | Les six personnages à l'encre, les décors en pixels, le rouge pour seule couleur |
| Le moteur | Les règles en TypeScript, comparées au vérificateur Python sur toutes les parties possibles |
| Le tableau | Punaiser, tirer un fil, proposer par trois, sans jamais recevoir une carte pas encore trouvée |
| L'infra | Docker, la CI, l'image publiée, les écrans comparés au pixel |
| La ruelle, puis les autres lieux | On marche, on ramasse, on parle à quelqu'un qui est vraiment là |
| L'écran d'enquête | Le club et le tableau en plein écran, téléphone compris, et deux documents côte à côte |
| Les joueurs automatiques | Cinq parties jouées à l'aveugle, puis des milliers de parties simulées, et [une règle du tableau corrigée](3-technique.md#les-joueurs-automatiques) |
| Les films et le son | Le bureau, l'ouverture, la ligne des suspects, la dernière scène, sept épilogues, une voix par personnage |
| Les fenêtres | Chacune devient un objet posé sur la table : la lettre, le carnet, les photos, le télégramme |
| Les langues | L'espagnol, l'allemand, l'italien et le portugais du Brésil, documents compris |
| Le graphe | Neo4j, qui trouve seul six contradictions sur neuf, et qui a montré [un fil que le jeu refusait à tort](3-technique.md#et-neo4j-) |
| La musique | Un morceau par affaire, écrit et joué par le code |
| L'affaire 2 | *La Dernière Course* : un dépôt de taxis sous la neige, et des empreintes à relever |
| L'affaire 3 | *Le Dernier Dimanche* : un drame de famille, dans un petit appartement de Brooklyn |
| La fin | Le carton du studio, le générique, la copie de sa partie, l'accessibilité vérifiée par programme, et ce dépôt public |

## Ce qui reste ouvert

- [ ] **De vrais joueurs.** Les trois affaires ont été finies par des programmes et par leur auteur. Quelqu'un d'autre butera sûrement ailleurs : c'est [le ticket le plus utile](https://github.com/CodeByHaamza/case-39/issues/new/choose).
- [ ] **Une relecture par langue.** Les six langues sont complètes et relues, mais pas par six personnes dont c'est la langue.
- [ ] **Un deuxième suspect plus solide** dans l'affaire 1.
- [ ] **Le tourne-disque de la régie** : réécouter le solo, et entendre soi-même la seconde qui cloche.
- [ ] **L'agent Perrin** dans le même trait que les autres. C'est encore une casquette et une lampe.
- [ ] **Le journal du lendemain**, imprimé d'après le rapport du joueur, qu'il ait juste ou non.

## Ce qu'on ne fera pas

- **Un compte, une base de joueurs.** Une sauvegarde signée suffit, et elle reste chez le joueur.
- **Des dialogues inventés pendant la partie.** Une seule heure fausse, et l'enquête ne tient plus.
- **Une mise en ligne.** Le jeu se lance chez soi, en une commande. [L'infra](7-infra.md) dit ce qu'il faudrait le jour où ça change.

## Ce que ça raconte en entretien

- Une CI avec un vrai test métier : une affaire qui ne se résout pas ne sort pas.
- Un serveur sans état qui ne laisse rien fuiter, et un test qui le prouve sur toutes les parties possibles.
- L'image publiée sort des mêmes couches que celle que la CI a testée.
- Un graphe Neo4j, rempli et interrogé dans la CI, qui trouve les contradictions de l'histoire.
