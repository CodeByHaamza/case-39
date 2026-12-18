import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CABINET, DECORS, HAUTEUR, type Decor, type Mots, type Point } from "../src/ecran/decors";
import { GENS } from "../src/ecran/dessin";
import { auSol, avancer, deDos, echelle, parcouru, PAS, pasDe } from "../src/ecran/marche";
import { TEXTES } from "../src/ecran/textes";
import { dans } from "../src/ecran/zones";
import { DECORS_FERMES } from "../src/serveur/decors";
import { AFFAIRES, chargerAffaire, LANGUES } from "./outils";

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

/** Les lieux ouverts, dans le code du navigateur ; les lieux fermes, que le serveur garde. */
const LIEUX: Record<string, Decor> = { ...DECORS, ...DECORS_FERMES };
/** Et le bureau de l'inspecteur, ou l'affaire ne cache rien. */
const TOUS: Record<string, Decor> = { ...LIEUX, cabinet: CABINET };
/** Le lieu de ce nom, dans son affaire : un nom ne sert qu'une fois. */
const lieu = (langue: (typeof LANGUES)[number], id: string) =>
  AFFAIRES.flatMap((n) => chargerAffaire(langue, n).lieux).find((l) => l.id === id);
const numeroDe = (id: string) => AFFAIRES.find((n) => chargerAffaire("en", n).lieux.some((l) => l.id === id)) ?? 1;
const mots = (langue: (typeof LANGUES)[number], id: string): Mots =>
  id === "cabinet"
    ? { ...TEXTES[langue].cabinet, vide: "Rien a trouver ici." }
    : id in DECORS
      ? TEXTES[langue].promenade.lieux[id as keyof typeof DECORS]
      : lieu(langue, id)!.decor!;

/** La taille d'un webp sans perte : 14 bits chacune, apres la signature. */
function taille(url: string | URL): [number, number] {
  const o = readFileSync(url);
  expect(o.subarray(12, 16).toString()).toBe("VP8L");
  const bits = o.readUInt32LE(21);
  return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
}

describe("les decors", () => {
  it("couvrent tous les lieux, et ceux qui sont fermes au depart ne sont pas dans le navigateur", () => {
    const { lieux } = chargerAffaire("en");
    expect(Object.keys(DECORS).sort()).toEqual(
      lieux
        .filter((l) => !l.ferme)
        .map((l) => l.id)
        .sort(),
    );
    const suivantes = AFFAIRES.slice(1).flatMap((n) => chargerAffaire("en", n).lieux);
    expect(Object.keys(DECORS_FERMES)).toEqual([...lieux.filter((l) => l.ferme), ...suivantes].map((l) => l.id));
  });

  it("placent chaque suspect une fois, et jamais la victime", () => {
    const suspects = AFFAIRES.flatMap((n) => chargerAffaire("en", n).personnages).filter((p) => !p.victime);
    const places = Object.values(TOUS).flatMap((d) => d.objets.flatMap((o) => o.qui ?? []));
    expect(places.sort()).toEqual(suspects.map((p) => p.id).sort());
  });

  it("placent chacun dans le lieu que dit l'affaire", () => {
    for (const p of AFFAIRES.slice(1).flatMap((n) => chargerAffaire("en", n).personnages))
      if (p.lieu) expect(DECORS_FERMES[p.lieu].objets.map((o) => o.qui)).toContain(p.id);
  });

  it("ont des portes qui menent dans une piece de la meme affaire, et une porte pour en revenir", () => {
    let portes = 0;
    for (const [id, d] of Object.entries(DECORS_FERMES))
      for (const { mene } of d.objets) {
        if (typeof mene !== "string") continue;
        portes++;
        expect(numeroDe(mene), `${id} mene a ${mene}`).toBe(numeroDe(id));
        expect(
          DECORS_FERMES[mene].objets.filter((o) => o.mene === id),
          `de ${mene} a ${id}`,
        ).toHaveLength(1);
      }
    // L'appartement de l'affaire 3 : cinq pieces, quatre portes, et chacune se passe dans les deux sens.
    expect(portes).toBe(8);
  });

  it("placent les temoins derriere un indice, et seulement des gens qu'on sait dessiner", () => {
    for (const o of Object.values(TOUS).flatMap((d) => d.objets)) {
      if (o.qui) expect(GENS).toHaveProperty(o.qui);
      if (o.figure) {
        expect(GENS).toHaveProperty(o.figure.qui);
        expect(o.rang).toBeDefined();
      }
    }
  });
});

