/**
 * Ce que fait le serveur a chaque requete, sans HTTP autour : facile a tester.
 * Les routes de src/app/api/ ne font que lire le corps et renvoyer la reponse.
 */
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Affaire } from "../moteur/affaire";
import { estLangue, type Langue } from "../moteur/langues";
import { ActionRefusee, finie, jouer, nouvellePartie, rejouer, type Action, type Partie, type Retour } from "../moteur/partie";
import { vue } from "../moteur/vue";
import { lieuxOuverts } from "../moteur/regles";
import { affaire, dossierDocuments, empreinteCourante, existe, numeros } from "./affaires";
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

/** On demande une affaire qui n'est pas encore ouverte. */
class AffaireFermee extends Error {}

/** La partie d'une sauvegarde. Leve SauvegardeInvalide ou AffaireChangee. */
function partieDe(langue: Langue, sauvegarde: unknown, cles: Cles): { numero: number; p: Partie } {
  const { numero, empreinte, actions } = lire(sauvegarde, cles);
  if (!existe(numero)) throw new SauvegardeInvalide();
  if (empreinte !== undefined && empreinte !== empreinteCourante(numero)) throw new AffaireChangee();
  try {
    return { numero, p: rejouer(affaire(langue, numero), actions) };
  } catch (e) {
    // Signee par nous, mais elle ne tient plus : l'affaire a change depuis.
    if (e instanceof ActionRefusee) throw new SauvegardeInvalide();
    throw e;
  }
}

/** Comment une affaire a fini : le bon accuse, par l'issue du face-a-face ; un innocent, par son nom. Faux si elle n'est pas close. */
function issueDe(a: Affaire, actions: Action[]): string | false {
  const accusation = actions.find((x) => x.type === "accuser");
  if (!accusation) return false;
  return accusation.qui === a.verite.coupable ? (actions.find((x) => x.type === "degainer")?.cible ?? false) : accusation.qui;
}

/**
 * Une partie neuve. La premiere affaire est a tout le monde. Pour une autre, il faut une sauvegarde : celle de l'affaire
 * d'avant, close, ou n'importe laquelle de celle-ci, pour la recommencer. Le film du debut se souvient de la fin d'avant.
 */
function neuve(langue: Langue, numero: number, avant: unknown, cles: Cles): { numero: number; p: Partie; prologue?: string[] } {
  const a = affaire(langue, numero);
  const p = nouvellePartie(a);
  if (numero === 1) return { numero, p };
  if (!avant) throw new AffaireFermee();
  const passee = lire(avant, cles);
  if (passee.numero === numero) return { numero, p };
  // On ne la rejoue pas : elle est signee, et elle compte encore si l'affaire a change depuis.
  const issue = passee.numero === numero - 1 && issueDe(affaire(langue, numero - 1), passee.actions);
  if (!issue) throw new AffaireFermee();
  return { numero, p, ...(a.prologue && { prologue: [a.prologue.selon[issue], ...a.prologue.suite].filter(Boolean) }) };
}

/** Ce que toutes les requetes ont en commun : la langue, l'affaire, et la partie. Ou la raison du refus. */
function ouvrir(corps: unknown, cles: Cles, peutCommencer: boolean) {
  if (!estObjet(corps)) return { refus: erreur(400, "requete_invalide") };
  const { langue, sauvegarde, affaire: voulue } = corps;
  if (!estLangue(langue)) return { refus: erreur(400, "langue_inconnue") };
  if (voulue !== undefined && !existe(voulue)) return { refus: erreur(400, "affaire_inconnue") };
  const commence = sauvegarde === undefined || sauvegarde === null;
  if (commence && !peutCommencer) return { refus: erreur(400, "sauvegarde_invalide") };
  try {
    const o: ReturnType<typeof neuve> = commence ? neuve(langue, voulue ?? 1, corps.avant, cles) : partieDe(langue, sauvegarde, cles);
    if (voulue !== undefined && voulue !== o.numero) throw new SauvegardeInvalide();
    return { corps, langue, a: affaire(langue, o.numero), ...o };
  } catch (e) {
    if (e instanceof SauvegardeInvalide) return { refus: erreur(400, "sauvegarde_invalide") };
    if (e instanceof AffaireChangee) return { refus: erreur(409, "affaire_changee") };
    if (e instanceof AffaireFermee) return { refus: erreur(403, "affaire_fermee") };
    throw e;
  }
}

