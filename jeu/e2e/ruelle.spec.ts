/** La ruelle : on y marche a la souris, au clavier et au doigt, et on ramasse les objets un par un. */
import { expect, test, type Page } from "@playwright/test";
import { auTableau, en, entrer, pile, ranger, titre } from "./outils";

const ruelle = (page: Page) => page.getByRole("dialog", { name: "The back alley" });
const objet = (page: Page, nom: string) => ruelle(page).getByRole("button", { name: `Look at ${nom}` });
const trouvaille = (page: Page) => page.getByRole("dialog", { name: "What you found" });

/** Ou est l'inspecteur, en pixels du decor. */
const ou = (page: Page) =>
  page.getByTestId("decor").evaluate((d) => ["--x", "--y"].map((v) => Math.round(Number(getComputedStyle(d).getPropertyValue(v)))));

/** Un point du decor, a l'ecran. */
async function point(page: Page, x: number, y: number) {
  const b = (await page.getByTestId("decor").boundingBox())!;
  return { x: b.x + (x / 384) * b.width, y: b.y + (y / 216) * b.height };
}

async function yAller(page: Page) {
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Search: The back alley" }).click();
  await expect(ruelle(page)).toBeVisible();
}

test("on ramasse les objets un par un, puis on ressort", async ({ page }) => {
  await yAller(page);
  // Entrer ne donne rien.
  await expect(ruelle(page)).toContainText("0 / 2 found");
  await expect(trouvaille(page)).toHaveCount(0);

  await objet(page, "the iron door").click();
  await expect(trouvaille(page).getByRole("article")).toContainText(titre(en, "I7"));
  await expect(trouvaille(page)).toContainText("1 / 1");
  await ranger(page);
  await expect(ruelle(page)).toContainText("1 / 2 found");

  // Deja vue : on la relit, sans la ramasser encore.
  await objet(page, "the iron door (done)").click();
  await expect(page.getByRole("dialog", { name: titre(en, "I7") })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(ruelle(page)).toBeVisible();

  await objet(page, "the mud under the streetlamp").click();
  await expect(trouvaille(page).getByRole("article")).toContainText(titre(en, "I8"));
  await ranger(page);
  await expect(ruelle(page)).toContainText("Nothing else here but the rain.");

  await ruelle(page).getByRole("button", { name: "Leave" }).click();
  await expect(ruelle(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Search: The back alley (done)" })).toBeAttached();
  await auTableau(page);
  for (const id of ["I7", "I8"]) await expect(pile(page).getByRole("button", { name: titre(en, id) })).toBeVisible();

  // On peut y retourner, meme apres un rechargement.
  await page.reload();
  await entrer(page);
  await page.getByRole("button", { name: "Search: The back alley (done)" }).click();
  await expect(ruelle(page)).toContainText("Nothing else here but the rain.");
});

test("un objet ramasse le reste si l'on part au milieu", async ({ page }) => {
  await yAller(page);
  await objet(page, "the mud under the streetlamp").click();
  await ranger(page);
  await page.keyboard.press("Escape");
  await expect(ruelle(page)).toHaveCount(0);
  await page.reload();
  await entrer(page);
  // Pas « fait » : il reste la porte.
  await page.getByRole("button", { name: "Search: The back alley", exact: true }).click();
  await expect(ruelle(page)).toContainText("1 / 2 found");
});

test("ce qui n'est pas un indice fait parler l'inspecteur", async ({ page }) => {
  await yAller(page);
  await objet(page, "the trash cans").click();
  await expect(ruelle(page).getByRole("status")).toContainText("a whole fish");
  await expect(trouvaille(page)).toHaveCount(0);
  // Il se tait des qu'il repart.
  const { x, y } = await point(page, 300, 190);
  await page.mouse.click(x, y);
  await expect(ruelle(page).getByRole("status")).toBeEmpty();
});

test("une coupure le dit sur place, et l'objet reste a ramasser", async ({ page }) => {
  await yAller(page);
  await page.route("**/api/partie", (r) => r.abort());
  await objet(page, "the iron door").click();
  await expect(ruelle(page).getByRole("status")).toContainText("The line is dead.");
  await page.unrouteAll();
  await objet(page, "the iron door").click();
  await expect(trouvaille(page)).toBeVisible();
});

test("un deuxieme clic pendant que le serveur repond ne dit rien de travers", async ({ page }) => {
  await yAller(page);
  await objet(page, "the mud under the streetlamp").click();
  await ranger(page);
  let repondre = () => {};
  const attente = new Promise<void>((r) => (repondre = r));
  await page.route("**/api/partie", async (r) => {
    await attente;
    await r.continue();
  });
  const demande = page.waitForRequest("**/api/partie");
  await objet(page, "the iron door").click();
  await demande;
  await objet(page, "the iron door").click();
  await page.waitForTimeout(200);
  await expect(ruelle(page).getByRole("status")).toBeEmpty();
  repondre();
  await expect(trouvaille(page).getByRole("article")).toContainText(titre(en, "I7"));
});

test("au clavier : les fleches marchent, Entree regarde, Echap ressort", async ({ page }) => {
  await yAller(page);
  const [x, y] = await ou(page);
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowUp");
  await expect.poll(async () => (await ou(page))[0]).toBeGreaterThan(x + 20);
  expect((await ou(page))[1]).toBeLessThan(y);

  for (let i = 0; i < 5; i++) await page.keyboard.press("Tab");
  await expect(objet(page, "the iron door")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(trouvaille(page).getByRole("article")).toContainText(titre(en, "I7"));
  await ranger(page);
  await page.keyboard.press("Escape");
  await expect(ruelle(page)).toHaveCount(0);
  // Echap a ferme la ruelle, sans ouvrir le bureau derriere.
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test.describe("avec les mouvements", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("un clic sur le sol : il y marche, pas a pas, et s'arrete dessus", async ({ page }) => {
    await yAller(page);
    // Il entre en marchant ; on attend qu'il s'arrete.
    await expect.poll(() => ou(page)).toEqual([146, 194]);
    const { x, y } = await point(page, 210, 200);
    await page.mouse.click(x, y);
    const vus = new Set<number>();
    await expect
      .poll(
        async () => {
          const [px] = await ou(page);
          vus.add(px);
          return px;
        },
        { intervals: [40] },
      )
      .toBe(210);
    expect(vus.size, "il se teleporte").toBeGreaterThan(8);
  });

  test("il marche jusqu'a l'objet avant de le ramasser ; un deuxieme clic, et il y est", async ({ page }) => {
    await yAller(page);
    await expect.poll(() => ou(page)).toEqual([146, 194]);
    await objet(page, "the iron door").click();
    await page.waitForTimeout(300);
    await expect(trouvaille(page)).toHaveCount(0);
    expect((await ou(page))[0]).toBeLessThan(260);
    await objet(page, "the iron door").click();
    await expect(trouvaille(page)).toBeVisible({ timeout: 1000 });
    expect(await ou(page)).toEqual([268, 168]);
  });

  test("changer d'avis en route : il ne ramasse que le dernier objet vise", async ({ page }) => {
    await yAller(page);
    await objet(page, "the iron door").click();
    await page.waitForTimeout(200);
    await objet(page, "the mud under the streetlamp").click();
    await expect(trouvaille(page).getByRole("article")).toContainText(titre(en, "I8"));
    await ranger(page);
    await page.waitForTimeout(500);
    await expect(trouvaille(page)).toHaveCount(0);
    await expect(ruelle(page)).toContainText("1 / 2 found");
  });
});

test.describe("sur un telephone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("le decor suit l'inspecteur, et tout se touche du doigt", async ({ page }) => {
    await yAller(page);
    // Trop large pour l'ecran : il ne montre qu'un bout de la ruelle, autour de l'inspecteur.
    const decor = (await page.getByTestId("decor").boundingBox())!;
    expect(decor.width).toBeGreaterThan(700);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);

    for (const [x, nom, id] of [
      [215, "the mud under the streetlamp", "I8"],
      [262, "the iron door", "I7"],
    ] as const) {
      // On avance en touchant le sol, et l'objet entre dans l'ecran.
      for (let i = 0; i < 4 && (await ou(page))[0] < x - 1; i++) {
        const cible = await point(page, x, 196);
        await page.touchscreen.tap(Math.min(cible.x, 380), cible.y);
        await page.waitForTimeout(100);
      }
      const b = (await objet(page, nom).boundingBox())!;
      expect(Math.min(b.width, b.height), nom).toBeGreaterThanOrEqual(44);
      expect(b.x + b.width / 2, nom).toBeGreaterThan(0);
      expect(b.x + b.width / 2, nom).toBeLessThan(390);
      await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
      await expect(trouvaille(page).getByRole("article")).toContainText(titre(en, id));
      await trouvaille(page).getByRole("button", { name: "Put it away" }).tap();
      await expect(trouvaille(page)).toHaveCount(0);
    }
    await ruelle(page).getByRole("button", { name: "Leave" }).tap();
    await expect(ruelle(page)).toHaveCount(0);
  });
});
