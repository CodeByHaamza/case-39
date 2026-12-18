/**
 * Ce que fait le serveur a chaque requete, sans HTTP autour : facile a tester.
 * Les routes de src/app/api/ ne font que lire le corps et renvoyer la reponse.
 */
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ActionRefusee, jouer, rejouer, type Partie, type Retour } from "../moteur/partie";
import { vue } from "../moteur/vue";
import { affaire, dossierDocuments, empreinteCourante, estLangue, type Langue } from "./affaires";
import { lire, SauvegardeInvalide, signer } from "./sauvegarde";

export interface Reponse {
  statut: number;
  corps: Record<string, unknown>;
}

const erreur = (statut: number, code: string): Reponse => ({ statut, corps: { erreur: code } });
const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);

/** Les cles de signature : la premiere signe, toutes relisent (rotation du secret). */
type Cles = string | readonly string[];
const courante = (cles: Cles) => (typeof cles === "string" ? cles : cles[0]);

/** Une sauvegarde d'une autre version de l'affaire : on le dit, on ne la rejoue pas. */
class AffaireChangee extends Error {}

/** La partie d'une sauvegarde (une nouvelle s'il n'y en a pas). Leve SauvegardeInvalide ou AffaireChangee. */
function partieDe(langue: Langue, sauvegarde: unknown, cles: Cles): Partie {
  const lue = sauvegarde === undefined || sauvegarde === null ? { actions: [] } : lire(sauvegarde, cles);
  if ("empreinte" in lue && lue.empreinte !== empreinteCourante()) throw new AffaireChangee();
  try {
    return rejouer(affaire(langue), lue.actions);
  } catch (e) {
    // Signee par nous, mais elle ne tient plus : l'affaire a change depuis.
    if (e instanceof ActionRefusee) throw new SauvegardeInvalide();
    throw e;
  }
}

/** POST /api/partie : { langue, sauvegarde?, action? } -> { vue, sauvegarde, retour } */
export function traiterPartie(corps: unknown, cles: Cles): Reponse {
  if (!estObjet(corps)) return erreur(400, "requete_invalide");
  if (!estLangue(corps.langue)) return erreur(400, "langue_inconnue");
  const a = affaire(corps.langue);
  let p: Partie;
  try {
    p = partieDe(corps.langue, corps.sauvegarde, cles);
  } catch (e) {
    if (e instanceof SauvegardeInvalide) return erreur(400, "sauvegarde_invalide");
    if (e instanceof AffaireChangee) return erreur(409, "affaire_changee");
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
  return { statut: 200, corps: { vue: vue(a, p), sauvegarde: signer(p.actions, courante(cles), empreinteCourante()), retour } };
}

/** POST /api/document : { langue, sauvegarde, id } -> l'image d'un document ou d'un indice, si le joueur le tient. */
export function traiterDocument(corps: unknown, cles: Cles): Reponse & { image?: Buffer } {
  if (!estObjet(corps)) return erreur(400, "requete_invalide");
  if (!estLangue(corps.langue)) return erreur(400, "langue_inconnue");
  if (corps.sauvegarde === undefined || corps.sauvegarde === null) return erreur(400, "sauvegarde_invalide");
  let p: Partie;
  try {
    p = partieDe(corps.langue, corps.sauvegarde, cles);
  } catch (e) {
    if (e instanceof SauvegardeInvalide) return erreur(400, "sauvegarde_invalide");
    if (e instanceof AffaireChangee) return erreur(409, "affaire_changee");
    throw e;
  }
  const id = corps.id;
  const a = affaire(corps.langue);
  // L'id doit etre un document ou un indice que le joueur tient : rien d'autre ne touche au disque.
  if (typeof id !== "string" || ![...a.documents, ...a.indices].some((x) => x.id === id) || !p.cartes.includes(id))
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
