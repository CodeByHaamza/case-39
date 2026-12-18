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

/** Chaque langue se nomme elle-meme : celui qui la cherche ne lit peut-etre pas celle qui est a l'ecran. */
export const NOMS: Record<Langue, string> = {
  en: "English",
  fr: "Français",
  es: "Español",
  de: "Deutsch",
  it: "Italiano",
  pt: "Português",
};
