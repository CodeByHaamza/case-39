/**
 * L'air d'un decor, dessine au pixel : la pluie, les lumieres, la poussiere, la boue.
 * Tout se calcule depuis le temps, sans hasard : a l'arret, l'image est toujours la meme.
 */
import { HAUTEUR, type Decor, type Lueur, type Point, type Rectangle } from "./decors";

/** Un nombre de 0 a 1, toujours le meme pour le meme n. */
export const sort = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

export const modulo = (a: number, b: number) => ((a % b) + b) % b;

/** Une semelle qui pointe a droite : le talon, puis le bout. */
const SEMELLE = [".##..####.", "###.######", ".##..####."];

/** Des paires de chaussures dans la boue, pointe contre pointe. */
export function semelles(g: CanvasRenderingContext2D, points: readonly Point[]) {
  points.forEach(([x, y], i) => {
    const sens = i % 2 ? -1 : 1;
    for (const [decale, ligne] of [
      [0, 0],
      [-2, 5],
    ])
      SEMELLE.forEach((trait, dy) =>
        [...trait].forEach((c, dx) => {
          if (c !== "#") return;
          // Le bord du bas prend un peu de lumiere : c'est un creux.
          g.fillStyle = dy === 2 ? "#857c83" : "#3f3a47";
          g.fillRect(x + sens * (dx - 5 + decale), y + ligne + dy, 1, 1);
        }),
      );
  });
}

/** Une lumiere respire. Celle d'un neon hoquette une fois de temps en temps. */
export function lumiere(g: CanvasRenderingContext2D, { ou: [x, y], rayon, haut = 1, couleur, force, neon }: Lueur, t: number) {
  const hoquet = neon && modulo(t, 9) > 8.85 ? 0.45 : 1;
  const ici = force * (1 + 0.15 * Math.sin(t * 1.4)) * hoquet;
  g.save();
  g.globalCompositeOperation = "lighter";
  g.translate(x, y);
  g.scale(1, haut);
  const degrade = g.createRadialGradient(0, 0, 0, 0, 0, rayon);
  degrade.addColorStop(0, `rgba(${couleur}, ${ici})`);
  degrade.addColorStop(1, `rgba(${couleur}, 0)`);
  g.fillStyle = degrade;
  g.fillRect(-rayon, -rayon, rayon * 2, rayon * 2);
  g.restore();
}

export function pluie(g: CanvasRenderingContext2D, d: Pick<Decor, "sol" | "largeur">, t: number) {
  g.fillStyle = "rgba(211, 203, 185, 0.46)";
  for (let i = 0; i < 170; i++) {
    const z = 0.6 + 0.8 * sort(i);
    const y = modulo(sort(i + 200) * 238 + 300 * z * t, 238) - 12;
    const x = modulo(sort(i + 400) * 480 - 60 * z * t, 480) - 20;
    for (let k = 0; k < 8 * z; k++) g.fillRect(Math.round(x + k * 0.2), Math.round(y - k), 1, 1);
  }
  // Et les gouttes qui s'ecrasent au sol.
  const [haut, bas] = [Math.min(...d.sol.map(([, y]) => y)), HAUTEUR];
  for (let i = 0; i < 16; i++) {
    const n = t / 0.5 + sort(i + 600);
    const tour = Math.floor(n) * 31 + i;
    const etape = Math.floor((n % 1) * 4);
    if (etape > 2) continue;
    const [x, y] = [Math.round(sort(tour) * d.largeur), Math.round(haut + sort(tour + 7) * (bas - haut))];
    if (etape === 0) g.fillRect(x, y - 2, 1, 2);
    else g.fillRect(x - etape, y - (etape === 1 ? 1 : 0), 1 + etape * 2, 1);
  }
}

/** Le store a une lame toutes les quatre lignes, et deux lignes de jour entre elles. */
const LAME = 4;

/** La pluie derriere un store : on ne la voit qu'entre les lames. */
export function vitre(g: CanvasRenderingContext2D, [x, y, l, h]: Rectangle, t: number) {
  g.fillStyle = "rgba(255, 250, 232, 0.5)";
  for (let i = 0; i < l / 2; i++) {
    const vite = 90 + 80 * sort(i + 40);
    const haut = Math.round(modulo(sort(i + 80) * (h + 12) + vite * t, h + 12)) - 12;
    const long = 6 + Math.floor(sort(i + 120) * 6);
    for (let k = Math.max(0, haut); k < Math.min(h, haut + long); k++)
      if (k % LAME === 1 || k % LAME === 2) g.fillRect(x + Math.floor(sort(i) * l), y + k, 1, 1);
  }
}

/** La neige : des flocons qui descendent lentement, et qui derivent. Un pour 110 pixels de ciel. */
export function neige(g: CanvasRenderingContext2D, zones: readonly Rectangle[], t: number) {
  zones.forEach(([x, y, l, h], z) => {
    for (let i = 0; i < (l * h) / 110; i++) {
      const n = z * 500 + i;
      const pres = sort(n + 3);
      const px = modulo(sort(n) * l + t * (3 + 5 * pres) + 4 * Math.sin(t * (0.5 + pres) + n), l);
      const py = modulo(sort(n + 70) * h + t * (9 + 17 * pres), h);
      g.fillStyle = `rgba(236, 240, 250, ${0.45 + 0.45 * pres})`;
      const taille = pres > 0.86 ? 2 : 1;
      g.fillRect(x + Math.min(l - taille, Math.floor(px)), y + Math.min(h - taille, Math.floor(py)), taille, taille);
    }
  });
}

/** Des grains qui flottent, et qu'on ne voit que de temps en temps. Un pour 900 pixels de lumiere. */
export function poussiere(g: CanvasRenderingContext2D, zones: readonly Rectangle[], t: number) {
  zones.forEach(([x, y, l, h], z) => {
    for (let i = 0; i < (l * h) / 900; i++) {
      const n = z * 100 + i;
      const px = x + modulo(sort(n + 10) * l + t * (2 + 3 * sort(n)) + 5 * Math.sin(t * 0.5 + n), l);
      const py = y + modulo(sort(n + 30) * h - t * (1 + 2 * sort(n + 50)), h);
      g.fillStyle = `rgba(255, 240, 208, ${0.42 * Math.max(0, Math.sin(t * 0.7 + n * 2.4))})`;
      g.fillRect(Math.round(px), Math.round(py), 1, 1);
    }
  });
}

/** Une volute qui monte d'une cigarette tenue a (x, y). `vers` : du cote ou il souffle. */
export function fumee(g: CanvasRenderingContext2D, x: number, y: number, vers: number, e: number, t: number) {
  for (let i = 0; i < 7; i++) {
    const age = modulo(t * 0.28 + i / 7, 1);
    g.fillStyle = `rgba(236, 229, 214, ${0.55 * (1 - age)})`;
    const taille = age > 0.55 ? 2 : 1;
    g.fillRect(Math.round(x + vers * age * 4 + Math.sin(age * 7 + i) * 2.5 * age), Math.round(y - age * 26 * e), taille, taille);
  }
}
