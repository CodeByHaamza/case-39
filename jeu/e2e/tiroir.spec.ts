/** Le tiroir du bas : cinq chiffres que seul le serveur connait, et la seule chose en couleurs du jeu. */
import { expect, test, type Page } from "@playwright/test";
import { cabinet, ouvrir } from "./outils";

const BON = "90214";
const tiroir = (page: Page) => page.getByRole("dialog", { name: "The bottom drawer" });
const dedans = (page: Page) => page.getByRole("dialog", { name: "What was in the drawer" });
const coups = async (page: Page) => (await page.getByTestId("cube").getAttribute("data-coups"))!;

async function devant(page: Page) {
  await page.goto("/");
  await ouvrir(page);
  await cabinet(page).getByRole("button", { name: "Open the bottom drawer" }).click();
}

test("les mauvais chiffres ne font rien, les bons ouvrent, et le cube reste sur la table", async ({ page }) => {
  await devant(page);
  const roues = tiroir(page).getByRole("spinbutton");
  await expect(roues).toHaveCount(5);
  // Au doigt : une fleche au-dessus de chaque roue.
  await tiroir(page).getByRole("button", { name: "Number 1, up" }).click();
  await expect(roues.first()).toHaveAttribute("aria-valuenow", "1");
  await tiroir(page).getByRole("button", { name: "Number 1, down" }).click();
  await tiroir(page).getByRole("button", { name: "Number 1, down" }).click();
  await expect(roues.first()).toHaveAttribute("aria-valuenow", "9");
  await tiroir(page).getByRole("button", { name: "Pull" }).click();
  await expect(tiroir(page).getByRole("status")).toHaveText("It doesn't move.");
  await expect(page.getByTestId("petit-cube")).toHaveCount(0);

  // Au clavier : on tape, et on tire.
  await roues.first().focus();
  await page.keyboard.type(BON);
  await page.keyboard.press("Enter");
  await expect(dedans(page)).toBeVisible();
  await expect(dedans(page).getByRole("status")).toContainText("A cube.");

  // Un bouton, une pastille tiree : un quart de tour chacun. Le vide autour ne tourne que la vue.
  const avant = await coups(page);
  await dedans(page).getByRole("button", { name: "Top" }).click();
  await expect.poll(() => coups(page)).not.toBe(avant);
  const b = (await page.getByTestId("cube").boundingBox())!;
  const [x, y] = [b.x + b.width / 2, b.y + b.height / 2];
  const un = await coups(page);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 50, y + 4, { steps: 4 });
  await page.mouse.up();
  await expect.poll(() => coups(page)).not.toBe(un);
  const deux = await coups(page);
  await page.mouse.move(b.x + 8, b.y + 8);
  await page.mouse.down();
  await page.mouse.move(b.x + 60, b.y + 30, { steps: 4 });
  await page.mouse.up();
  expect(await coups(page)).toBe(deux);

  await page.keyboard.press("Escape");
  await expect(dedans(page)).toHaveCount(0);
  await expect(page.getByTestId("petit-cube")).toBeVisible();

  // Le lendemain : il est ouvert, et le cube est comme on l'a laisse.
  await devant(page);
  await expect(dedans(page)).toBeVisible();
  expect(await coups(page)).toBe(deux);
});

test("remis en ordre, l'inspecteur le dit", async ({ page }) => {
  // Un seul quart de tour du haut, a defaire.
  await page.addInitScript((code) => localStorage.setItem("case39-tiroir", JSON.stringify({ code, coups: "gh".slice(0, 1) })), BON);
  await devant(page);
  await expect(dedans(page)).toBeVisible();
  for (let i = 0; i < 4 && !(await dedans(page).getByText("All six sides.").count()); i++)
    await dedans(page).getByRole("button", { name: "Top" }).click();
  await expect(dedans(page).getByRole("status")).toContainText("All six sides.");
  await dedans(page).getByRole("button", { name: "Mix it up" }).click();
  await expect(dedans(page).getByRole("status")).toContainText("A cube.");
});

test("sans reseau, le tiroir le dit et reste la", async ({ page }) => {
  await devant(page);
  await page.route("**/api/tiroir", (r) => r.abort());
  await tiroir(page).getByRole("button", { name: "Pull" }).click();
  await expect(tiroir(page).getByRole("status")).toContainText("The line is dead.");
});

test("ni les chiffres ni le contenu ne sont dans le code du navigateur", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (r) => {
    if (r.url().includes("/_next/static/") && r.url().endsWith(".js")) scripts.push(r.text());
  });
  await devant(page);
  const code = (await Promise.all(scripts)).join("\n");
  expect(code).toContain("The bottom drawer");
  expect(code).not.toContain(BON);
  expect(code).not.toContain("trip with some friends");
});
