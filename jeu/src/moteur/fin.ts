/**
 * La fin de l'affaire : la confrontation, le duel, la derniere scene, la note et la verite. Tout part
 * apres l'accusation : la partie est close, il n'y a plus rien a deviner. Sauf la suite du duel, qui attend le tir.
 */
import { POSTES, type Affaire, type Cible, type DecorFin, type Finale } from "./affaire";
import type { Humeur, Replique } from "./dialogue";
import { penalites, type Partie } from "./partie";

export interface LigneScene extends Replique {
  /** "moi" : l'inspecteur. "lui" : celui qu'on accuse. */
  qui: "moi" | "lui";
  /** La carte posee sur la table avec cette replique. */
  piece?: string;
}

export interface VueFin {
  accuse: string;
  juste: boolean;
  scene: LigneScene[];
  /** Le bon accuse ne se laisse pas faire. Sans `cible`, le face-a-face n'est pas encore joue. */
  duel?: { genre: Finale; geste: string; course?: [string, string]; cible?: Cible; apres?: string };
  /** La derniere scene, plan par plan. Vide tant que le duel n'est pas joue. */
  plans: { decor: DecorFin; qui: string | null; texte: string }[];
  /** L'epilogue de cette fin-la. Vide tant que le duel n'est pas joue. */
  conclusion: string[];
  postes: { titre: string; attendu: string; juste: boolean; points: number; max: number }[];
  penalites: number;
  total: number;
  max: number;
  grade: string;
  verite: { coupable: string; resume: string; chronologie: [string, string][]; pourquoiPas: [string, string][] };
}

export function fin(a: Affaire, p: Partie): VueFin | undefined {
  const { accusation } = p;
  if (!accusation) return undefined;
  const { verite } = a;
  const { ouverture, depose, coupable, dementis } = verite.confrontation;
  const juste = accusation.qui === verite.coupable;
  const bonnes = POSTES.map((k) => verite.pieces[k].includes(accusation[k]));

  const moi = (texte: string, piece?: string): LigneScene => ({ qui: "moi", texte, humeur: "a", ...(piece && { piece }) });
  const lui = ([texte, humeur]: [string, string]): LigneScene => ({ qui: "lui", texte, humeur: humeur as Humeur });
  const scene = juste
    ? [
        moi(ouverture),
        lui(coupable.accueil),
        ...POSTES.flatMap((k, i) => [moi(depose[k], accusation[k]), lui(coupable[k][bonnes[i] ? "juste" : "faux"])]),
        lui(bonnes.every(Boolean) ? coupable.aveu : coupable.doute),
        lui(verite.duel.annonce),
      ]
    : [moi(ouverture), lui(dementis[accusation.qui])];

  const issue = juste ? p.duel : accusation.qui;
  const suite = issue ? verite.fins[issue] : undefined;

  // Le bareme suit toujours le meme ordre : qui, l'arme, le trucage, le mobile.
  const postes = a.bareme.map(([titre, attendu, max], i) => {
    const bon = i === 0 ? juste : bonnes[i - 1];
    return { titre, attendu, juste: bon, points: bon ? max : 0, max };
  });
  const perdus = penalites(p);
  const total = Math.max(0, postes.reduce((n, x) => n + x.points, 0) - perdus);
  return {
    accuse: accusation.qui,
    juste,
    scene,
    ...(juste && {
      duel: {
        genre: verite.duel.genre ?? "duel",
        geste: verite.duel.geste,
        ...(verite.duel.course && { course: verite.duel.course }),
        ...(p.duel && { cible: p.duel, apres: verite.duel.apres[p.duel] }),
      },
    }),
    plans: (suite?.plans ?? []).map(([decor, qui, texte]) => ({ decor, qui, texte })),
    conclusion: suite?.epilogue ?? [],
    postes,
    penalites: perdus,
    total,
    max: a.bareme.reduce((n, [, , x]) => n + x, 0),
    grade: a.rangs.find(([seuil]) => total >= seuil)![1],
    verite: {
      coupable: verite.coupable,
      resume: verite.resume,
      chronologie: verite.chronologie,
      pourquoiPas: verite.pourquoi_pas,
    },
  };
}
