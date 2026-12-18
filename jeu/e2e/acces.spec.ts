/** Sans souris : au clavier, et au doigt sur un telephone. */
import { expect, test } from "@playwright/test";
import { bureau, cadree, en, entrer, noeud, pile, punaiser, ranger, titre } from "./outils";

test("on tire un fil au clavier, sans souris", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await expect(page.getByRole("heading", { name: "How it works" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await bureau(page).getByRole("button", { name: "The Captain" }).click();
  await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bureau(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  for (const id of ["D1", "D2"]) await punaiser(page, id);
  await noeud(page, "D1").getByRole("button", { name: "Read" }).focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("Pull a thread to…").selectOption({ label: titre(en, "D2") });
  await page.getByRole("button", { name: "Pull", exact: true }).click();
  await page.getByLabel("The time").check();
  await page.getByRole("button", { name: "Pin the thread" }).click();
  await expect(page.getByRole("heading", { name: "Threads ready: 1 / 3" })).toBeVisible();
});

test.describe("sur un telephone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("on fouille dans un onglet, on tire un fil au doigt dans l'autre", async ({ page }) => {
    await page.goto("/");
    // La lettre s'ouvre a son debut, pas sur le bouton du bas.
    await bureau(page).getByRole("button", { name: "Open the case" }).tap();
    await expect(page.getByText(en.briefing.entete)).toBeInViewport();
    await page.getByRole("button", { name: "To work" }).tap();
    await page.getByRole("button", { name: "Search: The main room" }).tap();
    await ranger(page);
    await expect(page.getByRole("status")).toContainText("New:");

    await page.getByRole("button", { name: /^Board/ }).tap();
    await expect(page.getByRole("button", { name: "Search: The main room" })).toBeHidden();
    for (const id of ["T9", "D2"]) {
      await pile(page)
        .getByRole("button", { name: titre(en, id) })
        .tap();
      await page.getByRole("button", { name: "Pin to the board" }).tap();
    }
    await noeud(page, "T9").tap();
    await page.getByRole("button", { name: "Pull a thread from here" }).tap();
    await noeud(page, "D2").tap();
    await page.getByLabel("The time").check();
    await page.getByRole("button", { name: "Pin the thread" }).tap();
    await expect(page.locator(".react-flow__edge")).toHaveCount(1);

    await page.getByRole("button", { name: "Investigate" }).tap();
    await expect(page.getByRole("heading", { name: "Threads ready: 1 / 3" })).toBeVisible();

    // Rechargee sur l'autre onglet, la partie se recadre bien quand on ouvre le tableau.
    await page.reload();
    await entrer(page);
    await page.getByRole("button", { name: /^Board/ }).tap();
    for (const id of ["T9", "D2"]) await cadree(page, noeud(page, id));
    await page.getByRole("button", { name: "Investigate" }).tap();

    // Un suspect, au doigt : la replique et les questions tiennent dans l'ecran.
    await page.getByRole("button", { name: "Question: Sam" }).tap();
    const sam = page.getByRole("dialog", { name: "Sam" });
    await sam.getByRole("button", { name: titre(en, "T1") }).tap();
    await expect(sam.getByRole("button", { name: "Where were you?" })).toBeInViewport({ ratio: 1 });
    await sam.getByRole("button", { name: "Leave" }).tap();
    await expect(sam).toHaveCount(0);
  });
});
