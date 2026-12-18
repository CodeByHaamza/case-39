/**
 * Les regles de l'affaire, les memes que atelier/verifier.py.
 * Le test de parite (tests/regles.test.ts) les compare au Python, etat par etat.
 */
import type { Affaire, Confrontation, Lien } from "./affaire";

type Valides = ReadonlySet<number>;

function confrontation(a: Affaire, id: string): Confrontation {
  const x = a.confrontations.find((c) => c.id === id);
  if (!x) throw new Error(`confrontation inconnue : ${id}`);
  return x;
}

/** Les lieux qu'on peut fouiller : ceux qui ne sont pas fermes, et ceux qu'un lien valide a ouverts. */
export function lieuxOuverts(a: Affaire, valides: Valides): Set<string> {
  const lieux = new Set(a.lieux.map((l) => l.id));
  const ouverts = new Set(a.lieux.filter((l) => !l.ferme).map((l) => l.id));
  for (const l of a.liens) {
    if (!valides.has(l.n)) continue;
    for (const d of confrontation(a, l.donne).donne) if (lieux.has(d)) ouverts.add(d);
  }
  return ouverts;
}

/** Tout ce que l'enqueteur peut avoir, une fois ces liens valides (pieces_visibles). */
export function piecesVisibles(a: Affaire, valides: Valides): Set<string> {
  const lieux = new Set(a.lieux.map((l) => l.id));
  const v = new Set<string>([...a.documents.filter((d) => d.ou === "depart").map((d) => d.id), ...a.temoignages.map((t) => t.id)]);
  for (const l of a.liens) {
    if (!valides.has(l.n)) continue;
    v.add(l.donne);
    for (const d of confrontation(a, l.donne).donne) if (!lieux.has(d)) v.add(d);
  }
  const ouverts = lieuxOuverts(a, valides);
  for (const lieu of a.lieux) if (ouverts.has(lieu.id)) for (const c of lieu.contient) v.add(c);
  for (const e of a.empreintes ?? []) if (v.has(e.sur)) v.add(e.id);
  return v;
}

/** Les liens qu'on peut trouver maintenant : leur premiere piece et une des secondes sont visibles. */
export function liensOuverts(a: Affaire, valides: Valides): number[] {
  const v = piecesVisibles(a, valides);
  return a.liens
    .filter((l) => !valides.has(l.n) && v.has(l.a) && l.b.some((b) => v.has(b)))
    .map((l) => l.n)
    .sort((x, y) => x - y);
}

/** Cette paire est dans la liste, dans un sens ou dans l'autre. */
export const dansPaires = (paires: readonly [string, string][] | undefined, de: string, vers: string): boolean =>
  paires?.some(([x, y]) => (x === de && y === vers) || (x === vers && y === de)) ?? false;

/** Deux cartes forment ce lien, dans un sens ou dans l'autre. */
export function correspond(l: Lien, de: string, vers: string): boolean {
  return (l.a === de && l.b.includes(vers)) || (l.a === vers && l.b.includes(de)) || dansPaires(l.aussi, de, vers);
}

function* trios(liens: number[]): Generator<number[]> {
  for (let i = 0; i < liens.length; i++)
    for (let j = i + 1; j < liens.length; j++) for (let k = j + 1; k < liens.length; k++) yield [liens[i], liens[j], liens[k]];
}

/**
 * Tous les ordres de trios possibles, comme verifier.py : `etats` liste les etats
 * non termines, `courts` ceux ou il reste moins de trois liens, `bloques` ceux ou il n'en reste aucun.
 */
export function explorer(a: Affaire): { etats: number[][]; courts: number; bloques: number } {
  const total = a.liens.length;
  const vus = new Set<string>();
  const etats: number[][] = [];
  let courts = 0;
  let bloques = 0;
  const pile: number[][] = [[]];
  while (pile.length) {
    const val = pile.pop()!.sort((x, y) => x - y);
    const cle = val.join(",");
    if (vus.has(cle) || val.length === total) continue;
    vus.add(cle);
    etats.push(val);
    const libres = liensOuverts(a, new Set(val));
    if (!libres.length) bloques++;
    else if (libres.length < 3) {
      courts++;
      pile.push([...val, ...libres]);
    } else for (const t of trios(libres)) pile.push([...val, ...t]);
  }
  return { etats, courts, bloques };
}
