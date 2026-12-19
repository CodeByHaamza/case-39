/** Le generique, apres la derniere affaire, et ce qui se passe une fois la salle vide. */
import { expect, test, type Page } from "./base";
import { ACCUSEE_3, auTableau, CLOSE, deux, en, entrer, poser, poserApres, trois } from "./outils";

const generique = (page: Page) => page.getByTestId("generique");
const rouleau = (page: Page) => page.getByRole("region", { name: "The credits" });

/** La troisieme affaire est close : on est devant son rapport. */
async function auRapport(page: Page) {
  await poserApres(page, 3, [...ACCUSEE_3, { type: "degainer", cible: "assomme" }]);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
}

test("il nomme tout le monde, les trois affaires et leurs notes, et il finit sur le joueur", async ({ page }) => {
  await auRapport(page);
  await page.getByRole("button", { name: "Watch the credits" }).click();
  const r = rouleau(page);
  await expect(r).toContainText("Coffee, cold");
  // Les deux premieres affaires se relisent avec leurs sauvegardes : le titre, la note, et les gens.
  for (const a of [en, deux, trois]) {
    const affaire = r.locator("section").filter({ has: page.getByRole("heading", { name: a.titre }) });
    await expect(affaire).toContainText(/\d+ out of 12/);
    await expect(affaire.getByRole("listitem")).toHaveCount(a.personnages.length);
  }
  // Le film suit ce qu'on lit.
  await expect(generique(page)).toHaveAttribute("data-plan", "ville");
  await r.getByRole("heading", { name: deux.titre }).evaluate((e) => e.scrollIntoView({ block: "center" }));
  await expect(generique(page)).toHaveAttribute("data-plan", "affaire-2");
  await r.getByRole("heading", { name: "The End" }).evaluate((e) => e.scrollIntoView({ block: "center" }));
  await r.evaluate((e) => e.scrollTo(0, e.scrollHeight));
  await expect(generique(page)).toHaveAttribute("data-plan", "fin");
  await generique(page).getByRole("button", { name: "Next" }).click();
  // Le tiroir est reste ferme : rien d'autre, juste le rapport.
  await expect(page.getByRole("button", { name: "Watch the credits" })).toBeVisible();
});

test("les noms montent tout seuls, et s'arretent quand on y touche", async ({ page }) => {
  await auRapport(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Watch the credits" }).click();
  const ou = () => rouleau(page).evaluate((e) => e.scrollTop);
  await expect.poll(ou).toBeGreaterThan(40);
  await rouleau(page).hover();
  await page.mouse.wheel(0, 300);
  await expect.poll(ou).toBeGreaterThan(250);
  const la = await ou();
  await page.waitForTimeout(700);
  expect(Math.abs((await ou()) - la)).toBeLessThan(3);
});

test("qui a remis le cube en ordre reste un peu plus longtemps", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("case39-tiroir", JSON.stringify({ code: "90214", coups: "" })));
  await auRapport(page);
  await page.getByRole("button", { name: "Watch the credits" }).click();
  await rouleau(page).evaluate((e) => e.scrollTo(0, e.scrollHeight));
  const suite = generique(page).getByRole("button", { name: "Next" });
  await suite.click();
  const film = page.getByTestId("cinema");
  for (const phrase of ["Three in the morning", "All six sides were in order", "Thanks for looking after it"]) {
    await expect(film).toContainText(phrase);
    await film.getByRole("button", { name: "Next" }).click();
  }
  await expect(page.getByRole("button", { name: "Watch the credits" })).toBeVisible();
});

test("les autres affaires n'ont pas de generique : elles appellent la suivante", async ({ page }) => {
  await poser(page, CLOSE);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await expect(page.getByRole("button", { name: "Next case" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Watch the credits" })).toHaveCount(0);
});
