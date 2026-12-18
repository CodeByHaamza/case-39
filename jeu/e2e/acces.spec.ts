/** Sans souris : au clavier, et au doigt sur un telephone. */
import { expect, test } from "@playwright/test";
import { auClub, auTableau, bureau, cadree, en, entrer, fouiller, lire, noeud, pile, punaiser, sAsseoir, titre } from "./outils";

test("on tire un fil au clavier, sans souris", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await expect(page.getByRole("heading", { name: "How it works" })).toHaveCount(0);
  await sAsseoir(page);
  await bureau(page).getByRole("button", { name: "The Captain" }).click();
  await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(bureau(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  for (const id of ["D1", "D2"]) await punaiser(page, id);
  // Tout a la touche Entree : le focus suit, il ne se perd jamais en route.
  const lecture = await lire(page, "D1");
  await lecture.getByRole("button", { name: "Compare with…" }).press("Enter");
  await expect(lecture.getByRole("heading", { name: "Which one do you put beside it?" })).toBeFocused();
  await lecture.getByRole("button", { name: titre(en, "D2"), exact: true }).press("Enter");
  await expect(lecture.getByRole("button", { name: "Pull a thread between them" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("radio", { name: "The time" }).press("Space");
  await page.getByRole("button", { name: "Pin the thread" }).press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Threads ready: 1 / 3" })).toBeVisible();
});

test.describe("sur un telephone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("on fouille le club, puis on tire un fil au doigt sur le tableau", async ({ page }) => {
    await page.goto("/");
    // La lettre s'ouvre a son debut, pas sur le bouton du bas.
    await bureau(page).getByRole("button", { name: "Open the case" }).tap();
    await page.getByRole("button", { name: "Skip" }).tap();
    await expect(page.getByText(en.briefing.entete)).toBeInViewport();
    await page.getByRole("button", { name: "To work" }).tap();
    await fouiller(page, "The main room", ["table 6"]);
    await expect(page.getByRole("status")).toContainText("New:");

    await page.getByRole("button", { name: "My office" }).tap();
    await page.getByRole("button", { name: /^Step up to the board/ }).tap();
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
    await page.getByRole("radio", { name: "The time" }).check();
    await page.getByRole("button", { name: "Pin the thread" }).tap();
    await expect(page.locator(".react-flow__edge")).toHaveCount(1);

    await expect(page.getByRole("heading", { name: "Threads ready: 1 / 3" })).toBeVisible();

    // Rechargee, la partie reprend au bureau, et le tableau est bien cadre quand on y revient.
    await page.reload();
    await entrer(page);
    await auTableau(page);
    for (const id of ["T9", "D2"]) await cadree(page, noeud(page, id));
    await auClub(page);

    // Un suspect, au doigt : la replique et les questions tiennent dans l'ecran.
    await page.getByRole("button", { name: "Question: Sam" }).tap();
    const sam = page.getByRole("dialog", { name: "Sam" });
    await sam.getByRole("button", { name: titre(en, "T1") }).tap();
    await expect(sam.getByRole("button", { name: "Where were you?" })).toBeInViewport({ ratio: 1 });
    await sam.getByRole("button", { name: "Leave" }).tap();
    await expect(sam).toHaveCount(0);
  });
});
