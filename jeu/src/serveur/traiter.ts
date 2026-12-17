/**
 * Ce que fait le serveur a chaque requete, sans HTTP autour : facile a tester.
 * Les routes de src/app/api/ ne font que lire le corps et renvoyer la reponse.
 */
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ActionRefusee, jouer, rejouer, type Partie, type Retour } from "../moteur/partie";
import { vue } from "../moteur/vue";
import { affaire, dossierDocuments, estLangue, type Langue } from "./affaires";
import { lire, SauvegardeInvalide, signer } from "./sauvegarde";

export interface Reponse {
  statut: number;
  corps: Record<string, unknown>;
}

const erreur = (statut: number, code: string): Reponse => ({ statut, corps: { erreur: code } });
const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** La partie d'une sauvegarde (une nouvelle s'il n'y en a pas). Leve SauvegardeInvalide. */
function partieDe(langue: Langue, sauvegarde: unknown, cle: string): Partie {
  const actions = sauvegarde === undefined || sauvegarde === null ? [] : lire(sauvegarde, cle);
  try {
    return rejouer(affaire(langue), actions);
  } catch (e) {
    // Signee par nous, mais elle ne tient plus : l'affaire a change depuis.
    if (e instanceof ActionRefusee) throw new SauvegardeInvalide();
    throw e;
  }
}

/** POST /api/partie : { langue, sauvegarde?, action? } -> { vue, sauvegarde, retour } */
export function traiterPartie(corps: unknown, cle: string): Reponse {
  if (!estObjet(corps)) return erreur(400, "requete_invalide");
  if (!estLangue(corps.langue)) return erreur(400, "langue_inconnue");
  const a = affaire(corps.langue);
  let p: Partie;
  try {
    p = partieDe(corps.langue, corps.sauvegarde, cle);
  } catch (e) {
    if (e instanceof SauvegardeInvalide) return erreur(400, "sauvegarde_invalide");
    throw e;
  }
  let retour: Retour | null = null;
  if (corps.action !== undefined) {
    try {
      ({ partie: p, retour } = jouer(a, p, corps.action as never));
    } catch (e) {
      if (e instanceof ActionRefusee) return erreur(400, e.code);
      throw e;
    }
  }
  return { statut: 200, corps: { vue: vue(a, p), sauvegarde: signer(p.actions, cle), retour } };
}

/** POST /api/document : { langue, sauvegarde, id } -> l'image, si le joueur tient ce document. */
export function traiterDocument(corps: unknown, cle: string): Reponse & { image?: Buffer } {
  if (!estObjet(corps)) return erreur(400, "requete_invalide");
  if (!estLangue(corps.langue)) return erreur(400, "langue_inconnue");
  if (corps.sauvegarde === undefined || corps.sauvegarde === null) return erreur(400, "sauvegarde_invalide");
  let p: Partie;
  try {
    p = partieDe(corps.langue, corps.sauvegarde, cle);
  } catch (e) {
    if (e instanceof SauvegardeInvalide) return erreur(400, "sauvegarde_invalide");
    throw e;
  }
  const id = corps.id;
  // L'id doit etre un document que le joueur tient : rien d'autre ne touche au disque.
  if (typeof id !== "string" || !affaire(corps.langue).documents.some((d) => d.id === id) || !p.cartes.includes(id))
    return erreur(404, "document_absent");
  for (const langue of [corps.langue, "en"]) {
    try {
      return {
        statut: 200,
        corps: {},
        image: readFileSync(path.join(/* turbopackIgnore: true */ dossierDocuments(), langue, `${id}.jpg`)),
      };
    } catch {
      // Pas d'image dans cette langue : on essaie l'anglais.
    }
  }
  return erreur(404, "document_absent");
}
