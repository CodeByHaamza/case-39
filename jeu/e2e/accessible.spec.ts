/** Les ecrans principaux, relus par axe : noms des boutons, titres, contrastes, pieges au clavier. */
import { createRequire } from "node:module";
import type { AxeResults, RunOptions } from "axe-core";
import { expect, test, type Page } from "./base";
import { ACCUSEE_2, auClub, auTableau, bureau, entrer, lire, ouvrir, poserApres, presqueFini, punaiser, sAsseoir } from "./outils";

const AXE = createRequire(__filename).resolve("axe-core/axe.min.js");
/** Les regles de WCAG 2.2 AA, et les bonnes pratiques d'axe. */
const REGLES: RunOptions = {
  runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
  resultTypes: ["violations"],
};

async function relire(page: Page) {
  // La page du jeu refuse les scripts d'ailleurs : celui-la passe par l'outil de test, pas par elle.
  if (!(await page.evaluate(() => "axe" in window))) await page.evaluate(await (await import("node:fs/promises")).readFile(AXE, "utf8"));
  const r = await page.evaluate((o) => (window as unknown as { axe: { run: (o: RunOptions) => Promise<AxeResults> } }).axe.run(o), REGLES);
  expect(r.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
}

test("au debut : le bureau, la lettre, les reglages, la carte", async ({ page }) => {
  await page.goto("/");
  await expect(bureau(page)).toBeVisible();
  await relire(page);
  await ouvrir(page);
  await relire(page);
  await auClub(page);
  await relire(page);
  await sAsseoir(page);
  for (const nom of ["The Captain", "Settings", "The notebook", "The night"]) {
    await bureau(page).getByRole("button", { name: nom }).click();
    await expect(page.getByRole("dialog")).toHaveCount(2);
    await relire(page);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(1);
  }
});

test("pendant l'enquete : le tableau, une carte, un suspect", async ({ page }) => {
  await presqueFini(page);
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Question: Sam" }).click();
  await expect(page.getByRole("dialog", { name: "Sam" })).toBeVisible();
  await relire(page);
  await page.keyboard.press("Escape");
  await auTableau(page);
  await punaiser(page, "D1");
  await relire(page);
  await lire(page, "D1");
  await relire(page);
});

test("a la fin : le rapport", async ({ page }) => {
  await poserApres(page, 2, [...ACCUSEE_2, { type: "degainer", cible: "perdu" }]);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await expect(page.getByRole("dialog", { name: "The end" })).toBeVisible();
  await relire(page);
});
