/**
 * Le corps a corps, vu de derriere l'inspecteur : le salon, l'autre en face, et nos deux poings.
 * Que du dessin, une image a la fois. Qui touche et qui rate, c'est combat.ts.
 */
import { HAUTEUR } from "./decors";

/** Les planches viennent de style/sources/encre/combat.py : la taille d'une image, et ce que chacune montre. */
const LUI = { l: 260, h: 210, y: 12, poses: ["garde", "armeD", "armeG", "passeD", "passeG", "touche", "regarde"] } as const;
const MOI = { l: 220, h: 200, y: 16, poses: ["garde", "gauche", "droite", "baisse", "recule"] } as const;

const NOIR = "#0c0b10";
/** Le fond fait 384 de large : au-dela, la piece se perd dans le noir. Et la ou est la pendule. */
const FOND = 384;
const PENDULE = { x: 110, y: 168 };

export interface Vue {
  /** En secondes, pour ce qui bouge tout seul. 0 : rien ne bouge. */
  t: number;
  lui: { pose: (typeof LUI.poses)[number]; x: number; y?: number };
  /** `x` : de combien on s'est ecarte, en pixels du jeu. */
  moi: { pose: (typeof MOI.poses)[number]; x: number; y?: number };
  /** Le choc, de 1 a 0 : l'image tremble. */
  choc?: number;
  /** Le voile noir, de 0 a 1. */
  noir?: number;
  /** C'est fini : il est assis la-bas, contre la pendule, et le couteau est par terre. */
  assis?: boolean;
}

type Pinceau = CanvasRenderingContext2D;

function poser(
  g: Pinceau,
  planche: HTMLImageElement,
  { l, h, y }: { l: number; h: number; y: number },
  rang: number,
  x: number,
  dy: number,
) {
  g.drawImage(planche, rang * l, 0, l, h, Math.round(x - l / 2), Math.round(y + dy), l, h);
}

export function dessinerArene(g: Pinceau, v: Vue, [fond, lui, moi, assis]: HTMLImageElement[]) {
  const { width: w, height } = g.canvas;
  g.imageSmoothingEnabled = false;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = NOIR;
  g.fillRect(0, 0, w, height);
  // Le sol est en bas de l'ecran, quelle que soit sa hauteur.
  const tremble = v.choc && v.t ? Math.round(Math.sin(v.t * 60) * 4 * v.choc) : 0;
  g.translate(tremble, height - HAUTEUR);

  // La piece glisse un peu a l'oppose de nous : elle est plus loin. Pour la fin, on regarde vers la pendule.
  const milieu = w / 2;
  const recul = v.assis ? Math.max(0, 62 - (PENDULE.x - FOND / 2 + milieu)) : -v.moi.x * 0.14;
  const bord = Math.round(milieu - FOND / 2 + recul);
  g.drawImage(fond, bord, 0);
  if (height > HAUTEUR) {
    // Le plafond continue : la meme image, a l'envers, qui se perd dans le noir.
    g.save();
    g.scale(1, -1);
    g.drawImage(fond, bord, 0);
    g.restore();
    const ombre = g.createLinearGradient(0, 0, 0, Math.max(-24, HAUTEUR - height));
    ombre.addColorStop(0, "rgba(12, 11, 16, .25)");
    ombre.addColorStop(1, NOIR);
    g.fillStyle = ombre;
    g.fillRect(-8, HAUTEUR - height, w + 16, height - HAUTEUR);
  }
  g.fillStyle = v.assis ? "rgba(12, 11, 16, .2)" : "rgba(12, 11, 16, .4)";
  g.fillRect(-8, HAUTEUR - height, w + 16, height);
  for (const [x, sens] of [
    [bord, 1],
    [bord + FOND, -1],
  ] as const) {
    if (sens > 0 ? x <= -8 : x >= w + 8) continue;
    const voile = g.createLinearGradient(x, 0, x + 60 * sens, 0);
    voile.addColorStop(0, NOIR);
    voile.addColorStop(1, "rgba(12, 11, 16, 0)");
    g.fillStyle = voile;
    g.fillRect(sens > 0 ? x : x - 60, HAUTEUR - height, 60, height);
  }

  if (v.assis) {
    const x = bord + PENDULE.x;
    g.fillStyle = "rgba(12, 11, 16, .6)";
    g.fillRect(x - 27, PENDULE.y - 2, 54, 4);
    g.drawImage(assis, Math.round(x - assis.width / 2), PENDULE.y - assis.height);
    // Le couteau, sur le tapis.
    g.fillStyle = "#3b2a26";
    g.fillRect(x + 44, 180, 5, 2);
    g.fillStyle = "#f6efdc";
    g.fillRect(x + 49, 180, 14, 1);
    g.fillStyle = "#9d978f";
    g.fillRect(x + 49, 181, 13, 1);
  } else {
    const rang = LUI.poses.indexOf(v.lui.pose);
    // Sur un ecran etroit, il se decale : la lame levee reste dans l'image.
    const place = v.lui.pose === "armeD" ? Math.min(0, milieu - 132 + v.moi.x * 0.22) : 0;
    poser(g, lui, LUI, rang, milieu + v.lui.x - v.moi.x * 0.22 + place, v.lui.y ?? 0);
  }
  poser(g, moi, MOI, MOI.poses.indexOf(v.moi.pose), milieu + v.moi.x, v.moi.y ?? 0);

  if (v.noir) {
    g.fillStyle = `rgba(12, 11, 16, ${v.noir})`;
    g.fillRect(-8, HAUTEUR - height, w + 16, height);
  }
}
