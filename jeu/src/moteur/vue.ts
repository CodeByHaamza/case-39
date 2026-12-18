/**
 * Ce que le navigateur a le droit de voir, et rien d'autre.
 * Jamais un lien, une verite, ce que cache un personnage, ni une carte pas encore trouvee :
 * sinon F12 donne la solution (docs/3-technique.md). Le test de fuite le verifie sur toutes les parties.
 */
import type { Affaire, Poste } from "./affaire";
import { GORGEES } from "./cafe";
import { dialogue, type VueDialogue } from "./dialogue";
import { fin, type VueFin } from "./fin";
import { GUILLEMETS } from "./langues";
import { penalites, tailleTrio, type Fil, type Partie } from "./partie";
import { lieuxOuverts } from "./regles";

export type Genre = "indice" | "temoignage" | "confrontation" | "document";

export interface Carte {
  id: string;
  genre: Genre;
  titre: string;
  texte?: string;
  /** Qui parle : un suspect, l'agent Perrin, ou la salle. */
  qui?: string;
  /** Ou l'indice a ete trouve. */
  lieu?: string;
  /** Il y a une trace de doigts dessus, pas encore relevee. */
  empreinte?: true;
}

export interface VuePersonnage {
  id: string;
  nom: string;
  age: number;
  metier: string;
  victime: boolean;
  ligne: string;
  lieu?: string;
  connu: string[];
  signe: string;
  /** Deja interroge : le joueur le sait, rien de cache. */
  interroge: boolean;
  /** Ce qu'il dit, avec son visage. La victime ne dit rien. */
  dialogue?: VueDialogue;
}

export interface VueLieu {
  id: string;
  nom: string;
  court: string;
  texte: string;
  etat: "ferme" | "ouvert" | "fouille";
  /** Ce qu'on dit au moment ou sa porte s'ouvre. Rien avant : ca raconterait comment. */
  annonce?: [string, string];
  /** Ce qu'il y a a ramasser, dans l'ordre : la carte si on la tient, null sinon. Vide si la porte est fermee. */
  objets: (string | null)[];
}

export interface VuePartie {
  langue: Affaire["langue"];
  numero: number;
  /** Les mots de l'ecran propres a cette affaire (textes/index.ts les pose par-dessus les autres). */
  mots?: Affaire["mots"];
  titre: string;
  date: string;
  club: string;
  briefing: Affaire["briefing"];
  personnages: VuePersonnage[];
  lieux: VueLieu[];
  cartes: Carte[];
  fils: Fil[];
  liens: { trouves: number; total: number };
  tailleTrio: number;
  cafe: { reste: number; indices: string[] };
  penalites: number;
  fini: boolean;
  /** La grille de la nuit : les heures, jamais les reponses. */
  soiree: Affaire["soiree"];
  /** De quoi accuser : les trois questions, et le defi au lecteur quand tout est trouve. */
  accusation: { questions: Record<Poste, string>; rang: Record<string, string>; defi?: string[] };
  /** Apres l'accusation seulement : la scene, la note, la verite. */
  fin?: VueFin;
  /** Le numero de l'affaire qui s'ouvre, une fois celle-ci finie. Le serveur l'ajoute : lui seul sait lesquelles il a. */
  suite?: number;
  /** Le classeur : toutes les affaires, par leur titre. Rien de ce qu'il y a dedans. */
  dossiers?: { numero: number; titre: string; date: string }[];
}

function carte(a: Affaire, id: string): Carte {
  const i = a.indices.find((x) => x.id === id);
  if (i) return { id, genre: "indice", titre: i.nom, texte: i.texte, lieu: i.lieu };
  const t = a.temoignages.find((x) => x.id === id);
  if (t) return { id, genre: "temoignage", titre: t.sujet, texte: t.texte, qui: t.qui };
  const c = a.confrontations.find((x) => x.id === id);
  if (c) return { id, genre: "confrontation", titre: c.sujet, texte: c.texte, qui: c.qui };
  const e = a.empreintes?.find((x) => x.id === id);
  if (e) return { id, genre: "indice", titre: e.nom, texte: e.texte, lieu: carte(a, e.sur).lieu };
  const d = a.documents.find((x) => x.id === id);
  if (d) return { id, genre: "document", titre: d.nom, lieu: a.lieux.find((l) => l.contient.includes(id))?.id };
  throw new Error(`carte inconnue : ${id}`);
}

/** Sur papier, les cartes ont un code : « (X1) ». A l'ecran, elles ont un titre. Celle qu'on n'a pas reste muette. */
function sansCodes(a: Affaire, p: Partie, indice: string): string {
  const [ouvre, ferme] = GUILLEMETS[a.langue];
  return indice.replace(/ \(([DEITX]\d+)\)/g, (_, id: string) => (p.cartes.includes(id) ? ` (${ouvre}${carte(a, id).titre}${ferme})` : ""));
}

export function vue(a: Affaire, p: Partie): VuePartie {
  const ouverts = lieuxOuverts(a, new Set(p.valides));
  const taille = tailleTrio(a, p);
  const aRelever = new Set(a.empreintes?.filter((e) => !p.cartes.includes(e.id)).map((e) => e.sur));
  return {
    langue: a.langue,
    numero: a.numero,
    ...(a.mots && { mots: a.mots }),
    titre: a.titre,
    date: a.date,
    club: a.club,
    briefing: a.briefing,
    personnages: a.personnages.map((perso) => {
      const { id, nom, age, metier, victime, ligne, lieu, connu, signe } = perso;
      return {
        id,
        nom,
        age,
        metier,
        victime: Boolean(victime),
        ligne,
        ...(lieu && { lieu }),
        connu,
        signe,
        interroge: p.interroges.includes(id),
        dialogue: dialogue(a, perso, p.cartes),
      };
    }),
    lieux: a.lieux.map(({ id, nom, court, texte, texteOuvert, annonce, contient }) => ({
      id,
      nom,
      court,
      texte: (ouverts.has(id) && texteOuvert) || texte,
      etat: p.fouilles.includes(id) ? "fouille" : ouverts.has(id) ? "ouvert" : "ferme",
      ...(ouverts.has(id) && annonce && { annonce }),
      objets: ouverts.has(id) ? contient.map((c) => (p.cartes.includes(c) ? c : null)) : [],
    })),
    cartes: p.cartes.map((id) => ({ ...carte(a, id), ...(aRelever.has(id) && { empreinte: true as const }) })),
    fils: p.fils,
    liens: { trouves: p.valides.length, total: a.liens.length },
    tailleTrio: taille,
    cafe: {
      reste: GORGEES - p.gorgees,
      indices: p.indices.map(({ lien, rang }) => sansCodes(a, p, a.liens.find((l) => l.n === lien)!.indices[rang])),
    },
    penalites: penalites(p),
    fini: taille === 0,
    soiree: a.soiree,
    accusation: { questions: a.accusation.questions, rang: a.accusation.rang, ...(taille === 0 && { defi: a.accusation.defi }) },
    fin: fin(a, p),
  };
}
