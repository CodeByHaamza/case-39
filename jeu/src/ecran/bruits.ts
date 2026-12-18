/**
 * Les bruits du jeu, fabriques point par point : aucun fichier a charger, aucun droit a demander.
 * Que du calcul : une recette rend des echantillons de -1 a 1. C'est son.ts qui les joue.
 */

type Hasard = () => number;
type Recette = (hz: number, hasard: Hasard) => Float32Array<ArrayBuffer>;
type Onde = (t: number) => number;

const TOUR = 2 * Math.PI;
/** Une frappe qui retombe : 1 au debut, presque rien apres quatre fois `d` secondes. */
const chute = (t: number, d: number) => (t < 0 ? 0 : Math.exp(-t / d));
const sinus = (t: number, f: number) => Math.sin(TOUR * f * t);

/** Garde ce qui est sous `f`. Deux passages : la pente est franche. */
function grave(hz: number, f: number) {
  const k = 1 - Math.exp((-TOUR * f) / hz);
  let [a, b] = [0, 0];
  return (x: number) => (b += k * ((a += k * (x - a)) - b));
}

/** Garde ce qui est au-dessus de `f`. */
function aigu(hz: number, f: number) {
  const bas = grave(hz, f);
  return (x: number) => x - bas(x);
}

/** Une caisse qui sonne a `f` : plus `q` est grand, plus la note est nette. */
function caisse(hz: number, f: number, q: number) {
  const w = (TOUR * f) / hz;
  const r = Math.exp(-w / (2 * q));
  const [a, b] = [2 * r * Math.cos(w), -r * r];
  let [y1, y2] = [0, 0];
  return (x: number) => {
    const y = x * (1 - r) + a * y1 + b * y2;
    [y1, y2] = [y, y1];
    return y;
  };
}

/** `secondes` de son, point par point, puis mis a la bonne force, sans claquer aux deux bouts. */
function graver(hz: number, secondes: number, pic: number, onde: Onde, fin = 0.02, debut = 0.0015): Float32Array<ArrayBuffer> {
  const s = new Float32Array(Math.ceil(hz * secondes));
  let max = 1e-6;
  for (let i = 0; i < s.length; i++) max = Math.max(max, Math.abs((s[i] = onde(i / hz))));
  const [entree, sortie] = [hz * debut, hz * fin];
  for (let i = 0; i < s.length; i++) s[i] *= (pic / max) * Math.min(1, i / entree) * Math.min(1, (s.length - 1 - i) / sortie);
  return s;
}

/** Les murs renvoient le son : quatre echos de longueurs differentes, qui s'eteignent. */
function piece(hz: number, taille: number, reste: number) {
  const lignes = [1, 1.27, 1.51, 1.83].map((k) => ({ s: new Float32Array(Math.floor(hz * taille * k)), i: 0, doux: grave(hz, 2600) }));
  return (x: number) => {
    let somme = 0;
    for (const l of lignes) {
      const y = l.s[l.i];
      l.s[l.i] = x + l.doux(y) * reste;
      l.i = (l.i + 1) % l.s.length;
      somme += y;
    }
    return somme / 4;
  };
}

/** Des grains de bruit, a des moments au hasard : du papier qu'on froisse, une braise qu'on ecrase. */
function grains(hasard: Hasard, secondes: number, combien: number, duree: number): Onde {
  const g = Array.from({ length: combien }, () => ({ a: hasard() * secondes, f: 0.2 + 0.8 * hasard(), d: duree * (0.4 + hasard()) }));
  return (t) => g.reduce((x, { a, f, d }) => x + (t >= a && t < a + 5 * d ? f * chute(t - a, d) : 0), 0);
}

