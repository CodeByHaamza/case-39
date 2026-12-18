/** Chez l'inspecteur : on commence la, la porte de gauche mene au club, et le tableau est au mur. */
import { expect, test, type Page } from "@playwright/test";
import { auClub, bureau, cabinet, fouiller, FOUILLES, ouvrir, pile, poser } from "./outils";

const objet = (page: Page, nom: string | RegExp) => cabinet(page).getByRole("button", { name: nom });
const moment = (page: Page, ou: string) => expect(page.locator("[data-moment]")).toHaveAttribute("data-moment", ou);

/** Ou est l'inspecteur, en pixels du decor. */
const ou = (page: Page) =>
  page.getByTestId("decor").evaluate((d) => ["--x", "--y"].map((v) => Math.round(Number(getComputedStyle(d).getPropertyValue(v)))));

test("on commence dans son bureau, on sort par la porte, et on va au tableau a pied", async ({ page }) => {
  await page.goto("/");
  await ouvrir(page);
  await moment(page, "cabinet");
  // Le tableau ne s'ouvre plus d'un bouton ni d'une touche.
  await expect(page.getByRole("button", { name: /^The board/ })).toHaveCount(0);
  await page.keyboard.press("2");
  await moment(page, "cabinet");

  await objet(page, /^Step up to the board/).click();
  await moment(page, "tableau");
  await expect(page.getByTestId("tableau")).toBeVisible();
  // On recule : il est toujours devant le liege.
  await page.getByRole("button", { name: "Step back" }).click();
  await moment(page, "cabinet");
  expect((await ou(page))[0]).toBe(160);

  // La porte, ou le panneau : c'est la meme sortie.
  await objet(page, "Go out to the club").click();
  await moment(page, "club");
  await page.getByRole("button", { name: "My office" }).click();
  await moment(page, "cabinet");
  await objet(page, "Exit").click();
  await moment(page, "club");
});

test("Echap recule d'un cran : le tableau, le bureau, la table", async ({ page }) => {
  await poser(page, FOUILLES);
  await page.goto("/");
  await ouvrir(page);
  // Ce qu'on a en main se voit sur le liege.
  const liege = objet(page, /^Step up to the board \(\d+ to pin\)$/);
  const n = Number((await liege.getAttribute("aria-label"))!.match(/\d+/)![0]);
  await liege.click();
  await moment(page, "tableau");
  await expect(pile(page).getByRole("listitem")).toHaveCount(n);
  await page.keyboard.press("Escape");
  await moment(page, "cabinet");
  await auClub(page);
  await page.keyboard.press("Escape");
  await moment(page, "cabinet");
  await page.keyboard.press("Escape");
  await expect(bureau(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bureau(page)).toHaveCount(0);
  await moment(page, "cabinet");
});

test("les objets du bureau : la table s'ouvre, le cafe attend, et le reste fait parler l'inspecteur", async ({ page }) => {
  await page.goto("/");
  await ouvrir(page);
  const dit = cabinet(page).getByRole("status");
  await objet(page, "Look at the filing cabinet").click();
  await expect(dit).toContainText("The thirty-ninth is on the wall");
  // Rien de fouille : il n'a pas encore merite son cafe.
  await objet(page, "Have some coffee").click();
  await expect(dit).toContainText("even started yet");
  await objet(page, "Sit at the desk").click();
  await expect(bureau(page)).toBeVisible();
  await bureau(page).getByRole("button", { name: "Open the case" }).click();
  await expect(bureau(page)).toHaveCount(0);

  await auClub(page);
  await fouiller(page, "The back alley");
  await page.getByRole("button", { name: "My office" }).click();
  await objet(page, "Have some coffee").click();
  await expect(page.getByRole("dialog", { name: "Coffee" })).toBeVisible();
});

test.describe("avec les mouvements", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("il marche jusqu'a la porte, et l'ecran passe au noir avant la carte", async ({ page }) => {
    await page.goto("/");
    await ouvrir(page);
    const [x] = await ou(page);
    await objet(page, "Exit").click();
    await page.waitForTimeout(300);
    await moment(page, "cabinet");
    expect((await ou(page))[0]).toBeLessThan(x);
    // Meme de l'autre bout de la piece, on n'attend pas : l'image coupe en chemin.
    await expect(page.locator("[data-moment]")).toHaveAttribute("data-moment", "club", { timeout: 2500 });
  });

  test("changer d'avis en route : il ne sort plus", async ({ page }) => {
    await page.goto("/");
    await ouvrir(page);
    await objet(page, "Exit").click();
    await page.waitForTimeout(250);
    await objet(page, "Look at the wastebasket").click();
    await page.waitForTimeout(1800);
    await moment(page, "cabinet");
  });
});

test.describe("sur un telephone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("la sortie reste sous le doigt ou qu'il soit, et tout tient dans l'ecran", async ({ page }) => {
    await page.goto("/");
    await ouvrir(page);
    const sortie = objet(page, "Exit");
    await expect(sortie).toBeInViewport({ ratio: 1 });
    const b = (await sortie.boundingBox())!;
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await sortie.tap();
    await moment(page, "club");
    await page.getByRole("button", { name: "Search: The back alley" }).tap();
    const ruelle = page.getByRole("dialog", { name: "The back alley" });
    await ruelle.getByRole("button", { name: "Exit" }).tap();
    await expect(ruelle).toHaveCount(0);
  });
});
