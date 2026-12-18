/** Face aux suspects. */
import { expect, test } from "@playwright/test";
import { en, entrer, fouiller, titre } from "./outils";

test("face a Clara : la perle change son visage, et donne de quoi la presser", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const clara = page.getByRole("dialog", { name: "Clara Bell" });
  const perle = clara.getByRole("button", { name: "You're missing a pearl." });
  const visage = clara.locator('[data-qui="clara"]');

  // Sans indice, elle parle des masques, et rien ne permet de la presser.
  await page.getByRole("button", { name: "Question: Clara Bell" }).click();
  await expect(clara.getByRole("button", { name: /You look like you slept about as much as I did/ })).toBeVisible();
  await expect(clara.getByRole("button", { name: "Did you love him?" })).toBeVisible();
  await expect(perle).toHaveCount(0);
  await expect(visage).toHaveAttribute("data-humeur", "a");
  await page.keyboard.press("Escape");
  await expect(clara).toHaveCount(0);

  // Une porte fermee le dit.
  await page.getByRole("button", { name: "Search: The control booth (locked)" }).hover();
  await expect(page.getByText("A small door next to the dressing room.")).toBeVisible();

  // Avec la perle, son visage change, et une question s'ajoute. Elle a du nouveau : la pastille le dit.
  await fouiller(page, "Arthur's dressing room");
  await expect(page.getByRole("status")).toContainText("New:");
  await page.getByRole("button", { name: "Question: Clara Bell (has something to say)" }).click();
  await expect(visage).toHaveAttribute("data-humeur", "d");
  await clara.getByRole("button", { name: titre(en, "T5") }).click();
  await expect(clara.getByRole("button", { name: /I didn't set foot in there last night/ })).toBeVisible();
  // On la presse une fois qu'on a tout entendu : sinon la question tombe de nulle part.
  await expect(perle).toHaveCount(0);
  await clara.getByRole("button", { name: titre(en, "T6") }).click();
  await perle.click();
  await expect(clara.getByRole("button", { name: /I looked everywhere for that one/ })).toBeVisible();
  await clara.getByRole("button", { name: "Leave" }).click();
  await expect(page.getByRole("button", { name: "Question: Clara Bell", exact: true })).toBeVisible();

  // Ce qu'on a entendu se garde d'une visite a l'autre.
  await page.reload();
  await entrer(page);
  await expect(page.getByRole("button", { name: "Question: Clara Bell", exact: true })).toBeVisible();
});

test.describe("avec les animations", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("la replique se tape lettre par lettre, et Entree la finit", async ({ page }) => {
    await page.goto("/");
    await entrer(page);
    await page.getByRole("button", { name: "Question: Victor Moretti" }).click();
    const victor = page.getByRole("dialog", { name: "Victor Moretti" });
    const question = victor.getByRole("button", { name: "Who has a master key?" });
    await expect(victor).toBeVisible();
    await expect(question).toHaveCount(0);
    await page.keyboard.press("Enter");
    await expect(question).toBeVisible({ timeout: 500 });

    // La question, puis la reponse, sans rien toucher.
    await question.click();
    await expect(victor.getByRole("button", { name: "Inspector : Who has a master key?" })).toBeVisible();
    await expect(victor.getByRole("button", { name: /It stays there/ })).toBeVisible();
  });

  test("un clic n'importe ou fait avancer, et Entree aussi apres une question", async ({ page }) => {
    await page.goto("/");
    await entrer(page);
    await page.getByRole("button", { name: "Question: Victor Moretti" }).click();
    const victor = page.getByRole("dialog", { name: "Victor Moretti" });
    const question = victor.getByRole("button", { name: "Who has a master key?" });
    await expect(victor).toBeVisible();
    // Loin de la boite : le coin vide, en haut.
    await page.mouse.click(700, 40);
    await expect(question).toBeVisible({ timeout: 500 });
    await question.click();
    await expect(victor.getByRole("button", { name: "Inspector : Who has a master key?" })).toBeFocused();
    // La question se finit, on passe a la reponse, et elle se finit : trois clics au meme endroit.
    for (let i = 0; i < 3; i++) await page.mouse.click(700, 40);
    await expect(question).toBeVisible({ timeout: 500 });
    await expect(victor.getByRole("button", { name: /It stays there/ })).toBeVisible();
  });
});