/** Une corde pincee : un peu de bruit qui tourne en rond, et s'adoucit a chaque tour. */
function corde(hz: number, f: number, tenue: number, hasard: Hasard): Onde {
  const s = Float32Array.from({ length: Math.round(hz / f) }, () => hasard() * 2 - 1);
  let i = 0;
  return () => {
    const x = s[i];
    s[i] = tenue * 0.5 * (x + s[(i + 1) % s.length]);
    i = (i + 1) % s.length;
    return x;
  };
}

/** Une touche de piano : des harmoniques qui s'eteignent, les aigues d'abord. `n` : la note, en demi-tons (69, c'est le la). */
function touche(n: number, force = 1): Onde {
  const f = 440 * 2 ** ((n - 69) / 12);
  const tenue = 1.5 * 2 ** ((60 - n) / 24);
  return (t) => {
    if (t < 0) return 0;
    let x = 0;
    // Les aigues se taisent les premieres : inutile de les calculer encore.
    for (let h = 1; h <= 7 && t < (6 * tenue) / h; h++) x += (sinus(t, f * h * (1 + 0.0004 * h * h)) * chute(t, tenue / h)) / h ** 1.4;
    return force * x * Math.min(1, t / 0.004);
  };
}

/** Une suite de notes de piano : [a quel moment, quelle note, avec quelle force]. */
const melodie = (notes: readonly (readonly [number, number, number?])[]): Onde => {
  const t0 = notes.map(([quand, n, force]) => [quand, touche(n, force)] as const);
  return (t) => t0.reduce((x, [quand, joue]) => x + (t < quand ? 0 : joue(t - quand)), 0);
};

/** Un saxophone : une anche riche, un souffle, et un vibrato qui arrive en retard. */
function sax(hz: number, hasard: Hasard, secondes: number, n: number, glisse = 0): Onde {
  const doux = grave(hz, 1500);
  const corps = caisse(hz, 620, 2.2);
  const souffle = aigu(hz, 1800);
  const f0 = 440 * 2 ** ((n - 69) / 12);
  let phase = 0;
  return (t) => {
    const vibre = 1 + 0.011 * sinus(t, 5.1) * Math.min(1, Math.max(0, t - 0.5) / 0.8);
    phase += (f0 * vibre * 2 ** ((glisse * Math.min(1, t / secondes) ** 3) / 12)) / hz;
    const p = phase % 1;
    const anche = (p < 0.42 ? p / 0.42 : (1 - p) / 0.58) * 2 - 1 + 0.35 * Math.sin(TOUR * 2 * p);
    const air = souffle(hasard() * 2 - 1) * 0.05;
    const tient = Math.min(1, t / 0.07) * Math.min(1, (secondes - t) / (secondes * 0.45));
    const x = Math.tanh(1.8 * anche);
    return (doux(x) + 2.5 * corps(x) + air) * Math.max(0, tient);
  };
}

/** Un pas : le talon, puis la pointe. */
const pas =
  (f: number, sol: number, d: number, eau = 0): Recette =>
  (hz, h) => {
    const bas = grave(hz, sol);
    const haut = aigu(hz, 1400);
    return graver(hz, 0.22, 0.8, (t) => {
      const choc = chute(t, d) + 0.45 * chute(t - 0.07, d * 0.8);
      const b = h() * 2 - 1;
      return (
        sinus(t, f - 90 * t) * chute(t, 0.035) +
        bas(b) * choc * 2.2 +
        eau * haut(b) * (chute(t - 0.02, 0.035) + 0.6 * chute(t - 0.09, 0.03))
      );
    });
  };

/** Du metal : des notes qui ne vont pas ensemble. */
const metal = (t: number, notes: readonly number[], d: number) =>
  notes.reduce((x, f, i) => x + (sinus(t, f) * chute(t, d / (1 + i * 0.35))) / (1 + i * 0.3), 0);

