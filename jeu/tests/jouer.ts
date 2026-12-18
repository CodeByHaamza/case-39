/** Des raccourcis pour jouer une partie dans les tests. */
import type { Affaire } from "../src/moteur/affaire";
import { jouer, nouvellePartie, type Action, type Fil, type Partie } from "../src/moteur/partie";
import { liensOuverts, lieuxOuverts } from "../src/moteur/regles";

export const fil = (de: string, vers: string, raison: Fil["raison"] = "lieu"): Fil => ({ de, vers, raison });

/** Joue une action et rend la partie. */
export function joue(a: Affaire, p: Partie, action: Action): Partie {
  return jouer(a, p, action).partie;
}

/** Fouille tous les lieux ouverts, interroge tous les suspects, et releve les empreintes des objets qu'on tient. */
export function toutJouer(a: Affaire, p: Partie): Partie {
  const ouverts = lieuxOuverts(a, new Set(p.valides));
  for (const lieu of a.lieux) if (ouverts.has(lieu.id)) p = joue(a, p, { type: "fouiller", lieu: lieu.id });
  for (const s of a.personnages) if (!s.victime) p = joue(a, p, { type: "interroger", qui: s.id });
  for (const e of a.empreintes ?? []) if (p.cartes.includes(e.sur)) p = joue(a, p, { type: "relever", objet: e.sur, qui: e.qui });
  return p;
}

/** Le fil juste d'un lien, avec une seconde piece que le joueur tient. */
export function filDuLien(a: Affaire, p: Partie, n: number): Fil {
  const l = a.liens.find((x) => x.n === n)!;
  const b = l.b.find((x) => p.cartes.includes(x));
  if (!b) throw new Error(`lien ${n} : aucune seconde piece en main`);
  return fil(l.a, b, l.raison);
}

/** Valide ces trios dans l'ordre, en fouillant tout avant chacun. */
export function valider(a: Affaire, trios: number[][], p: Partie = nouvellePartie(a)): Partie {
  for (const t of trios) {
    p = toutJouer(a, p);
    const r = jouer(a, p, { type: "proposer", fils: t.map((n) => filDuLien(a, p, n)) });
    if (r.retour.type !== "verdict" || !r.retour.tient) throw new Error(`le trio ${t} ne tient pas`);
    p = r.partie;
  }
  return p;
}

function* combinaisons(liens: number[]): Generator<number[]> {
  for (let i = 0; i < liens.length; i++)
    for (let j = i + 1; j < liens.length; j++) for (let k = j + 1; k < liens.length; k++) yield [liens[i], liens[j], liens[k]];
}

/**
 * Toutes les parties possibles, en vrais coups : chaque ordre de trios, comme verifier.py.
 * `visite` voit chaque partie avant et apres la fouille complete. Rend le nombre d'etats.
 */
export function parcourir(a: Affaire, visite: (p: Partie) => void): number {
  const vus = new Set<string>();
  const pile = [nouvellePartie(a)];
  while (pile.length) {
    let p = pile.pop()!;
    visite(p);
    p = toutJouer(a, p);
    visite(p);
    const cle = [...p.valides].sort((x, y) => x - y).join(",");
    if (vus.has(cle)) continue;
    vus.add(cle);
    const ouverts = liensOuverts(a, new Set(p.valides));
    const choix = ouverts.length < 3 ? (ouverts.length ? [ouverts] : []) : [...combinaisons(ouverts)];
    for (const t of choix) pile.push(valider(a, [t], p));
  }
  return vus.size;
}
