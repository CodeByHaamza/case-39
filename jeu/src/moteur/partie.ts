/**
 * Une partie, c'est la suite des actions du joueur. On la rejoue pour la retrouver.
 * Elle ne contient que des numeros : la meme partie se lit en anglais ou en francais.
 *
 * Les regles viennent du livret papier (atelier/fabriquer.py) :
 * - fouiller donne tout ce que contient un lieu ouvert ; interroger donne les declarations ;
 * - a l'ecran seulement : ramasser donne un seul objet du lieu, designe par son rang, jamais par sa carte ;
 * - on propose trois fils a la fois (moins s'il reste moins de trois liens a trouver) ;
 * - « all three hold » ou « it doesn't hold », sans jamais dire lequel cloche ;
 * - le premier refus est gratuit, les suivants coutent un point, chaque gorgee aussi ;
 * - on n'accuse qu'une fois, quand on veut : l'affaire se ferme ;
 * - une empreinte se releve sur un objet qu'on tient ; on gagne sa carte en disant de qui elle est. La premiere erreur est
 *   gratuite, les suivantes coutent un point ;
 * - a l'ecran seulement : si c'est la bonne personne, il reste un face-a-face. Il change la fin, pas la note ; on peut donc
 *   le rejouer, et c'est la derniere fois qui compte.
 */
import { ISSUES, POSTES, RAISONS, suspects, type Affaire, type Cible, type Lieu, type Poste, type Raison } from "./affaire";
import { GORGEES, lienPourCafe } from "./cafe";
import { correspond, dansPaires, liensOuverts, lieuxOuverts } from "./regles";

/** Deux cartes, dans un sens ou dans l'autre. */
export interface Paire {
  de: string;
  vers: string;
}

export interface Fil extends Paire {
  raison: Raison;
}

/** Une personne, et une carte pour chaque question : l'arme, le trucage, le mobile. */
export type Accusation = { qui: string } & Record<Poste, string>;

export type Action =
  | { type: "fouiller"; lieu: string }
  | { type: "ramasser"; lieu: string; rang: number }
  | { type: "interroger"; qui: string }
  | { type: "relever"; objet: string; qui: string }
  | { type: "proposer"; fils: Fil[] }
  /** `tendus` : les fils du tableau pas encore proposes, pour ne pas aider dessus. */
  | { type: "boire"; tendus?: Paire[] }
  | ({ type: "accuser" } & Accusation)
  | { type: "degainer"; cible: Cible };

export interface Partie {
  actions: Action[];
  cartes: string[];
  fouilles: string[];
  interroges: string[];
  valides: number[];
  fils: Fil[];
  refus: number;
  /** Les empreintes donnees a la mauvaise personne. */
  erreurs: number;
  /** Les refus depuis le dernier trio qui a tenu. */
  suite: number;
  gorgees: number;
  indices: { lien: number; rang: number }[];
  /** Posee, l'affaire est close. */
  accusation?: Accusation;
  /** Comment le face-a-face a fini, apres une accusation juste. */
  duel?: Cible;
}

export type Retour =
  | { type: "fouille"; lieu: string; nouvelles: string[] }
  | { type: "interrogatoire"; qui: string; nouvelles: string[] }
  | { type: "empreinte"; objet: string; juste: true; nouvelles: string[] }
  | { type: "empreinte"; objet: string; juste: false; gratuit: boolean }
  | { type: "verdict"; tient: true; liens: number[]; nouvelles: string[]; lieux: string[] }
  /** `justes` : combien de fils tiennent, dit a partir du deuxieme refus de suite. Jamais lesquels. */
  | { type: "verdict"; tient: false; gratuit: boolean; justes?: number }
  /** Une erreur de methode : le trio n'est pas juge, rien n'est compte. Seul un lien deja prouve se montre du doigt. */
  | { type: "conseil"; quoi: "deja"; fil: Paire }
  | { type: "conseil"; quoi: "accord" | "meme_lien" }
  | { type: "cafe"; froid: false; lien: number; rang: number; reste: number }
  | { type: "cafe"; froid: true }
  | { type: "accusation" }
  | { type: "duel"; cible: Cible };

export type CodeRefus =
  | "action_inconnue"
  | "lieu_inconnu"
  | "lieu_ferme"
  | "objet_inconnu"
  | "suspect_inconnu"
  | "carte_absente"
  | "meme_carte"
  | "raison_inconnue"
  | "taille_trio"
  | "fil_en_double"
  | "plus_rien_a_trouver"
  | "pas_de_duel"
  | "partie_close";

