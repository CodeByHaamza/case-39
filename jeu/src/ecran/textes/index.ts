/** Les mots de l'ecran, un fichier par langue. */
import type { Langue } from "../../moteur/langues";
import { insecables, partout } from "../../moteur/typo";
import { de } from "./de";
import { en, type Textes } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { pt } from "./pt";

export type { Textes };

export const TEXTES: Record<Langue, Textes> = { en, fr: partout(fr, insecables), es, de, it, pt };

type Feuille = Record<string, unknown>;
const estFeuille = (x: unknown): x is Feuille => typeof x === "object" && x !== null && !Array.isArray(x);

/** Pose `sur` par-dessus, mot par mot. Une liste se remplace en entier ; un mot inconnu ou d'un autre genre ne compte pas. */
function poser(sous: Feuille, sur: Feuille): Feuille {
  const suite = { ...sous };
  for (const [cle, x] of Object.entries(sur)) {
    const avant = sous[cle];
    if (estFeuille(avant) && estFeuille(x)) suite[cle] = poser(avant, x);
    else if (typeof avant === typeof x && Array.isArray(avant) === Array.isArray(x)) suite[cle] = x;
  }
  return suite;
}

/** Les mots de l'ecran, avec ceux que l'affaire change : on ne va pas toujours dans un club. */
export const avecMots = (t: Textes, mots?: Feuille): Textes => (mots ? (poser(t as unknown as Feuille, mots) as unknown as Textes) : t);

/** Chaque langue se nomme elle-meme : celui qui la cherche ne lit peut-etre pas celle qui est a l'ecran. */
export const NOMS: Record<Langue, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
  de: "Deutsch",
  it: "Italiano",
  pt: "Português",
};
