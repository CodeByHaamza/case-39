/**
 * Ce que fait le serveur a chaque requete, sans HTTP autour : facile a tester.
 * Les routes de src/app/api/ ne font que lire le corps et renvoyer la reponse.
 */
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { estLangue, type Langue } from "../moteur/langues";
import { ActionRefusee, jouer, rejouer, type Partie, type Retour } from "../moteur/partie";
import { vue } from "../moteur/vue";
import { lieuxOuverts } from "../moteur/regles";
import { affaire, dossierDocuments, empreinteCourante } from "./affaires";
import { decorServi } from "./decors";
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

/** Ce que toutes les requetes ont en commun : la langue, et la partie. Ou la raison du refus. */
function ouvrir(corps: unknown, cles: Cles, neuve: boolean) {
  if (!estObjet(corps)) return { refus: erreur(400, "requete_invalide") };
  const { langue, sauvegarde } = corps;
  if (!estLangue(langue)) return { refus: erreur(400, "langue_inconnue") };
  if (!neuve && (sauvegarde === undefined || sauvegarde === null)) return { refus: erreur(400, "sauvegarde_invalide") };
  try {
    return { corps, langue, a: affaire(langue), p: partieDe(langue, sauvegarde, cles) };
  } catch (e) {
    if (e instanceof SauvegardeInvalide) return { refus: erreur(400, "sauvegarde_invalide") };
    if (e instanceof AffaireChangee) return { refus: erreur(409, "affaire_changee") };
    throw e;
  }
}

/** POST /api/partie : { langue, sauvegarde?, action? } -> { vue, sauvegarde, retour } */
export function traiterPartie(recu: unknown, cles: Cles): Reponse {
  const o = ouvrir(recu, cles, true);
  if (o.refus) return o.refus;
  const { corps, a } = o;
  let { p } = o;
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
export function traiterDocument(recu: unknown, cles: Cles): Reponse & { image?: Buffer } {
  const o = ouvrir(recu, cles, false);
  if (o.refus) return o.refus;
  const { corps, a, p } = o;
  const { id } = corps;
  // L'id doit etre un document ou un indice que le joueur tient : rien d'autre ne touche au disque.
  if (typeof id !== "string" || ![...a.documents, ...a.indices].some((x) => x.id === id) || !p.cartes.includes(id))
    return erreur(404, "document_absent");
  for (const langue of [o.langue, "en"]) {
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

/** POST /api/lieu : { langue, sauvegarde, lieu } -> { decor, mots } d'un lieu ferme au depart, une fois sa porte ouverte. */
export function traiterLieu(recu: unknown, cles: Cles): Reponse {
  const o = ouvrir(recu, cles, false);
  if (o.refus) return o.refus;
  const { corps, a, p } = o;
  const lieu = a.lieux.find((l) => l.id === corps.lieu);
  // Fermee ou inconnue, la reponse est la meme : elle ne dit rien de plus que le plan.
  if (!lieu?.decor || !lieuxOuverts(a, new Set(p.valides)).has(lieu.id)) return erreur(404, "lieu_absent");
  const decor = decorServi(lieu.id);
  return decor ? { statut: 200, corps: { decor, mots: lieu.decor } } : erreur(404, "lieu_absent");
}