/** Une action impossible : rien ne change, rien n'est compte. */
export class ActionRefusee extends Error {
  constructor(readonly code: CodeRefus) {
    super(code);
    this.name = "ActionRefusee";
  }
}

export function nouvellePartie(a: Affaire): Partie {
  return {
    actions: [],
    cartes: a.documents.filter((d) => d.ou === "depart").map((d) => d.id),
    fouilles: [],
    interroges: [],
    valides: [],
    fils: [],
    refus: 0,
    erreurs: 0,
    suite: 0,
    gorgees: 0,
    indices: [],
  };
}

/** Combien de fils le tableau attend : trois, ou moins s'il reste moins de trois liens. Zero quand tout est trouve. */
export function tailleTrio(a: Affaire, p: Partie): number {
  return Math.min(3, liensOuverts(a, new Set(p.valides)).length);
}

/** Un point par gorgee, et un par trio refuse ou empreinte mal lue, a partir du deuxieme de chaque. */
export function penalites(p: Partie): number {
  return p.gorgees + Math.max(0, p.refus - 1) + Math.max(0, p.erreurs - 1);
}

/** L'affaire est close, et il n'y a plus de face-a-face a jouer. */
export const finie = (a: Affaire, p: Partie): boolean =>
  p.accusation !== undefined && (p.accusation.qui !== a.verite.coupable || p.duel !== undefined);

const texte = (x: unknown): x is string => typeof x === "string";

function paire(x: unknown): Paire | null {
  const f = x as Record<string, unknown> | null;
  return typeof f === "object" && f !== null && texte(f.de) && texte(f.vers) ? { de: f.de, vers: f.vers } : null;
}

/** Verifie la forme d'une action venue de l'exterieur : une sauvegarde, une requete. */
function forme(x: unknown): Action {
  const o = x as Record<string, unknown> | null;
  if (typeof o === "object" && o !== null) {
    if (o.type === "fouiller" && texte(o.lieu)) return { type: "fouiller", lieu: o.lieu };
    if (o.type === "ramasser" && texte(o.lieu) && Number.isInteger(o.rang))
      return { type: "ramasser", lieu: o.lieu, rang: o.rang as number };
    if (o.type === "interroger" && texte(o.qui)) return { type: "interroger", qui: o.qui };
    if (o.type === "relever" && texte(o.objet) && texte(o.qui)) return { type: "relever", objet: o.objet, qui: o.qui };
    if (o.type === "boire" && o.tendus === undefined) return { type: "boire" };
    if (o.type === "boire" && Array.isArray(o.tendus)) {
      const tendus = o.tendus.map(paire);
      if (tendus.every((f) => f !== null)) return { type: "boire", tendus };
    }
    if (o.type === "accuser" && texte(o.qui) && texte(o.arme) && texte(o.ruse) && texte(o.mobile))
      return { type: "accuser", qui: o.qui, arme: o.arme, ruse: o.ruse, mobile: o.mobile };
    if (o.type === "degainer" && Object.values(ISSUES).some((l) => (l as readonly unknown[]).includes(o.cible)))
      return { type: "degainer", cible: o.cible as Cible };
    if (o.type === "proposer" && Array.isArray(o.fils)) {
      const fils = o.fils.map((f) => {
        const p = paire(f);
        return p && texte(f.raison) ? { ...p, raison: f.raison as Raison } : null;
      });
      if (fils.every((f) => f !== null)) return { type: "proposer", fils };
    }
  }
  throw new ActionRefusee("action_inconnue");
}

const avec = (p: Partie, action: Action, change: Partial<Partie>): Partie => ({ ...p, ...change, actions: [...p.actions, action] });

/** Le lieu, s'il existe et si on peut y entrer. */
function entrer(a: Affaire, p: Partie, id: string): Lieu {
  const lieu = a.lieux.find((l) => l.id === id);
  if (!lieu) throw new ActionRefusee("lieu_inconnu");
  if (!lieuxOuverts(a, new Set(p.valides)).has(id)) throw new ActionRefusee("lieu_ferme");
  return lieu;
}

function fouiller(a: Affaire, p: Partie, action: { type: "fouiller"; lieu: string }) {
  const lieu = entrer(a, p, action.lieu);
  const retour: Retour = { type: "fouille", lieu: lieu.id, nouvelles: [] };
  if (p.fouilles.includes(lieu.id)) return { partie: p, retour };
  const nouvelles = lieu.contient.filter((c) => !p.cartes.includes(c));
  return {
    partie: avec(p, action, { cartes: [...p.cartes, ...nouvelles], fouilles: [...p.fouilles, lieu.id] }),
    retour: { ...retour, nouvelles },
  };
}

