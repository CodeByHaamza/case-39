/** Les six langues : le jeu s'ouvre dans celle du lecteur, on en change dans les reglages, et les mots longs tiennent partout. */
import { expect, test, type Page } from "@playwright/test";
import { NOMS, TEXTES } from "../src/ecran/textes";
import { HTML, LANGUES, type Langue } from "../src/moteur/langues";
import {
  auTableau,
  bureau,
  changerLangue,
  entrer,
  fil,
  FOUILLES,
  INTERROGATOIRES,
  JUSQU_A_LA_REGIE,
  lireAffaire,
  ouvrir,
  poser,
  sAsseoir,
  trio,
} from "./outils";

const AFFAIRES: Record<Langue, ReturnType<typeof lireAffaire>> = {
  en: lireAffaire("the-last-note.json"),
  fr: lireAffaire("fr/la-derniere-note.json"),
  es: lireAffaire("es/la-ultima-nota.json"),
  de: lireAffaire("de/die-letzte-note.json"),
  it: lireAffaire("it/l-ultima-nota.json"),
  pt: lireAffaire("pt/a-ultima-nota.json"),
};
const DEDANS = { ratio: 0.9 };
/** Chrome lit les espaces insecables comme des espaces dans le nom d'un bouton. */
const nu = (s: string) => s.replaceAll("\u00a0", " ");

const parler = (page: Page, l: Langue) => page.addInitScript((x) => localStorage.setItem("case39-langue", JSON.stringify(x)), l);

/** Rien ne sort de l'objet, et aucun bouton ne coupe ses mots. */
async function sansDeborder(page: Page, nom: string, ou: string) {
  const objet = page.getByRole("dialog", { name: nom, exact: true });
  await expect(objet, ou).toBeVisible();
  const coupes = await objet.evaluate((d) => [
    ...(d.scrollWidth > d.clientWidth ? [`la fenetre : ${d.scrollWidth} > ${d.clientWidth}`] : []),
    // Au duel, le nom de la cible est ecrit a cote d'elle : il depasse expres.
    ...[...d.querySelectorAll("button:not([data-temps=vise] button)")]
      .filter((b) => b.scrollWidth > b.clientWidth + 1)
      .map((b) => b.textContent),
  ]);
  expect(coupes, ou).toEqual([]);
}

for (const [locale, l] of [
  ["es-MX", "es"],
  ["de-AT", "de"],
  ["it-IT", "it"],
  ["pt-BR", "pt"],
  ["ja-JP", "en"],
] as const)
  test.describe(`un lecteur ${locale}`, () => {
    test.use({ locale });

    test("trouve le jeu dans sa langue, et garde celle qu'il choisit ensuite", async ({ page }) => {
      const t = TEXTES[l];
      await page.goto("/");
      await expect(page.locator("html")).toHaveAttribute("lang", HTML[l]);
      await ouvrir(page);
      await sAsseoir(page);
      await bureau(page).getByRole("button", { name: t.objets.telephone[0] }).click();
      await expect(page.getByRole("dialog", { name: t.lettre })).toContainText(AFFAIRES[l].briefing.texte[1]);
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");

      await changerLangue(page, NOMS.fr);
      await expect(page.locator("html")).toHaveAttribute("lang", "fr");
      await page.reload();
      await expect(bureau(page).getByRole("button", { name: TEXTES.fr.objets.dossier[0] })).toBeVisible();
    });
  });

test("la langue se choisit au clavier, et chaque nom se lit dans sa propre langue", async ({ page }) => {
  await page.goto("/");
  await bureau(page).getByRole("button", { name: TEXTES.en.objets.clope[0] }).click();
  const choix = (l: Langue) => page.getByRole("radio", { name: NOMS[l], exact: true });
  await expect(choix("en")).toBeChecked();
  await choix("en").focus();
  for (const l of ["fr", "es", "de"] as const) {
    await page.keyboard.press("ArrowRight");
    await expect(choix(l)).toBeChecked();
    await expect(choix(l)).toBeFocused();
    await expect(page.locator("html")).toHaveAttribute("lang", HTML[l]);
  }
  await expect(page.getByText(NOMS.pt, { exact: true })).toHaveAttribute("lang", "pt-BR");
});