describe.each(Object.entries(TOUS))("le decor de %s", (id, d) => {
  it.each(LANGUES)("montre chaque objet du lieu, une seule fois (%s)", (langue) => {
    const contient = lieu(langue, id)?.contient ?? [];
    const rangs = d.objets.flatMap((o) => o.rang ?? []);
    expect(rangs.sort()).toEqual([...contient.keys()]);
  });

  it.each(LANGUES)("a un nom pour chaque objet, et une remarque pour ceux qui ne sont pas des indices (%s)", (langue) => {
    const { objets, remarques, vide } = mots(langue, id);
    const gestes = id === "cabinet" ? Object.keys(TEXTES[langue].cabinet.gestes) : [];
    const choses = d.objets.filter((o) => !o.qui);
    expect(Object.keys(objets).sort()).toEqual(choses.map((o) => o.cle).sort());
    expect(Object.keys(remarques).sort()).toEqual(
      choses
        // Une porte ne dit rien : elle s'ouvre. Sauf si la piece est fermee a cle.
        .filter((o) => o.rang === undefined && !gestes.includes(o.cle) && (typeof o.mene !== "string" || lieu(langue, o.mene)!.ferme))
        .map((o) => o.cle)
        .sort(),
    );
    for (const x of [...Object.values(objets), ...Object.values(remarques), vide]) expect(x.trim()).not.toBe("");
  });

  it("a un sol sans creux : en ligne droite, on n'en sort jamais", () => {
    const sens = d.sol.map(([x, y], i) => {
      const [a, b] = [d.sol[(i + 1) % d.sol.length], d.sol[(i + 2) % d.sol.length]];
      return Math.sign((a[0] - x) * (b[1] - a[1]) - (a[1] - y) * (b[0] - a[0]));
    });
    expect(new Set(sens).size).toBe(1);
  });

  it("le fait s'arreter sur le sol, devant chaque objet", () => {
    for (const p of [d.entree, d.arrivee]) expect(auSol(d, p)).toEqual(p);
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

  it("a sa sortie a gauche : rien n'est plus pres du bord", () => {
    expect(auSol(d, d.sortie)).toEqual(d.sortie);
    for (const o of d.objets) expect(o.pied[0], o.cle).toBeGreaterThanOrEqual(d.sortie[0]);
  });

  it("le fait entrer de face, sans cacher un indice des son arrivee", () => {
    expect(deDos(d.entree, d.arrivee)).toBe(false);
    const [x, y] = d.arrivee;
    const e = echelle(d, y);
    for (const { eclat, cle } of d.objets)
      if (eclat) expect(Math.abs(eclat[0] - x) < 18 * e && eclat[1] > y - 98 * e && eclat[1] < y, cle).toBe(false);
  });

  it("ne le colle a personne quand il s'arrete", () => {
    for (const { ou, cle } of d.objets)
      if (ou)
        for (const o of d.objets) expect(Math.abs(o.pied[0] - ou[0]) > 20 || o.pied[1] - ou[1] > 12, `${o.cle} cache ${cle}`).toBe(true);
  });

  it("montre la tete de chaque suspect dans sa zone, et lui laisse la place de s'approcher", () => {
    for (const o of d.objets) {
      expect(o.ou !== undefined, o.cle).toBe(o.qui !== undefined);
      if (!o.ou) continue;
      const [x, y, l, h] = o.zone;
      const tete = o.ou[1] - 88 * echelle(d, o.ou[1]);
      expect(o.ou[0] > x && o.ou[0] < x + l && tete > y && tete < y + h, o.cle).toBe(true);
      expect(loin(o.ou, o.pied), o.cle).toBeGreaterThan(16);
    }
  });

  it("a des objets assez grands pour un doigt, et qui ne se chevauchent pas", () => {
    d.objets.forEach(({ cle, zone: [x, y, l, h] }, i) => {
      expect(x >= 0 && y >= 0 && x + l <= d.largeur && y + h <= HAUTEUR, cle).toBe(true);
      // Sur un telephone, un pixel du decor en fait au moins 2,2 : 44 px, c'est 20.
      expect(Math.min(l, h), cle).toBeGreaterThanOrEqual(20);
      for (const {
        cle: autre,
        zone: [ax, ay, al, ah],
      } of d.objets.slice(i + 1))
        expect(x < ax + al && ax < x + l && y < ay + ah && ay < y + h, `${cle} sur ${autre}`).toBe(false);
    });
  });

  it("range ses objets de gauche a droite : c'est l'ordre du clavier", () => {
    const milieux = d.objets.map(({ zone: [x, , l] }) => x + l / 2);
    expect(milieux).toEqual([...milieux].sort((a, b) => a - b));
  });

  it("a une image a sa taille, et la meme pour ce qui passe devant", () => {
    const dossier = id in DECORS_FERMES ? `../documents${numeroDe(id) > 1 ? `/${numeroDe(id)}` : ""}` : "../public";
    for (const image of [d.image, ...(d.devant ? [d.devant.image] : [])])
      expect(taille(new URL(dossier + image, import.meta.url)), image).toEqual([d.largeur, HAUTEUR]);
    for (const {
      zone: [x, y, l, h],
      pied,
    } of d.devant?.morceaux ?? []) {
      expect(x >= 0 && y >= 0 && x + l <= d.largeur && y + h <= HAUTEUR).toBe(true);
      // Il touche le sol la ou il finit, a un cheveu pres.
      expect(Math.abs(pied - (y + h))).toBeLessThan(12);
    }
  });
});
