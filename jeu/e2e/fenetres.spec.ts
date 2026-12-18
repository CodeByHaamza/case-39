/** Les fenetres : des objets poses sur la table. On sait toujours comment les quitter, et rien ne deborde. */
import { expect, test, type Page } from "@playwright/test";
import { auTableau, bureau, en, entrer, FOUILLES, INTERROGATOIRES, pile, poser, sAsseoir, titre } from "./outils";

const AVANCE = [...FOUILLES, ...INTERROGATOIRES];
const TAILLES = [
  ["un ordinateur", 1400, 900],
  ["un petit portable", 1200, 700],
  ["un telephone", 390, 844],
  ["un petit telephone", 360, 640],
  ["un telephone couche", 667, 375],
] as const;
/** Pas tout a fait 1 : les ciseaux (clip-path) rognent un bout de chaque bouton decoupe. */
const DEDANS = { ratio: 0.9 };

const fenetre = (page: Page, name: string) => page.getByRole("dialog", { name, exact: true });

async function ouvrirFil(page: Page) {
  await auTableau(page);
  await pile(page)
    .getByRole("button", { name: titre(en, "D2") })
    .click();
  await page.getByRole("button", { name: "Compare with…" }).click();
  await page
    .getByRole("dialog", { name: titre(en, "D2") })
    .getByRole("button", { name: titre(en, "D1"), exact: true })
    .click();
  await page.getByRole("button", { name: "Pull a thread between them" }).click();
}

const OBJETS: [nom: string, sortie: string, ouvrir: (page: Page) => Promise<void>][] = [
  ["The notebook", "Close", (page) => page.getByRole("button", { name: "The notebook" }).click()],
  ["The night, minute by minute", "Close", (page) => page.getByRole("button", { name: "The night" }).click()],
  ["Coffee", "Close", (page) => page.getByRole("button", { name: /^Coffee/ }).click()],
  ["What doesn't fit?", "Cancel", ouvrirFil],
  [
    "The Captain's letter",
    "To work",
    async (page) => {
      await sAsseoir(page);
      await bureau(page).getByRole("button", { name: "The Captain" }).click();
    },
  ],
];

for (const [nom, sortie, ouvrir] of OBJETS)
  test(`${nom} : on voit comment le quitter, et rien ne deborde, sur tous les ecrans`, async ({ page }) => {
    await poser(page, AVANCE);
    await page.goto("/");
    await entrer(page);
    await ouvrir(page);
    const objet = fenetre(page, nom);
    for (const [ecran, width, height] of TAILLES) {
      await page.setViewportSize({ width, height });
      await expect(objet.getByRole("button", { name: sortie, exact: true }), ecran).toBeInViewport(DEDANS);
      expect(await objet.evaluate((d) => d.scrollWidth - d.clientWidth), ecran).toBeLessThanOrEqual(0);
    }
    // Un clic sur la table, a cote de l'objet, le range.
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.mouse.click(12, 450);
    await expect(objet).toHaveCount(0);
  });

test("reprendre a zero se demande dans le jeu, et on peut dire non", async ({ page }) => {
  let natif = false;
  page.on("dialog", (d) => {
    natif = true;
    void d.dismiss();
  });
  await poser(page, [{ type: "ramasser", lieu: "ruelle", rang: 0 }]);
  await page.goto("/");
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  const reglages = fenetre(page, "Settings");
  const feu = fenetre(page, "Start the case over");
  const demander = () => reglages.getByRole("button", { name: "Start the case over" }).click();
  const garde = () => page.evaluate(() => localStorage.getItem("case39-sauvegarde"));
  const avant = await garde();

  await demander();
  await expect(feu).toContainText("notebook");
  // Le clavier arrive sur la reponse qui ne casse rien.
  await expect(feu.getByRole("button", { name: "No, keep it all" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(feu).toHaveCount(0);
  await expect(reglages).toBeVisible();
  expect(await garde()).toBe(avant);

  await demander();
  await feu.getByRole("button", { name: "Yes, start over" }).click();
  await expect(fenetre(page, "The Captain's letter")).toBeVisible();
  expect(await garde()).not.toBe(avant);
  expect(natif).toBe(false);
});
