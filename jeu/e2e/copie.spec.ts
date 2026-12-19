/** Une copie de sa partie, dans un fichier : on l'emporte, et on la reprend dans un navigateur vide. */
import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "./base";
import { auTableau, bureau, entrer, fouiller, noeud, presqueFini, punaiser, sAsseoir } from "./outils";

async function reglages(page: Page) {
  await sAsseoir(page);
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  return page.getByRole("dialog", { name: "Settings" });
}

test("on garde une copie, on perd tout, et on la reprend", async ({ page }) => {
  const recus: string[] = [];
  page.on("request", (r) => recus.push(r.postData() ?? ""));
  await page.goto("/");
  await entrer(page);
  await fouiller(page, "The main room", ["table 6"]);
  await punaiser(page, "D1");
  const telecharge = page.waitForEvent("download");
  await (await reglages(page)).getByRole("button", { name: "Keep a copy" }).click();
  const fichier = await telecharge;
  expect(fichier.suggestedFilename()).toMatch(/^case-39-\d{4}-\d\d-\d\d\.json$/);
  const chemin = await fichier.path();
  const copie = await readFile(chemin, "utf8");
  expect(copie).toContain("case39-sauvegarde");

  // Le navigateur a tout oublie.
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const r = await reglagesAuDebut(page);
  await r.getByTestId("copie").setInputFiles(chemin);
  await expect(bureau(page).getByRole("button", { name: "Continue" })).toBeVisible({ timeout: 10_000 });
  await entrer(page);
  await auTableau(page);
  await expect(noeud(page, "D1")).toBeVisible();
  // Le fichier n'est jamais parti au serveur.
  for (const corps of recus) expect(corps).not.toContain("boites");
});

/** Les reglages s'ouvrent aussi depuis le titre, avant d'avoir rien commence. */
async function reglagesAuDebut(page: Page) {
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  return page.getByRole("dialog", { name: "Settings" });
}

test("un autre fichier ne casse rien, et le jeu le dit", async ({ page }) => {
  await presqueFini(page);
  await page.goto("/");
  await entrer(page);
  const r = await reglages(page);
  const avant = await page.evaluate(() => JSON.stringify(localStorage));
  await r.getByTestId("copie").setInputFiles({ name: "courses.json", mimeType: "application/json", buffer: Buffer.from('{"pain":2}') });
  await expect(r).toContainText("That isn't a copy of this game.");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(avant);
});
