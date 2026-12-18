import { describe, expect, it } from "vitest";
import { DECORS, type Decor, type Point } from "../src/ecran/decors";
import { auSol, avancer, deDos, echelle, parcouru, PAS, pasDe } from "../src/ecran/marche";
import { TEXTES } from "../src/ecran/textes";
import { dans } from "../src/ecran/zones";
import { chargerAffaire, LANGUES } from "./outils";

const ruelle = DECORS.ruelle!;
const loin = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(ax - bx, ay - by);

describe("la perspective", () => {
  it("le montre plus petit au fond que devant, sans jamais depasser le decor", () => {
    const [fond, devant] = [Math.min(...ruelle.sol.map(([, y]) => y)), Math.max(...ruelle.sol.map(([, y]) => y))];
    expect(echelle(ruelle, fond)).toBeLessThan(0.75 * echelle(ruelle, devant));
    expect(echelle(ruelle, devant) * 100).toBeLessThan(devant);
  });
});

describe("un clic", () => {
  it("sur le sol, vise exactement ce point", () => {
    expect(auSol(ruelle, [200, 190])).toEqual([200, 190]);
  });

  it("dans le ciel ou sur un mur, vise le bout de sol le plus proche", () => {
    for (const p of [
      [200, 20],
      [5, 5],
      [383, 100],
      [10, 215],
    ] as Point[]) {
      const q = auSol(ruelle, p);
      // Un cheveu vers l'interieur : le bord lui-meme est a pile ou face.
      const milieu: Point = [230, 186];
      expect(dans([q[0] + (milieu[0] - q[0]) * 0.01, q[1] + (milieu[1] - q[1]) * 0.01], ruelle.sol), String(p)).toBe(true);
      for (const coin of ruelle.sol) expect(loin(p, q)).toBeLessThanOrEqual(loin(p, coin) + 1e-9);
    }
  });
});

describe("un pas", () => {
  const A: Point = [150, 190];
  const B: Point = [230, 190];

  it("va vers le but, et s'arrete dessus sans le depasser", () => {
    let p = A;
    let pas = 0;
    while (loin(p, B) > 0 && pas++ < 500) {
      const q = avancer(ruelle, p, B, 1 / 60);
      expect(loin(q, B)).toBeLessThan(loin(p, B));
      p = q;
    }
    expect(p).toEqual(B);
    // Il flane, mais on n'attend pas : entre une et trois secondes pour 80 pixels.
    expect(pas / 60).toBeGreaterThan(1);
    expect(pas / 60).toBeLessThan(3);
  });

  it("est plus court au fond : il y est plus loin de nous", () => {
    const fait = (y: number) => avancer(ruelle, [200, y], [260, y], 0.1)[0] - 200;
    expect(fait(168)).toBeLessThan(fait(200));
  });

  it("ne bouge pas s'il y est deja", () => {
    expect(avancer(ruelle, A, A, 0.1)).toEqual(A);
  });
});

describe("ses pieds", () => {
  /** Les images d'un trajet, une par pas change, et la distance parcourue entre deux. */
  function trajet(de: Point, vers: Point, dt: number) {
    const images: { pas: number; x: number }[] = [];
    let [p, chemin] = [de, 0];
    while (loin(p, vers) > 0) {
      const q = avancer(ruelle, p, vers, dt);
      chemin += parcouru(ruelle, p, q);
      p = q;
      if (images.at(-1)?.pas !== pasDe(chemin)) images.push({ pas: pasDe(chemin), x: p[0] });
    }
    return images;
  }

  it("passent par les huit images, dans l'ordre, sans en sauter", () => {
    const images = trajet([120, 197], [320, 197], 1 / 60).map((i) => i.pas);
    expect(new Set(images).size).toBe(PAS);
    images.slice(1).forEach((pas, i) => expect(pas).toBe((images[i] + 1) % PAS));
  });

  it("ne glissent pas : le sol defile d'autant a chaque pas, vite ou lentement", () => {
    for (const dt of [1 / 144, 1 / 60, 1 / 30]) {
      const images = trajet([120, 197], [320, 197], dt).slice(1, -1);
      // A sa vraie taille, la jambe posee recule de 66 unites du dessin par image, et un pixel en fait 14,55.
      const moyenne = (images.at(-1)!.x - images[0].x) / (images.length - 1);
      expect(moyenne).toBeCloseTo(66 / 14.55, 0);
    }
  });

  it("font des pas plus courts au fond, mais autant de pas par seconde", () => {
    const [fond, devant] = [168, 200].map((y) => trajet([180, y], [240, y], 1 / 60).length);
    expect(fond).toBeGreaterThan(devant);
    const unPas = (y: number) => parcouru(ruelle, [200, y], avancer(ruelle, [200, y], [260, y], 0.1));
    expect(unPas(168)).toBeCloseTo(unPas(200), 5);
  });
});

