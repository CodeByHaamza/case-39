/** Ce que les tests de bout en bout partagent : lire l'affaire, entrer dans le jeu, punaiser, tirer un fil, accuser. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type Locator, type Page } from "@playwright/test";

/** Le test connait la solution ; le navigateur, lui, ne doit jamais la voir. */
export const lireAffaire = (fichier: string) => JSON.parse(readFileSync(path.resolve(__dirname, "../../affaire", fichier), "utf8"));
export const en = lireAffaire("the-last-note.json");
export const fr = lireAffaire("fr/la-derniere-note.json");

type Paquet = { id: string; nom?: string; sujet?: string; texte?: string };
export function titre(affaire: typeof en, id: string): string {
  const toutes: Paquet[] = [...affaire.indices, ...affaire.temoignages, ...affaire.confrontations, ...affaire.documents];
  const c = toutes.find((x) => x.id === id)!;
  return (c.nom ?? c.sujet)!;
}
export const texte = (affaire: typeof en, id: string) => affaire.confrontations.find((c: Paquet) => c.id === id).texte as string;

/** La carte tient entiere dans le tableau, avec un peu de marge, et reste lisible : pas reduite dans un coin. */
export async function cadree(page: Page, n: Locator) {
  await expect(async () => {
    const [c, t] = [(await n.boundingBox())!, (await page.getByTestId("tableau").boundingBox())!];
    expect(c.x).toBeGreaterThanOrEqual(t.x + 8);
    expect(c.y).toBeGreaterThanOrEqual(t.y + 8);
    expect(c.x + c.width).toBeLessThanOrEqual(t.x + t.width - 8);
    expect(c.y + c.height).toBeLessThanOrEqual(t.y + t.height - 8);
    expect(c.width).toBeGreaterThan(70);
  }).toPass({ timeout: 5000 });
}

export const bureau = (page: Page) => page.getByRole("dialog", { name: /^(The desk|Le bureau)$/ });

/** Ouvre le jeu : le bureau, le dossier, et la lettre du capitaine si l'enquete commence. */
export async function entrer(page: Page) {
  await bureau(page)
    .getByRole("button", { name: /^(Open the case|Continue|Continuer)$/ })
    .click();
  await expect(bureau(page)).toHaveCount(0);
  const auTravail = page.getByRole("button", { name: "To work" });
  if (await auTravail.isVisible()) await auTravail.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

export const pile = (page: Page) => page.getByRole("region", { name: "Your cards" });
export const noeud = (page: Page, id: string) => page.locator(`.react-flow__node[data-id="${id}"]`);

export async function punaiser(page: Page, id: string) {
  await pile(page)
    .getByRole("button", { name: titre(en, id) })
    .click();
  await page.getByRole("button", { name: "Pin to the board" }).click();
  await expect(noeud(page, id)).toBeVisible();
}

export async function tirer(page: Page, de: string, vers: string, raison: "The time" | "The place") {
  await noeud(page, de).click();
  await page.getByRole("button", { name: "Pull a thread from here" }).click();
  await noeud(page, vers).click();
  await page.getByLabel(raison).check();
  await page.getByLabel("In one sentence, for you alone:").fill("Ma phrase, qui ne part jamais au serveur.");
  await page.getByRole("button", { name: "Pin the thread" }).click();
}

/** Choisit les quatre reponses, et accuse. */
export async function accuser(page: Page, nom: string, pieces: string[]) {
  const scene = page.getByRole("dialog", { name: "Name the killer" });
  await scene.getByRole("button", { name: new RegExp(`^${nom}`) }).click();
  for (const id of pieces) await scene.getByRole("button", { name: titre(en, id), exact: true }).click();
  await expect(scene.getByText("You only get to say it once.")).toBeVisible();
  await scene.getByRole("button", { name: `It was ${nom}` }).click();
}

/** Range d'un coup ce qu'on vient de trouver, si la scene s'ouvre. */
export async function ranger(page: Page) {
  const trouvaille = page.getByRole("dialog", { name: /^(What you found|Ce que tu as trouvé)$/ });
  await expect(trouvaille).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trouvaille).toHaveCount(0);
}

export async function fouiller(page: Page, lieu: string) {
  await page.getByRole("button", { name: `Search: ${lieu}` }).click();
  await ranger(page);
}

/** La langue se change dans les reglages : le bureau, puis les cigarettes. */
export async function changerLangue(page: Page, vers: "Français" | "English") {
  await page.keyboard.press("Escape");
  await bureau(page)
    .getByRole("button", { name: /^(Settings|Réglages)$/ })
    .click();
  const reglages = page.getByRole("dialog", { name: /^(Settings|Réglages)$/ });
  await reglages.getByRole("button", { name: vers }).click();
  await expect(reglages.getByRole("button", { name: vers === "English" ? "Français" : "English" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
}
