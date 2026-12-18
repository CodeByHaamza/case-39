/** La musique de fond : elle attend un geste, se tait pendant les films, et le joueur la regle. */
import { expect, test, type Page } from "@playwright/test";
import { bureau, entrer, ouvrir, sAsseoir } from "./outils";

const joue = (page: Page) => page.getByTestId("musique").evaluate((a: HTMLAudioElement) => !a.paused && a.currentTime > 0);

test("elle commence au premier geste, pas avant, et s'arrete a zero", async ({ page }) => {
  const demandes: string[] = [];
  page.on("request", (r) => r.url().includes("/son/") && demandes.push(r.url()));
  await page.goto("/");
  await expect(bureau(page)).toBeVisible();
  expect(await joue(page)).toBe(false);
  expect(demandes).toEqual([]);
  await entrer(page);
  await expect.poll(() => joue(page)).toBe(true);

  await page.getByRole("button", { name: "My office" }).click();
  await sAsseoir(page);
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  const curseur = page.getByRole("dialog", { name: "Settings" }).getByLabel("Music");
  await curseur.fill("0");
  await expect.poll(() => joue(page)).toBe(false);
  await curseur.fill("50");
  await expect.poll(() => joue(page)).toBe(true);
});

test("elle se tait pendant le film du debut, et revient apres", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("case39-ouverture"));
  await page.goto("/");
  await bureau(page).getByRole("button", { name: "Open the case" }).click();
  const film = page.getByRole("dialog").last();
  await expect(film).toBeVisible();
  await expect.poll(() => joue(page)).toBe(false);
  await page.waitForTimeout(800);
  expect(await joue(page)).toBe(false);
});

test("sans musique, son fichier n'est jamais demande", async ({ page }) => {
  const demandes: string[] = [];
  page.on("request", (r) => r.url().includes("/son/") && demandes.push(r.url()));
  await page.addInitScript(() => localStorage.setItem("case39-reglages", JSON.stringify({ musique: 0 })));
  await page.goto("/");
  await ouvrir(page);
  await page.waitForTimeout(500);
  expect(demandes).toEqual([]);
});