function ramasser(a: Affaire, p: Partie, action: { type: "ramasser"; lieu: string; rang: number }) {
  const lieu = entrer(a, p, action.lieu);
  const objet = lieu.contient[action.rang];
  if (!objet) throw new ActionRefusee("objet_inconnu");
  const retour: Retour = { type: "fouille", lieu: lieu.id, nouvelles: [] };
  if (p.cartes.includes(objet)) return { partie: p, retour };
  const cartes = [...p.cartes, objet];
  const vide = lieu.contient.every((c) => cartes.includes(c));
  return {
    partie: avec(p, action, { cartes, ...(vide && { fouilles: [...p.fouilles, lieu.id] }) }),
    retour: { ...retour, nouvelles: [objet] },
  };
}

function interroger(a: Affaire, p: Partie, action: { type: "interroger"; qui: string }) {
  if (!suspects(a).includes(action.qui)) throw new ActionRefusee("suspect_inconnu");
  const retour: Retour = { type: "interrogatoire", qui: action.qui, nouvelles: [] };
  if (p.interroges.includes(action.qui)) return { partie: p, retour };
  const nouvelles = a.temoignages.filter((t) => t.qui === action.qui && !p.cartes.includes(t.id)).map((t) => t.id);
  return {
    partie: avec(p, action, { cartes: [...p.cartes, ...nouvelles], interroges: [...p.interroges, action.qui] }),
    retour: { ...retour, nouvelles },
  };
}

function relever(a: Affaire, p: Partie, action: { type: "relever"; objet: string; qui: string }) {
  if (!p.cartes.includes(action.objet)) throw new ActionRefusee("carte_absente");
  const e = a.empreintes?.find((x) => x.sur === action.objet);
  if (!e) throw new ActionRefusee("objet_inconnu");
  if (!a.personnages.some((x) => x.id === action.qui)) throw new ActionRefusee("suspect_inconnu");
  const retour = { type: "empreinte", objet: e.sur } as const;
  if (p.cartes.includes(e.id)) return { partie: p, retour: { ...retour, juste: true, nouvelles: [] } as Retour };
  if (e.qui !== action.qui) {
    const erreurs = p.erreurs + 1;
    return { partie: avec(p, action, { erreurs }), retour: { ...retour, juste: false, gratuit: erreurs === 1 } as Retour };
  }
  return { partie: avec(p, action, { cartes: [...p.cartes, e.id] }), retour: { ...retour, juste: true, nouvelles: [e.id] } as Retour };
}

function proposer(a: Affaire, p: Partie, action: { type: "proposer"; fils: Fil[] }) {
  const taille = tailleTrio(a, p);
  if (taille === 0) throw new ActionRefusee("plus_rien_a_trouver");
  if (action.fils.length !== taille) throw new ActionRefusee("taille_trio");
  for (const f of action.fils) {
    if (!(RAISONS as readonly string[]).includes(f.raison)) throw new ActionRefusee("raison_inconnue");
    if (f.de === f.vers) throw new ActionRefusee("meme_carte");
    if (!p.cartes.includes(f.de) || !p.cartes.includes(f.vers)) throw new ActionRefusee("carte_absente");
  }
  const paires = action.fils.map((f) => [f.de, f.vers].sort().join("+"));
  if (new Set(paires).size !== paires.length) throw new ActionRefusee("fil_en_double");
  const valides = a.liens.filter((l) => p.valides.includes(l.n));

  // Une erreur de methode n'est pas une erreur d'enquete : on l'explique, et elle ne coute rien.
  // Aucune ne dit ce que vaut le reste du trio.
  const conseil = (retour: Retour) => ({ partie: p, retour });
  const deja = action.fils.find((f) => valides.some((l) => correspond(l, f.de, f.vers)));
  if (deja) return conseil({ type: "conseil", quoi: "deja", fil: { de: deja.de, vers: deja.vers } });
  if (action.fils.some((f) => dansPaires(a.accords, f.de, f.vers))) return conseil({ type: "conseil", quoi: "accord" });
  const trouves = action.fils.map((f) => a.liens.find((l) => !p.valides.includes(l.n) && correspond(l, f.de, f.vers)));
  const liens = trouves.map((l) => l?.n);
  const justes = liens.filter((n) => n !== undefined);
  if (new Set(justes).size !== justes.length) return conseil({ type: "conseil", quoi: "meme_lien" });

  // Un seul fil qui ne tombe sur aucun lien, et c'est un refus, sans dire lequel.
  if (justes.length !== liens.length) {
    const [refus, suite] = [p.refus + 1, p.suite + 1];
    const retour: Retour = {
      type: "verdict",
      tient: false,
      gratuit: refus === 1,
      ...(suite > 1 && taille > 1 && { justes: justes.length }),
    };
    return { partie: avec(p, action, { refus, suite }), retour };
  }

  const ids = new Set(a.lieux.map((l) => l.id));
  const nouvelles: string[] = [];
  const lieux: string[] = [];
  for (const l of trouves) {
    nouvelles.push(l!.donne);
    for (const d of a.confrontations.find((c) => c.id === l!.donne)!.donne) (ids.has(d) ? lieux : nouvelles).push(d);
  }
  const partie = avec(p, action, {
    cartes: [...p.cartes, ...nouvelles.filter((c) => !p.cartes.includes(c))],
    valides: [...p.valides, ...(liens as number[])],
    fils: [...p.fils, ...action.fils],
    suite: 0,
  });
  return { partie, retour: { type: "verdict", tient: true, liens: liens as number[], nouvelles, lieux } as Retour };
}