/** POST /api/partie : { langue, affaire?, sauvegarde?, avant?, action? } -> { vue, sauvegarde, retour, prologue? } */
export function traiterPartie(recu: unknown, cles: Cles): Reponse {
  const o = ouvrir(recu, cles, true);
  if (o.refus) return o.refus;
  const { corps, a, numero, prologue } = o;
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
  return {
    statut: 200,
    corps: {
      vue: {
        ...vue(a, p),
        ...(finie(a, p) && existe(numero + 1) && { suite: numero + 1 }),
        dossiers: numeros().map((n) => ({ numero: n, titre: affaire(o.langue, n).titre, date: affaire(o.langue, n).date })),
      },
      sauvegarde: signer(p.actions, courante(cles), empreinteCourante(numero), numero),
      retour,
      ...(prologue && { prologue }),
    },
  };
}

/** Les planches du corps a corps : a elles seules, elles diraient de qui il s'agit. Elles attendent la bonne accusation. */
const PLANCHES: Record<string, string> = {
  "combat-lui": "combat/lui.png",
  "combat-moi": "combat/moi.png",
  "combat-assis": "combat/assis.png",
};

/**
 * Les fichiers ou trouver une image que le joueur a le droit de voir, du meilleur au moins bon. Vide s'il n'y a pas droit.
 * Une carte qu'il tient ; la trace sur un objet qu'il tient (« trace-I3 ») ; la fiche de quelqu'un, pour comparer (« fiche-sam »).
 */
function fichiersPermis(a: Affaire, p: Partie, langue: Langue, id: unknown): string[] {
  if (typeof id !== "string") return [];
  if (Object.hasOwn(PLANCHES, id)) return a.verite.duel.genre === "combat" && p.accusation?.qui === a.verite.coupable ? [PLANCHES[id]] : [];
  const cartes = [...a.documents, ...a.indices, ...(a.empreintes ?? [])].map((x) => x.id);
  const permises = [
    ...cartes.filter((x) => p.cartes.includes(x)),
    ...(a.empreintes ?? []).filter((e) => p.cartes.includes(e.sur)).map((e) => `trace-${e.sur}`),
    ...(a.empreintes ? a.personnages.map((x) => `fiche-${x.id}`) : []),
  ];
  // Pas d'image dans cette langue : on prend l'anglaise.
  return permises.includes(id) ? [`${langue}/${id}.jpg`, `en/${id}.jpg`] : [];
}

/** POST /api/document : { langue, sauvegarde, id } -> l'image d'un document, d'un indice ou d'une empreinte, si le joueur y a droit. */
export function traiterDocument(recu: unknown, cles: Cles): Reponse & { image?: Buffer; type?: string } {
  const o = ouvrir(recu, cles, false);
  if (o.refus) return o.refus;
  const { corps, a, p, numero } = o;
  // Le chemin vient de la liste de ce qu'il a trouve : rien d'autre ne touche au disque.
  for (const fichier of fichiersPermis(a, p, o.langue, corps.id)) {
    try {
      const image = readFileSync(path.join(/* turbopackIgnore: true */ dossierDocuments(numero), fichier));
      return { statut: 200, corps: {}, image, type: fichier.endsWith(".png") ? "image/png" : "image/jpeg" };
    } catch {
      // Elle manque : on essaie la suivante.
    }
  }
  return erreur(404, "document_absent");
}

/** POST /api/lieu : { langue, sauvegarde, lieu } -> { decor, mots } d'un lieu que le navigateur n'a pas, une fois sa porte ouverte. */
export function traiterLieu(recu: unknown, cles: Cles): Reponse {
  const o = ouvrir(recu, cles, false);
  if (o.refus) return o.refus;
  const { corps, a, p, numero } = o;
  const lieu = a.lieux.find((l) => l.id === corps.lieu);
  // Fermee ou inconnue, la reponse est la meme : elle ne dit rien de plus que le plan.
  if (!lieu?.decor || !lieuxOuverts(a, new Set(p.valides)).has(lieu.id)) return erreur(404, "lieu_absent");
  const decor = decorServi(lieu.id, numero);
  return decor ? { statut: 200, corps: { decor, mots: lieu.decor } } : erreur(404, "lieu_absent");
}