export const BRUITS = {
  pasBois: pas(96, 900, 0.018),
  pasDur: pas(150, 2400, 0.009),
  pasMouille: pas(84, 1200, 0.016, 0.9),

  papier: (hz, h) => {
    const f = aigu(hz, 2200);
    const g = grains(h, 0.3, 26, 0.012);
    return graver(hz, 0.42, 0.5, (t) => f(h() * 2 - 1) * (g(t) + 0.1 * chute(t, 0.12)));
  },
  /** Des poils sur du metal. */
  brosse: (hz, h) => {
    const [f, g] = [aigu(hz, 2600), grains(h, 0.2, 18, 0.01)];
    return graver(hz, 0.26, 0.32, (t) => f(h() * 2 - 1) * (0.5 + g(t)) * Math.sin(Math.PI * Math.min(1, t / 0.26)) ** 2);
  },
  /** Le moteur : il monte, on change de vitesse, il remonte. Se joue en boucle. */
  moteur: (hz, h) => {
    const [f, g] = [grave(hz, 420), grave(hz, 900)];
    let phase = 0;
    return graver(
      hz,
      6,
      0.5,
      (t) => {
        const rapport = Math.floor(t / 2);
        phase += (46 + 9 * rapport + 17 * ((t % 2) / 2) ** 0.7) / hz;
        const p = phase % 1;
        return f(2 * p - 1 + 0.6 * Math.sign(Math.sin(TOUR * 2 * p))) + 0.35 * g(h() * 2 - 1) * (p < 0.3 ? 1 : 0.2);
      },
      0.12,
      0.12,
    );
  },
  /** De la tole contre de la tole, et une vitre. */
  tole: (hz, h) => {
    const [f, g] = [grave(hz, 1400), grains(h, 0.6, 30, 0.012)];
    return graver(
      hz,
      1.1,
      0.95,
      (t) => {
        const b = h() * 2 - 1;
        return (
          2.4 * f(b) * chute(t, 0.05) + sinus(t, 62) * chute(t, 0.09) + 0.5 * metal(t, [173, 311, 478, 837, 1290], 0.16) + 0.3 * b * g(t)
        );
      },
      0.3,
    );
  },
  /** Deux trompes qui ne sont pas d'accord. */
  klaxon: (hz) => {
    const f = caisse(hz, 900, 1.4);
    const scie = (t: number, n: number) => 2 * ((t * n) % 1) - 1;
    return graver(hz, 0.75, 0.4, (t) => f(scie(t, 311) + scie(t, 392)) * Math.min(1, t * 40) * Math.min(1, (0.75 - t) * 12), 0.05);
  },
  /** Des pneus qui glissent sur la neige. */
  derape: (hz, h) => {
    const [f, g] = [caisse(hz, 1150, 3), aigu(hz, 1800)];
    return graver(
      hz,
      0.9,
      0.5,
      (t) => {
        const b = h() * 2 - 1;
        return (3 * f(b) + 0.5 * g(b)) * Math.sin(Math.PI * Math.min(1, t / 0.9)) ** 1.5;
      },
      0.1,
    );
  },
  dechire: (hz, h) => {
    const f = aigu(hz, 1500);
    const g = grains(h, 0.55, 90, 0.005);
    return graver(hz, 0.65, 0.6, (t) => f(h() * 2 - 1) * (0.3 + g(t)) * Math.min(1, t / 0.08) * Math.min(1, (0.65 - t) / 0.12));
  },
  punaise: (hz, h) => {
    const f = grave(hz, 1800);
    return graver(hz, 0.14, 0.8, (t) => f(h() * 2 - 1) * chute(t, 0.008) * 3 + sinus(t, 190) * chute(t, 0.022));
  },
  fil: (hz, h) => {
    const c = corde(hz, 196, 0.993, h);
    return graver(hz, 0.9, 0.6, (t) => c(t) * chute(t, 0.3), 0.1);
  },
  casse: (hz, h) => {
    const c = corde(hz, 98, 0.985, h);
    const f = aigu(hz, 2500);
    const [a, b] = [touche(40, 0.8), touche(41, 0.8)];
    return graver(hz, 1.5, 0.75, (t) => f(h() * 2 - 1) * chute(t, 0.012) + c(t) * chute(t, 0.12) + 0.7 * (a(t - 0.09) + b(t - 0.09)), 0.4);
  },
  accord: (hz) => {
    const m = melodie([
      [0, 45, 0.9],
      [0.03, 52, 0.7],
      [0.06, 60, 0.7],
      [0.09, 67, 0.6],
      [0.34, 71, 0.5],
    ]);
    return graver(hz, 2.4, 0.7, m, 0.8);
  },
  photo: (hz, h) => {
    const [f, g] = [caisse(hz, 2900, 3), grave(hz, 1400)];
    return graver(
      hz,
      0.85,
      0.75,
      (t) => {
        const b = h() * 2 - 1;
        const rideau = chute(t, 0.004) + 0.8 * chute(t - 0.075, 0.005);
        // L'ampoule claque, puis l'accu siffle.
        return (
          5 * f(b) * rideau + 1.6 * g(b) * chute(t - 0.02, 0.05) + 0.035 * Math.sin(TOUR * (2300 * t + 900 * t * t)) * Math.min(1, t * 8)
        );
      },
      0.25,
    );
  },
  porte: (hz, h) => {
    const [c1, c2, bois] = [caisse(hz, 620, 9), caisse(hz, 1180, 12), grave(hz, 500)];
    let phase = 0;
    return graver(hz, 0.95, 0.7, (t) => {
      // Le gond frotte par a-coups, de plus en plus vite, puis le battant se referme.
      phase += (38 + 70 * t + 14 * Math.sin(t * 21)) / hz;
      const coup = phase >= 1 ? 1 : 0;
      phase %= 1;
      const grince = (c1(coup) + c2(coup) * 0.7) * Math.min(1, t * 6) * (t < 0.6 ? 1 : 0) * 3;
      const b = h() * 2 - 1;
      return grince + metal(t, [2100, 3300], 0.012) * 0.35 + (bois(b) * 5 * chute(t - 0.66, 0.03) + sinus(t, 82) * chute(t - 0.66, 0.06));
    });
  },
  toc: (hz, h) => {
    const f = grave(hz, 1100);
    const coups = [0, 0.19, 0.38];
    return graver(hz, 0.62, 0.8, (t) => {
      const c = coups.reduce((x, a) => x + chute(t - a, 0.02), 0);
      return f(h() * 2 - 1) * c * 1.5 + sinus(t, 172) * coups.reduce((x, a) => x + chute(t - a, 0.035), 0);
    });
  },
  clic: (hz, h) => {
    const f = caisse(hz, 2200, 2);
    return graver(hz, 0.06, 0.5, (t) => f(h() * 2 - 1) * (chute(t, 0.003) + 0.5 * chute(t - 0.02, 0.003)), 0.01);
  },
  clavier: (hz, h) => {
    const f = caisse(hz, 2600, 2.5);
    return graver(hz, 0.08, 0.5, (t) => 4 * f(h() * 2 - 1) * chute(t, 0.005) + 0.6 * sinus(t, 210) * chute(t, 0.012), 0.01);
  },
  telephone: (hz) => {
    const timbre: Onde = (t) => (sinus(t, 1040) + 0.8 * sinus(t, 1310) + 0.4 * sinus(t, 2630)) * (0.55 + 0.45 * Math.sign(sinus(t, 19)));
    return graver(hz, 1.7, 0.5, (t) => timbre(t) * (t < 0.9 ? Math.min(1, t * 30) : chute(t - 0.9, 0.18)), 0.2);
  },
  briquet: (hz, h) => {
    const [f, g] = [aigu(hz, 3000), grave(hz, 700)];
    return graver(hz, 0.95, 0.6, (t) => {
      const b = h() * 2 - 1;
      return (
        f(b) * (chute(t, 0.02) + 1.2 * chute(t - 0.24, 0.03)) + 1.6 * g(b) * Math.min(1, Math.max(0, t - 0.26) * 12) * chute(t - 0.26, 0.28)
      );
    });
  },
  souffle: (hz, h) => {
    const f = grave(hz, 1500);
    return graver(hz, 1.4, 0.3, (t) => f(h() * 2 - 1) * Math.sin(Math.PI * Math.min(1, t / 1.4)) ** 2, 0.2);
  },
  ecrase: (hz, h) => {
    const f = aigu(hz, 1600);
    const g = grains(h, 0.35, 40, 0.006);
    return graver(hz, 0.5, 0.45, (t) => f(h() * 2 - 1) * g(t));
  },
  tampon: (hz, h) => {
    const f = grave(hz, 700);
    return graver(hz, 0.4, 0.95, (t) => sinus(t, 74 - 40 * t) * chute(t, 0.07) + 3 * f(h() * 2 - 1) * chute(t, 0.02));
  },
  tasse: (hz) => graver(hz, 0.5, 0.35, (t) => metal(t, [2140, 3460, 5230], 0.09) + 0.5 * metal(t - 0.11, [2240, 3600], 0.07), 0.1),
  voix: (hz) => {
    const [a, b] = [caisse(hz, 640, 4), caisse(hz, 1250, 6)];
    return graver(hz, 0.075, 0.45, (t) => {
      const p = (t * 165) % 1;
      const x = p < 0.3 ? 1 : -0.4;
      return (3 * a(x) + 2 * b(x)) * Math.sin(Math.PI * Math.min(1, t / 0.075));
    });
  },

  tonnerre: (hz, h) => {
    const [a, b, c] = [grave(hz, 70), grave(hz, 190), grave(hz, 1600)];
    const roule = Array.from({ length: 9 }, (_, i) => ({
      quand: 0.15 + i * 0.42 + 0.3 * h(),
      f: (0.5 + 0.5 * h()) * 0.82 ** i,
      d: 0.25 + 0.4 * h(),
    }));
    const salle = piece(hz, 0.11, 0.72);
    return graver(
      hz,
      5.4,
      0.95,
      (t) => {
        const x = h() * 2 - 1;
        const gronde = roule.reduce(
          (s, { quand, f, d }) => s + (t < quand ? 0 : f * Math.min(1, (t - quand) / 0.09) * chute(t - quand, d)),
          0,
        );
        const sec = a(x) * 9 * gronde + b(x) * 2.2 * gronde + c(x) * 0.3 * chute(t - 0.05, 0.06);
        return sec + 0.55 * salle(sec);
      },
      1.2,
    );
  },
  arme: (hz, h) => {
    const f = caisse(hz, 3200, 2);
    return graver(hz, 0.34, 0.65, (t) => {
      const b = h() * 2 - 1;
      const coup = (a: number) => (t < a ? 0 : metal(t - a, [1870, 3110, 4730], 0.018) + 3 * f(b) * chute(t - a, 0.006));
      return 0.7 * coup(0) + coup(0.14);
    });
  },
  tir: (hz, h) => {
    const [f, salle] = [grave(hz, 1100), piece(hz, 0.043, 0.78)];
    return graver(
      hz,
      1.9,
      1,
      (t) => {
        const b = h() * 2 - 1;
        const sec = b * chute(t, 0.016) + 1.8 * f(b) * chute(t, 0.07) + 0.9 * sinus(t, 58) * chute(t, 0.09);
        return sec + 0.5 * salle(sec);
      },
      0.6,
    );
  },
  cellule: (hz, h) => {
    const [f, rail, salle] = [grave(hz, 2000), caisse(hz, 340, 5), piece(hz, 0.071, 0.82)];
    const claquements = grains(h, 0.85, 34, 0.008);
    return graver(
      hz,
      3.6,
      0.95,
      (t) => {
        const b = h() * 2 - 1;
        const roule = t < 0.9 ? rail(b) * 5 * Math.min(1, t * 5) + 0.3 * f(b) * claquements(t) : 0;
        const porte = metal(t - 0.92, [121, 187, 296, 421, 655, 904, 1343], 0.5) * 0.5 + 1.5 * f(b) * chute(t - 0.92, 0.02);
        const serrure = 0.35 * metal(t - 1.75, [1500, 2300], 0.03);
        const sec = roule * 0.35 + (t < 0.92 ? 0 : porte) + (t < 1.75 ? 0 : serrure);
        return sec + 0.5 * salle(sec);
      },
      1,
    );
  },
  /** La sirene du fourgon, a la manivelle, deux rues plus loin. */
  sirene: (hz) => {
    const [f, salle] = [grave(hz, 900), piece(hz, 0.09, 0.7)];
    let phase = 0;
    return graver(
      hz,
      5,
      0.5,
      (t) => {
        phase += (330 + 260 * Math.sin((Math.PI * (t % 2.6)) / 2.6)) / hz;
        const x = f(2 * (phase % 1) - 1) * Math.min(1, t * 1.5);
        return x + 0.5 * salle(x);
      },
      1.8,
    );
  },
  coeur: (hz) =>
    graver(hz, 0.55, 0.9, (t) => sinus(t, 54) * chute(t, 0.06) + 0.7 * sinus(t, 47) * (t < 0.21 ? 0 : chute(t - 0.21, 0.07)), 0.1),
  eclat: (hz, h) => {
    const f = aigu(hz, 2500);
    const g = grains(h, 0.5, 40, 0.01);
    return graver(hz, 0.9, 0.6, (t) => f(h() * 2 - 1) * (chute(t, 0.02) + 0.5 * g(t)) + 0.25 * metal(t, [3300, 4700, 6100], 0.1), 0.2);
  },
  /** Le fond d'une confrontation : deux notes graves qui se frottent. Se joue en boucle. */
  tension: (hz) => {
    const f = grave(hz, 260);
    const scie = (t: number, n: number) => 2 * ((t * n) % 1) - 1;
    // Toutes ces notes font un nombre entier de tours en huit secondes : la boucle ne se voit pas.
    return graver(hz, 8, 0.5, (t) => f(scie(t, 55) + 0.8 * scie(t, 58.25) + 0.5 * scie(t, 82.5)) * (0.7 + 0.3 * sinus(t, 0.25)), 0.4, 0.4);
  },
  /** Le theme : quelques notes de piano, tard le soir. */
  theme: (hz) =>
    graver(
      hz,
      11,
      0.6,
      melodie([
        [0, 45, 0.8],
        [0.06, 57, 0.5],
        [0.7, 64, 0.6],
        [1.4, 72, 0.7],
        [2.1, 71, 0.6],
        [2.8, 68, 0.7],
        [3.5, 41, 0.8],
        [3.56, 60, 0.5],
        [4.2, 65, 0.6],
        [4.9, 69, 0.7],
        [5.6, 67, 0.5],
        [6.3, 40, 0.8],
        [6.36, 62, 0.5],
        [7, 68, 0.6],
        [7.7, 64, 0.7],
        [8.7, 45, 0.7],
        [8.78, 52, 0.5],
        [8.86, 60, 0.5],
        [8.94, 69, 0.5],
      ]),
      1.6,
    ),
  /** La derniere note d'un saxophone : elle tient, elle tremble, et elle tombe. */
  note: (hz, h) => {
    const [joue, salle] = [sax(hz, h, 3.4, 63, -3), piece(hz, 0.067, 0.8)];
    return graver(
      hz,
      4.4,
      0.7,
      (t) => {
        const x = t < 3.4 ? joue(t) : 0;
        return x + 0.4 * salle(x);
      },
      0.9,
    );
  },
} satisfies Record<string, Recette>;

export type Bruit = keyof typeof BRUITS;