function boire(a: Affaire, p: Partie, action: { type: "boire"; tendus?: Paire[] }) {
  if (p.gorgees >= GORGEES) return { partie: p, retour: { type: "cafe", froid: true } as Retour };
  // Pas plus de fils qu'un trio : sinon on saurait lesquels sont justes, en les envoyant tous.
  const tendus = action.tendus ?? [];
  if (tendus.length > tailleTrio(a, p)) throw new ActionRefusee("taille_trio");
  if (tendus.some((f) => !p.cartes.includes(f.de) || !p.cartes.includes(f.vers))) throw new ActionRefusee("carte_absente");
  const lien = lienPourCafe(a, p, tendus);
  if (lien === null) throw new ActionRefusee("plus_rien_a_trouver");
  const rang = p.indices.filter((i) => i.lien === lien).length;
  const gorgees = p.gorgees + 1;
  const partie = avec(p, action, { gorgees, indices: [...p.indices, { lien, rang }] });
  return { partie, retour: { type: "cafe", froid: false, lien, rang, reste: GORGEES - gorgees } as Retour };
}

function accuser(a: Affaire, p: Partie, action: { type: "accuser" } & Accusation) {
  if (!suspects(a).includes(action.qui)) throw new ActionRefusee("suspect_inconnu");
  if (POSTES.some((k) => !p.cartes.includes(action[k]))) throw new ActionRefusee("carte_absente");
  const { qui, arme, ruse, mobile } = action;
  return { partie: avec(p, action, { accusation: { qui, arme, ruse, mobile } }), retour: { type: "accusation" } as Retour };
}

function degainer(a: Affaire, p: Partie, action: { type: "degainer"; cible: Cible }) {
  if (!p.accusation) throw new ActionRefusee("pas_de_duel");
  // Un innocent ne se defend pas : il n'y a rien a rejouer.
  if (p.accusation.qui !== a.verite.coupable) throw new ActionRefusee("partie_close");
  // On ne degaine pas dans une poursuite.
  if (!Object.hasOwn(a.verite.duel.apres, action.cible)) throw new ActionRefusee("action_inconnue");
  // Rejoue : il remplace celui d'avant. La sauvegarde ne grossit pas.
  const avant = p.duel ? { ...p, actions: p.actions.slice(0, -1) } : p;
  return { partie: avec(avant, action, { duel: action.cible }), retour: { type: "duel", cible: action.cible } as Retour };
}

/** Joue une action. Ne modifie jamais `p`. Leve ActionRefusee si l'action est impossible. */
export function jouer(a: Affaire, p: Partie, brute: Action): { partie: Partie; retour: Retour } {
  const action = forme(brute);
  if (action.type === "degainer") return degainer(a, p, action);
  if (p.accusation) throw new ActionRefusee("partie_close");
  switch (action.type) {
    case "fouiller":
      return fouiller(a, p, action);
    case "ramasser":
      return ramasser(a, p, action);
    case "interroger":
      return interroger(a, p, action);
    case "relever":
      return relever(a, p, action);
    case "proposer":
      return proposer(a, p, action);
    case "boire":
      return boire(a, p, action);
    case "accuser":
      return accuser(a, p, action);
  }
}

/** Retrouve une partie depuis son journal. Un journal trafique leve ActionRefusee. */
export function rejouer(a: Affaire, actions: Action[]): Partie {
  if (!Array.isArray(actions)) throw new ActionRefusee("action_inconnue");
  return actions.reduce((p, action) => jouer(a, p, action).partie, nouvellePartie(a));
}
