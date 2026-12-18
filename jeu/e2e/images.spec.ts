/**
 * Les ecrans principaux, compares au pixel a leurs images de reference (e2e/images/).
 * Les lettres ne se dessinent pas pareil d'un systeme a l'autre : ce test ne tourne que dans le
 * conteneur de Playwright, par `make images`. Apres un changement voulu : `make images-refaire`.
 */
import { expect, test, type Page } from "@playwright/test";
import { bureau, en, entrer, fil, FOUILLES, INTERROGATOIRES, JUSQU_A_LA_REGIE, poser, presqueFini, titre, trio } from "./outils";

test.skip(!process.env.IMAGES, "dans le conteneur seulement : make images");
// Plus petit que d'habitude : ces images vont dans git.
test.use({ viewport: { width: 1200, height: 790 } });

/** Les polices et les images sont la, et plus rien ne bouge. */
async function comparer(page: Page, nom: string) {
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() => page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)), {
      message: "des images manquent",
    })
    .toBe(true);
  await expect(page).toHaveScreenshot(`${nom}.png`);
}

const tableau = { T2: { x: 40, y: 60 }, D3: { x: 420, y: 60 }, T3: { x: 40, y: 360 }, I1: { x: 800, y: 380 }, D1: { x: 800, y: 40 } };

test("le bureau", async ({ page }) => {
  await page.goto("/");
  await expect(bureau(page)).toBeVisible();
  await comparer(page, "bureau");
});

test("l'enquete : des cartes, des fils prets et des fils valides", async ({ page }) => {
  await poser(page, [...FOUILLES, ...INTERROGATOIRES, trio(1, 2, 3)], { fils: [fil(4)], tableau });
  await page.goto("/");
  await entrer(page);
  await expect(page.locator(".react-flow__edge").first()).toBeAttached();
  await comparer(page, "enquete");
});

test("une trouvaille : un objet, puis une confrontation", async ({ page }) => {
  await poser(page, [...FOUILLES.slice(1), ...INTERROGATOIRES], { fils: [] });
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Search: The main room" }).click();
  // Sans animation, la phrase est deja finie : un clic ou Entree passerait a la piece d'apres.
  await expect(page.getByText("1 / 7")).toBeVisible();
  await comparer(page, "trouvaille");
});

/** Entre dans la ruelle, ou il reste la porte a voir. */
async function ruelle(page: Page) {
  await poser(page, [{ type: "ramasser", lieu: "ruelle", rang: 1 }]);
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Search: The back alley" }).click();
  // Au clavier : sur un telephone, l'enseigne est hors de l'ecran tant qu'on n'y est pas.
  await page.getByRole("button", { name: "Look at the neon sign" }).press("Enter");
  await expect(page.getByText("It makes everybody look guilty.")).toBeVisible();
  // L'inspecteur est dans un canvas : son image n'est pas dans la page.
  await page.waitForLoadState("networkidle");
}

test("la ruelle, devant l'enseigne", async ({ page }) => {
  await ruelle(page);
  await comparer(page, "ruelle");
});

test("face a un suspect, sa declaration notee", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Question: Victor Moretti" }).click();
  const scene = page.getByRole("dialog", { name: "Victor Moretti" });
  await scene.getByRole("button", { name: titre(en, "T3") }).click();
  await expect(scene.getByRole("article")).toBeVisible();
  await comparer(page, "dialogue");
});

test("une carte lue", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: titre(en, "D2") }).click();
  await comparer(page, "lecture");
});

test("l'accusation", async ({ page }) => {
  await presqueFini(page);
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Name the killer" }).click();
  await comparer(page, "accusation");
});

test("le rapport", async ({ page }) => {
  await poser(page, [...JUSQU_A_LA_REGIE, { type: "accuser", qui: "miles", arme: "I3", ruse: "I10", mobile: "D11" }]);
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await comparer(page, "rapport");
});

test.describe("sur un telephone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("la ruelle", async ({ page }) => {
    await ruelle(page);
    await comparer(page, "telephone-ruelle");
  });

  test("l'enquete, puis le tableau", async ({ page }) => {
    await poser(page, [...FOUILLES, ...INTERROGATOIRES, trio(1, 2, 3)], { fils: [fil(4)], tableau });
    await page.goto("/");
    await entrer(page);
    await comparer(page, "telephone-enquete");
    await page.getByRole("button", { name: /^Board/ }).tap();
    await expect(page.locator(".react-flow__edge").first()).toBeAttached();
    await comparer(page, "telephone-tableau");
  });
});
