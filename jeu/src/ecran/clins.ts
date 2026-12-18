/** Les clins d'oeil du concept qui demandent un peu de logique. */

/** Vrai si le joueur ecrit une requete Cypher dans son carnet : MATCH (n) RETURN n. */
export const estCypher = (texte: string) => /\bmatch\s*\([^)]*\)[\s\S]*\breturn\s+\w/i.test(texte);

/** Combien de clics sur un objet banal avant que l'inspecteur s'agace. */
export const PATIENCE = 5;