for (const l of LANGUES) {
  const [t, a] = [TEXTES[l], AFFAIRES[l]];

  test(`en ${NOMS[l]}, tout tient sur un petit telephone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await parler(page, l);
    await poser(page, [...FOUILLES, ...INTERROGATOIRES], { fils: [1, 2, 4].map(fil) });
    await page.goto("/");
    await entrer(page);
    for (const b of [t.cabinet.nom, t.objets.carnet[0], t.objets.plan[0]])
      await expect(page.getByRole("button", { name: b, exact: true })).toBeInViewport(DEDANS);
    await expect(page.getByRole("button", { name: new RegExp(`^${t.cafe}`) })).toBeInViewport(DEDANS);
    for (const x of a.lieux) await expect(page.getByRole("button", { name: nu(t.fouiller(x.nom)) })).toBeInViewport(DEDANS);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);

    const fenetres: [string, string | RegExp][] = [
      [t.objets.carnet[0], t.objets.carnet[0]],
      [t.laNuit, t.objets.plan[0]],
      [t.cafe, new RegExp(`^${t.cafe}`)],
      // Son bouton peut finir par « (nouveau) ».
      ["Clara Bell", new RegExp(`^${nu(t.interroger("Clara Bell"))}`)],
    ];
    for (const [nom, bouton] of fenetres) {
      await page.getByRole("button", { name: bouton, exact: typeof bouton === "string" }).click();
      await sansDeborder(page, nom, nom);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
    }

    await auTableau(page);
    for (const b of [t.proposer, t.reculer, t.objets.carnet[0], t.objets.plan[0]])
      await expect(page.getByRole("button", { name: b, exact: true })).toBeInViewport(DEDANS);
    await expect(page.getByRole("button", { name: new RegExp(`^${t.cafe}`) })).toBeInViewport(DEDANS);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);

    await sAsseoir(page);
    for (const [nom, bouton] of [
      [t.objets.clope[0], t.objets.clope[0]],
      [t.lettre, t.objets.telephone[0]],
    ]) {
      await bureau(page).getByRole("button", { name: bouton, exact: true }).click();
      await sansDeborder(page, nom, nom);
      await page.keyboard.press("Escape");
    }
    await sansDeborder(page, t.bureau, t.bureau);
  });

  test(`en ${NOMS[l]}, la sortie et la loupe sont a l'ecran d'un telephone couche`, async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await parler(page, l);
    await page.goto("/");
    await entrer(page);
    const { nom } = a.lieux.find((x: { id: string }) => x.id === "bureau");
    await page.getByRole("button", { name: nom }).click();
    const scene = page.getByRole("dialog", { name: nom });
    for (const b of [t.sortie, t.promenade.loupe]) await expect(scene.getByRole("button", { name: b })).toBeInViewport(DEDANS);
  });
}

for (const l of LANGUES) {
  const [t, a] = [TEXTES[l], AFFAIRES[l]];

  test(`en ${NOMS[l]}, la fin se joue sur un telephone, du duel au rapport`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await parler(page, l);
    await poser(page, [...JUSQU_A_LA_REGIE, trio(5, 6, 9), { type: "accuser", qui: "miles", arme: "I3", ruse: "I10", mobile: "D11" }]);
    await page.goto("/");
    await entrer(page);
    await auTableau(page);
    await page.getByRole("button", { name: t.relireRapport }).click();
    const fin = page.getByRole("dialog", { name: t.laFin });
    const rapport = fin.getByRole("button", { name: t.leRapport });
    while (!(await rapport.isVisible())) {
      const vise = (await fin.locator('[data-temps="vise"]').count()) > 0;
      if (vise) for (const c of Object.values(t.duel.cibles)) await expect(fin.getByText(c)).toBeInViewport({ ratio: 0.99 });
      await page.keyboard.press(vise ? "3" : "Enter");
      await sansDeborder(page, t.laFin, "la fin");
    }
    await expect(fin).toContainText(a.verite.fins.jambe.epilogue[0]);
    await rapport.click();
    await expect(fin.getByRole("heading", { name: new RegExp(`^${a.titre}`) })).toBeVisible();
    await expect(fin).toContainText("12 / 12");
    await sansDeborder(page, t.laFin, "le rapport");
  });
}
