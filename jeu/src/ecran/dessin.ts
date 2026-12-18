/**
 * Ce qui bouge dans un decor, dessine au pixel : l'inspecteur, son ombre, sa fumee, la pluie, le neon.
 * Tout se calcule depuis le temps, sans hasard : a l'arret, l'image est toujours la meme.
 */
import { HAUTEUR, LARGEUR, type Decor, type Point } from "./decors";
import { echelle } from "./marche";

/**
 * La planche du personnage : des images de 44 par 100. Debout, il respire, puis les huit pas.
 * Une ligne de trois quarts, une ligne de dos.
 */
const L = 44;
const H = 100;
const PREMIER_PAS = 2;

export interface Scene {
  x: number;
  y: number;
  sens: 1 | -1;
  dos: boolean;
  /** L'image du pas, ou null s'il est arrete. */
  pas: number | null;
  /** Ce qui brille encore : les indices pas ramasses. */
  eclats: readonly Point[];
}

/** Un nombre de 0 a 1, toujours le meme pour le meme n. */
const sort = (n: number) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

const modulo = (a: number, b: number) => ((a % b) + b) % b;

/** Une semelle qui pointe a droite : le talon, puis le bout. */
const SEMELLE = [".##..####.", "###.######", ".##..####."];

/** Des paires de chaussures dans la boue, pointe contre pointe. */
function semelles(g: CanvasRenderingContext2D, points: readonly Point[]) {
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

/** Le neon bave sur le mur, et dans les flaques. Il respire, et hoquette une fois de temps en temps. */
function neon(g: CanvasRenderingContext2D, [x, y]: Point, t: number) {
  const hoquet = modulo(t, 9) > 8.85 ? 0.45 : 1;
  const force = (0.2 + 0.03 * Math.sin(t * 1.4)) * hoquet;
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const [cy, rayon, haut, part] of [
    [y, 62, 1, 1],
    [186, 46, 0.34, 1.1],
  ]) {
    g.save();
    g.translate(x, cy);
    g.scale(1, haut);
    const lueur = g.createRadialGradient(0, 0, 0, 0, 0, rayon);
    lueur.addColorStop(0, `rgba(255, 40, 60, ${force * part})`);
    lueur.addColorStop(1, "rgba(255, 40, 60, 0)");
    g.fillStyle = lueur;
    g.fillRect(-rayon, -rayon, rayon * 2, rayon * 2);
    g.restore();
  }
  g.restore();
}

/** Le sol est mouille : le pied qui se pose fait deux gouttes de chaque cote. */
function eclabousser(g: CanvasRenderingContext2D, s: Scene, x: number, y: number, e: number) {
  const etape = s.pas! % 4;
  if (etape > 1) return;
  const pied = s.dos ? x + (s.pas! < 4 ? 3 : -3) : Math.round(x + s.sens * 11 * e);
  g.fillStyle = "rgba(246, 239, 220, 0.7)";
  for (const cote of [-1, 1]) g.fillRect(pied + cote * (4 + etape * 2), y - 2 + etape, 1, 1);
}

function inspecteur(g: CanvasRenderingContext2D, d: Decor, s: Scene, planche: HTMLImageElement, t: number) {
  const e = echelle(d, s.y);
  const [l, h] = [Math.round(L * e), Math.round(H * e)];
  const [x, y] = [Math.round(s.x), Math.round(s.y)];
  // L'ombre, en lignes : pas de bord flou dans du pixel art.
  g.fillStyle = "rgba(12, 11, 16, 0.6)";
  for (let i = -2; i <= 2; i++) {
    const demi = Math.round(l * 0.42 * Math.sqrt(1 - (i / 3) ** 2));
    g.fillRect(x - demi, y + i, demi * 2, 1);
  }
  g.save();
  g.translate(x, y - h + 1);
  g.scale(s.sens, 1);
  // Debout, ses epaules montent quand il inspire.
  const colonne = s.pas === null ? Number(modulo(t, 3.6) > 2.2) : PREMIER_PAS + s.pas;
  if (planche.complete && planche.naturalWidth) g.drawImage(planche, colonne * L, s.dos ? H : 0, L, H, -Math.round(l / 2), 0, l, h);
  g.restore();
  if (s.pas !== null) return eclabousser(g, s, x, y, e);
  if (s.dos) return;
  // La fumee de la cigarette, quand il s'arrete.
  const [bx, by] = [x + s.sens * l * 0.3, y - h * 0.77];
  for (let i = 0; i < 7; i++) {
    const age = modulo(t * 0.28 + i / 7, 1);
    g.fillStyle = `rgba(236, 229, 214, ${0.55 * (1 - age)})`;
    const taille = age > 0.55 ? 2 : 1;
    g.fillRect(Math.round(bx + s.sens * age * 4 + Math.sin(age * 7 + i) * 2.5 * age), Math.round(by - age * 26 * e), taille, taille);
  }
}

function pluie(g: CanvasRenderingContext2D, d: Decor, t: number) {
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
    const [x, y] = [Math.round(sort(tour) * LARGEUR), Math.round(haut + sort(tour + 7) * (bas - haut))];
    if (etape === 0) g.fillRect(x, y - 2, 1, 2);
    else g.fillRect(x - etape, y - (etape === 1 ? 1 : 0), 1 + etape * 2, 1);
  }
}

/** Une petite etoile rouge, qui pulse doucement. */
function eclat(g: CanvasRenderingContext2D, [x, y]: Point, t: number) {
  const bras = 1 + Math.round(1.5 + 1.5 * Math.sin(t * 2.6 + x));
  g.fillStyle = "#1a1016";
  g.fillRect(x - bras - 1, y - 1, bras * 2 + 3, 3);
  g.fillRect(x - 1, y - bras - 1, 3, bras * 2 + 3);
  g.fillStyle = "#ff4b55";
  g.fillRect(x - bras, y, bras * 2 + 1, 1);
  g.fillRect(x, y - bras, 1, bras * 2 + 1);
  g.fillStyle = "#fff3e0";
  g.fillRect(x, y, 1, 1);
}

/** Une image de la scene, `t` secondes apres l'arrivee. */
export function dessiner(g: CanvasRenderingContext2D, d: Decor, s: Scene, planche: HTMLImageElement, t: number) {
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, LARGEUR, HAUTEUR);
  if (d.neon) neon(g, d.neon, t);
  if (d.semelles) semelles(g, d.semelles);
  for (const p of s.eclats) eclat(g, p, t);
  inspecteur(g, d, s, planche, t);
  pluie(g, d, t);
}
