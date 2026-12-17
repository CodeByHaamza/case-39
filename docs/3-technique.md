# La technique

Rien n'est codé. Ceci est le plan, à partir du GDD et de ce que l'affaire écrite a appris. Les requêtes n'ont pas été lancées sur un vrai Neo4j.

## L'ensemble

| Morceau | Choix | Pourquoi |
|---|---|---|
| Écran | Next.js, React, `@xyflow/react` | le tableau en liège est un graphe à l'écran |
| Son | Web Audio API | les voix, et le solo qui descend à 23 h 05 |
| API | NestJS, `neo4j-driver` | elle seule connaît la solution |
| Base | Neo4j, dans Docker | les contradictions sont des chemins |
| Lancer | `docker compose` et un `Makefile` | `make up`, `make test`, `make reset` |
| CI | GitHub Actions | une affaire sans solution ne part pas en ligne |

## Le graphe

Une contradiction n'est pas écrite à la main. On range **qui dit être où, et quand**, et **ce qui est prouvé**. Le graphe trouve le reste.

```
(:Personne)-[:DIT_ETRE {debut, fin}]->(:Lieu)        ce qu'on raconte
(:Piece)-[:SITUE {debut, fin}]->(:Lieu)              ce qu'on prouve
(:Piece)-[:CONCERNE]->(:Personne)
(:Piece)-[:SE_TROUVE]->(:Lieu)                       où on la ramasse
(:Lien)-[:OUVRE]->(:Piece | :Lieu)                   la carte X, la régie

(:Partie)-[:A_TROUVE {quand}]->(:Piece)              une partie par joueur
(:Partie)-[:A_VALIDE]->(:Lien)
```

Les heures en minutes depuis minuit : 22 h 53 devient 1373. Une affaire qui passe minuit ne casse rien, on continue après 1440.

Qui n'était pas là où il le dit :

```cypher
MATCH (:Partie {id: $partie})-[:A_TROUVE]->(i:Piece)-[:CONCERNE]->(p:Personne),
      (p)-[dit:DIT_ETRE]->(l1:Lieu),
      (i)-[vu:SITUE]->(l2:Lieu)
WHERE l1 <> l2 AND dit.debut < vu.fin AND vu.debut < dit.fin
RETURN p.nom, i.id, l1.nom, l2.nom
```

Qui n'a pas d'alibi pendant les six changements de disque :

```cypher
MATCH (p:Personne {role: 'suspect'})
WHERE NOT EXISTS {
  MATCH (i:Piece)-[:CONCERNE]->(p), (i)-[vu:SITUE]->(l:Lieu)
  WHERE l.id <> 'regie'
    AND any(t IN $changements WHERE vu.debut <= t AND t < vu.fin)
}
RETURN p.nom
```

La deuxième doit rendre un seul nom. Sinon l'affaire est ratée.

**Tous les liens ne sont pas des lieux.** Sur les neuf, quatre comparent des lieux (2, 3, 7, 8) : le graphe peut les trouver. Les cinq autres comparent des heures (1, 4, 5) ou des objets (6, 9), et restent écrits dans l'affaire. Autant le savoir avant de promettre que le graphe trouve tout.

## Ce qu'il ne faut pas rater

1. **Le navigateur ne reçoit jamais une pièce pas encore trouvée.** Sinon F12 donne la solution.
2. **Une partie par joueur.** Dans le GDD, `discovered` est sur l'indice : deux joueurs partageraient la même enquête.
3. **Une affaire est un fichier**, séparé du moteur. L'affaire 2 ne doit demander aucun code.
4. **Le refus d'un trio ne dit pas quel fil est faux**, ni combien.
5. **Jamais de requête construite avec du texte de joueur.** Que des paramètres `$`.

## Le test qui existe déjà

[atelier/verifier.py](../atelier/verifier.py) lit l'affaire et vérifie que :

- chaque pièce citée existe, et se trouve quelque part ;
- quel que soit l'ordre des trios, on arrive au bout (59 chemins suivis) ;
- une même paire ne sert pas à deux liens ;
- un seul suspect n'a pas d'alibi pendant le faux solo ;
- ce que les joueurs ont au départ ne donne pas la solution, en anglais comme en français.

C'est lui qu'il faudra mettre dans la CI. C'est aussi la meilleure chose à raconter en entretien.