describe("sa silhouette", () => {
  it("est de dos quand il s'eloigne, de trois quarts sinon", () => {
    expect(deDos([200, 200], [200, 170])).toBe(true);
    expect(deDos([200, 200], [215, 170])).toBe(true);
    expect(deDos([200, 170], [200, 200])).toBe(false);
    expect(deDos([150, 190], [230, 182])).toBe(false);
    expect(deDos([200, 200], [200, 200])).toBe(false);
  });
});

describe.each(Object.entries(DECORS) as [string, Decor][])("le decor de %s", (id, d) => {
  it.each(LANGUES)("montre chaque objet du lieu, une seule fois (%s)", (langue) => {
    const { contient } = chargerAffaire(langue).lieux.find((l) => l.id === id)!;
    const rangs = d.objets.flatMap((o) => (o.rang === undefined ? [] : [o.rang]));
    expect(rangs.sort()).toEqual([...contient.keys()]);
  });

  it("a un nom pour chaque objet, et une remarque pour ceux qui ne sont pas des indices", () => {
    for (const t of [TEXTES.en, TEXTES.fr])
      for (const o of d.objets) {
        expect(t.promenade.objets[o.cle], o.cle).toBeTruthy();
        expect(o.cle in t.promenade.remarques, o.cle).toBe(o.rang === undefined);
      }
  });

  it("a un sol sans creux : en ligne droite, on n'en sort jamais", () => {
    const sens = d.sol.map(([x, y], i) => {
      const [a, b] = [d.sol[(i + 1) % d.sol.length], d.sol[(i + 2) % d.sol.length]];
      return Math.sign((a[0] - x) * (b[1] - a[1]) - (a[1] - y) * (b[0] - a[0]));
    });
    expect(new Set(sens).size).toBe(1);
  });

  it("le fait s'arreter sur le sol, devant chaque objet", () => {
    expect(auSol(d, d.arrivee)).toEqual(d.arrivee);
    for (const o of d.objets) {
      expect(auSol(d, o.pied), o.cle).toEqual(o.pied);
      // Un indice brille, et dans sa zone : sinon, on cherche au pixel.
      expect(o.eclat !== undefined, o.cle).toBe(o.rang !== undefined);
      const [x, y, l, h] = o.zone;
      if (o.eclat) expect(o.eclat[0] > x && o.eclat[0] < x + l && o.eclat[1] > y && o.eclat[1] < y + h, o.cle).toBe(true);
      const milieu = o.zone[0] + o.zone[2] / 2;
      expect(Math.sign(milieu - o.pied[0]), `${o.cle} : il lui tourne le dos`).toBe(o.sens);
    }
  });

  it("a des objets assez grands pour un doigt, et qui ne se chevauchent pas", () => {
    d.objets.forEach(({ cle, zone: [x, y, l, h] }, i) => {
      expect(x >= 0 && y >= 0 && x + l <= 384 && y + h <= 216, cle).toBe(true);
      // Sur un telephone, un pixel du decor en fait au moins 2,2 : 44 px, c'est 20.
      expect(Math.min(l, h), cle).toBeGreaterThanOrEqual(20);
      for (const {
        cle: autre,
        zone: [ax, ay, al, ah],
      } of d.objets.slice(i + 1))
        expect(x < ax + al && ax < x + l && y < ay + ah && ay < y + h, `${cle} sur ${autre}`).toBe(false);
    });
  });
});
