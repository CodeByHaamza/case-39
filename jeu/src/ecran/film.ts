/**
 * Un decor qu'on filme, sans y marcher : la ligne des suspects, le duel, la prison.
 * Les memes personnages que dans les lieux (dessin.ts), poses la ou le plan les veut.
 */
import { fumee, lumiere, modulo, neige, pluie, poussiere, vitre } from "./ambiance";
import { HAUTEUR, type Decor, type Point, type Rectangle, type Sens } from "./decors";
import { GENS, ombre, prete, silhouette } from "./dessin";

/** L'ordre des colonnes de duel.png (style/sources/encre/duel.py). Les quatre suspects ont toutes ces poses. */
const POSES = ["vise", "main", "genou", "terre"] as const;
export type Pose = "debout" | (typeof POSES)[number];

export interface Acteur {
  /** Un suspect, ou « inspecteur ». */
  qui: string;
  ou: Point;
  sens: Sens;
  pose?: Pose;
  /** L'inspecteur, de dos. */
  dos?: boolean;
  /** L'inspecteur marche : l'image du pas, de 0 a 7. */
  pas?: number;
  /** Il court : penche en avant, et ses jambes vont et viennent (de -1 a 1). L'inspecteur a ses propres pas. */
  penche?: number;
  foulee?: number;
  /** De 0 (en pleine lumiere) a 1 (une silhouette noire). */
  nuit?: number;
}

export interface Prise extends Pick<Decor, "image" | "fuite" | "plein" | "lueurs" | "poussiere" | "pluie" | "neige" | "sol" | "largeur"> {
  /** Ce qui passe devant tout le monde. */
  devant?: string;
  vitre?: Rectangle;
  /** Un coup de pinceau au fond, derriere tout le monde. */
  dessous?: (g: CanvasRenderingContext2D, t: number) => void;
  acteurs: (t: number) => Acteur[];
  /** Un dernier coup de pinceau, propre a ce plan. */
  dessus?: (g: CanvasRenderingContext2D, t: number) => void;
}

export interface Bobines {
  inspecteur: HTMLImageElement;
  gens: HTMLImageElement;
  duel: HTMLImageElement;
  devant: HTMLImageElement | null;
  /** Ou l'on noircit une silhouette, avant de la poser. */
  encre: HTMLCanvasElement;
}

const CARRE = 100;
/** La ligne de l'inspecteur dans duel.png. */
const SA_LIGNE = 4;

/** Quelle image de quelle planche. */
function image(a: Acteur, b: Bobines, t: number): [HTMLImageElement, readonly [number, number, number]] {
  const moi = a.qui === "inspecteur";
  if (a.pose && a.pose !== "debout") return [b.duel, [POSES.indexOf(a.pose), moi ? SA_LIGNE : GENS[a.qui].ligne, CARRE]];
  if (moi) return [b.inspecteur, [a.pas === undefined ? Number(modulo(t, 3.6) > 2.2) : 2 + a.pas, Number(a.dos ?? false), 44]];
  return [b.gens, [Number(modulo(t + GENS[a.qui].souffle, 4.1) > 2.6), GENS[a.qui].ligne, 46]];
}

function acteur(g: CanvasRenderingContext2D, p: Prise, a: Acteur, b: Bobines, t: number) {
  const e = (a.ou[1] - p.fuite) / (p.plein - p.fuite);
  const ou: Point = [Math.round(a.ou[0]), Math.round(a.ou[1])];
  const moi = a.qui === "inspecteur";
  // Les suspects sont dessines tournes a gauche, l'inspecteur a droite.
  const sens = moi ? a.sens : -a.sens;
  const [planche, ou2] = image(a, b, t);
  const penche = (a.penche ?? 0) * (moi ? 1 : -1);
  if (!prete(planche)) return;
  ombre(g, ...ou, Math.round((a.pose === "terre" ? 92 : 46) * e));
  silhouette(g, planche, ou2, ou, e, sens, penche, a.foulee);
  const nuit = a.nuit ?? 0;
  if (nuit > 0) {
    const o = b.encre.getContext("2d")!;
    o.globalCompositeOperation = "source-over";
    o.clearRect(0, 0, p.largeur, HAUTEUR);
    o.imageSmoothingEnabled = false;
    silhouette(o, planche, ou2, ou, e, sens, penche, a.foulee);
    o.globalCompositeOperation = "source-in";
    o.fillStyle = "#0c0b10";
    o.fillRect(0, 0, p.largeur, HAUTEUR);
    g.globalAlpha = nuit;
    g.drawImage(b.encre, 0, 0);
    g.globalAlpha = 1;
  }
  if ((a.pose && a.pose !== "debout") || a.dos || a.pas !== undefined || a.penche || nuit > 0.6) return;
  if (moi) fumee(g, ou[0] + a.sens * 44 * e * 0.3, ou[1] - 77 * e, a.sens, e, t);
  else {
    const { cigarette, souffle } = GENS[a.qui];
    if (cigarette) fumee(g, ou[0] + a.sens * cigarette[0] * e, ou[1] - cigarette[1] * e, a.sens, e * 0.8, t + souffle);
  }
}

/** Une image du plan, `t` secondes apres le debut. */
export function filmer(g: CanvasRenderingContext2D, p: Prise, b: Bobines, t: number) {
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, p.largeur, HAUTEUR);
  if (p.vitre) vitre(g, p.vitre, t);
  p.dessous?.(g, t);
  for (const l of p.lueurs ?? []) lumiere(g, l, t);
  for (const a of p.acteurs(t).sort((x, y) => x.ou[1] - y.ou[1])) acteur(g, p, a, b, t);
  if (prete(b.devant)) g.drawImage(b.devant, 0, 0);
  p.dessus?.(g, t);
  if (p.poussiere) poussiere(g, p.poussiere, t);
  if (p.pluie) pluie(g, p, t);
  if (p.neige) neige(g, p.neige, t);
}
