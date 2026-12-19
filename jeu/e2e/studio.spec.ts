/** Le carton du studio, avant le titre. Ici, on garde le `test` nu de Playwright : il n'a rien passe pour nous. */
import { expect, test, type Page } from "@playwright/test";
import { bureau } from "./outils";

const carton = (page: Page) => page.getByTestId("studio");

test("le jeu s'ouvre sur son carton, qui s'en va tout seul", async ({ page }) => {
  await page.goto("/");
  await expect(carton(page)).toContainText("A game by");
  await expect(carton(page).getByRole("heading", { name: "CodeByHaamza" })).toBeVisible();
  expect(
    await carton(page)
      .locator("img")
      .evaluate((i: HTMLImageElement) => i.decode().then(() => i.naturalWidth)),
  ).toBe(460);
  await expect(bureau(page)).toBeVisible();
  await expect(carton(page)).toHaveCount(0);

  // Une fois par visite : recharger la page ne le repasse pas.
  await page.reload();
  await expect(bureau(page)).toBeVisible();
  await expect(carton(page)).toHaveCount(0);
});

for (const [geste, faire] of [
  ["un clic", (page: Page) => carton(page).click()],
  ["la barre d'espace", (page: Page) => page.keyboard.press("Space")],
  ["Echap", (page: Page) => page.keyboard.press("Escape")],
] as const)
  test(`${geste} le passe, et le bureau est la`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(carton(page)).toBeVisible();
    await faire(page);
    await expect(carton(page)).toHaveCount(0);
    await expect(bureau(page).getByRole("button", { name: "Open the case" })).toBeVisible();
  });

test.describe("en francais", () => {
  test.use({ locale: "fr-FR" });
  test("il parle deja la langue du navigateur", async ({ page }) => {
    await page.goto("/");
    await expect(carton(page)).toContainText("Un jeu de");
  });
});
