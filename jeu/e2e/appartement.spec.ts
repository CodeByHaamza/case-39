/** La troisieme affaire : la veuve qui l'ouvre, un appartement ou l'on passe d'une piece a l'autre, et le corps a corps. */
import { expect, test, type Page } from "@playwright/test";
import { ASSAUTS } from "../src/ecran/combat";
import { ACCUSEE_3, aller, auTableau, CLOSE_2, deux, entrer, ouvrir, poserApres, tourDe, trioDe, trois } from "./outils";

const lieu = (id: string) => trois.lieux.find((l: { id: string }) => l.id === id);
const porte = (dans: string, cle: string) => `Open ${lieu(dans).decor.objets[cle]}`;
const piece = (page: Page, id: string) => page.getByRole("dialog", { name: lieu(id).nom });

/** Relit le rapport, et tourne les pages de la confrontation jusqu'au couteau. */
async function auCouteau(page: Page) {
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  return jusquAuCouteau(page);
}

async function jusquAuCouteau(page: Page) {
  const combat = page.getByTestId("combat");
  await expect(async () => {
    await page.keyboard.press("Enter");
    await expect(combat).toBeVisible({ timeout: 100 });
  }).toPass();
  return combat;
}

/** Sans mouvements, le temps attend chaque geste. Celui-ci part du bon cote, puis frappe. */
async function gagner(page: Page) {
  const combat = page.getByTestId("combat");
  for (let n = 0; n < 3; n++) {
    await expect(combat).toHaveAttribute("data-assaut", String(n));
    await expect(combat).toHaveAttribute("data-etat", "arme");
    await combat.getByRole("button", { name: ASSAUTS[n].cote > 0 ? "Dodge left" : "Dodge right" }).click();
    await expect(combat).toHaveAttribute("data-etat", "ouvert");
    await combat.getByRole("button", { name: "Hit", exact: true }).click();
  }
  await expect(combat).toHaveAttribute("data-etat", "assomme");
}

test("une jeune femme frappe a la porte, et l'affaire s'ouvre", async ({ page }) => {
  await poserApres(page, 2, CLOSE_2);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await page.getByRole("button", { name: "Next case" }).click();

  const film = page.getByRole("dialog", { name: "The next file" });
  await expect(film).toContainText(trois.prologue.selon.rattrape);
  await film.getByRole("button", { name: "Next" }).click();
  await expect(film).toContainText(trois.prologue.suite[0]);
  await expect(film.getByRole("button", { name: "Pick up the phone" })).toHaveCount(0);
  await film.getByRole("button", { name: "Open the door" }).click();
  for (const phrase of trois.prologue.suite.slice(1)) {
    await expect(film).toContainText(phrase);
    await film.getByRole("button", { name: "Next" }).click();
  }
  const lettre = page.getByRole("dialog").filter({ hasText: trois.briefing.texte[0] });
  await expect(lettre).toContainText("CASE 41");
  await expect(page.getByText(deux.titre)).toHaveCount(0);
});

test("on passe d'une piece a l'autre par les portes, sauf celle du fond", async ({ page }) => {
  await poserApres(page, 3, tourDe(trois));
  await page.goto("/");
  await entrer(page);
  const salon = await aller(page, lieu("salon").nom);
  const fond = salon.getByRole("button", { name: porte("salon", "versAnders") });
  // Fermee a cle : il le dit, et il reste la.
  await fond.press("Enter");
  await expect(salon).toContainText(lieu("salon").decor.remarques.versAnders);

  await salon.getByRole("button", { name: porte("salon", "versCuisine") }).press("Enter");
  const cuisine = piece(page, "cuisine");
  await expect(cuisine).toBeVisible();
  await expect(salon).toHaveCount(0);
  await cuisine.getByRole("button", { name: porte("cuisine", "versSoupente") }).press("Enter");
  const soupente = piece(page, "soupente");
  await soupente.getByRole("button", { name: porte("soupente", "versCuisine") }).press("Enter");
  await expect(cuisine).toBeVisible();
  // Le panneau rouge, lui, ramene toujours au plan de l'appartement.
  await cuisine.getByRole("button", { name: "Exit" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator("[data-moment]")).toHaveAttribute("data-moment", "club");
});

test("la piece du fond s'ouvre avec sa cle, et la porte y mene", async ({ page }) => {
  await poserApres(page, 3, [...tourDe(trois), trioDe(trois, 1, 2, 3)]);
  await page.goto("/");
  await entrer(page);
  const salon = await aller(page, lieu("salon").nom);
  await salon.getByRole("button", { name: porte("salon", "versAnders") }).press("Enter");
  await expect(piece(page, "anders")).toBeVisible();
  await piece(page, "anders")
    .getByRole("button", { name: porte("anders", "versSalon") })
    .press("Enter");
  await expect(salon).toBeVisible();
});

test("aucune empreinte a relever ici : la mallette reste fermee", async ({ page }) => {
  await poserApres(page, 3, tourDe(trois));
  await page.goto("/");
  await ouvrir(page);
  await auTableau(page);
  await expect(page.getByRole("button", { name: /^The print kit/ })).toHaveCount(0);
});

test("le corps a corps : rien ne previent, on esquive, on frappe trois fois", async ({ page }) => {
  await poserApres(page, 3, ACCUSEE_3);
  const combat = await auCouteau(page);
  // Avant de commencer, l'ecran ne parle ni d'esquiver, ni de frapper.
  await expect(combat).toContainText(trois.verite.duel.geste);
  await expect(combat).not.toContainText(/dodge|hit|fight|punch|space/i);
  await expect(combat.getByRole("button")).toHaveText(["Next"]);
  await combat.getByRole("button", { name: "Next" }).click();
  await gagner(page);
  await expect(combat).toContainText(trois.verite.duel.apres.assomme);
  await expect(combat.getByLabel("Hits landed: 3 out of 3")).toBeVisible();
  await combat.getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("cinema")).toContainText(trois.verite.fins.assomme.plans[0].at(-1));
});

test("trois coups recus, et on peut rejouer pour faire mieux", async ({ page }) => {
  await poserApres(page, 3, ACCUSEE_3);
  const combat = await auCouteau(page);
  await combat.getByRole("button", { name: "Next" }).click();
  // Au clavier : frapper trop tot, trois fois.
  for (let n = 0; n < 3; n++) {
    await expect(combat).toHaveAttribute("data-assaut", String(n));
    await page.keyboard.press("ArrowUp");
  }
  await expect(combat).toHaveAttribute("data-etat", "blesse");
  await expect(combat).toContainText(trois.verite.duel.apres.blesse);
  await page.reload();
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await page.getByRole("button", { name: "Play the confrontation again" }).click();
  await jusquAuCouteau(page);
  await expect(combat).toHaveAttribute("data-etat", "attend");
  await expect(combat).not.toContainText(trois.verite.duel.apres.blesse);
  await combat.getByRole("button", { name: "Next" }).click();
  await gagner(page);
  await expect(combat).toContainText(trois.verite.duel.apres.assomme);
});
