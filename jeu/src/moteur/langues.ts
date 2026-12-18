/** Les langues du jeu. Chacune a son affaire (affaire/), ses mots (src/ecran/textes/) et ses images (documents/). */
export const LANGUES = ["en", "fr", "es", "de", "it", "pt"] as const;
export type Langue = (typeof LANGUES)[number];

export const estLangue = (x: unknown): x is Langue => (LANGUES as readonly unknown[]).includes(x);

/** Le code que comprennent les navigateurs et les lecteurs d'ecran. Notre portugais est celui du Bresil. */
export const HTML: Record<Langue, string> = { en: "en", fr: "fr", es: "es", de: "de", it: "it", pt: "pt-BR" };

/** De quoi citer un titre au milieu d'une phrase. */
export const GUILLEMETS: Record<Langue, readonly [string, string]> = {
  en: ["“", "”"],
  fr: ["«\u00a0", "\u00a0»"],
  es: ["«", "»"],
  de: ["»", "«"],
  it: ["«", "»"],
  pt: ["“", "”"],
};

/** La premiere langue du lecteur que le jeu parle, sinon l'anglais. « es-MX » vaut « es ». */
export const langueParmi = (siennes: readonly string[]): Langue =>
  siennes.map((l) => l.toLowerCase().split("-")[0]).find(estLangue) ?? "en";
