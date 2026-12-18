import { expect, test, type Locator, type Page } from "@playwright/test";
import { aller, en, entrer, fil, FOUILLES, fouiller, INTERROGATOIRES, noeud, pile, poser, punaiser, ranger, titre } from "./outils";

/** L'image est la, chargee pour de vrai, et pas un cadre vide. */
const chargee = (image: Locator) =>
  expect(async () => {
    expect(await image.evaluate((x: HTMLImageElement) => x.naturalWidth)).toBeGreaterThan(50);
  }).toPass({ timeout: 5000 });

/** Trois fils justes : quatre pieces en tombent, montrees l'une apres l'autre. */
const TRIO = ["X1", "X2", "D10", "X4"];
async function proposerTrio(page: Page) {
  await poser(page, [...FOUILLES, ...INTERROGATOIRES], { fils: [1, 2, 4].map(fil) });
  await page.goto("/");
  await entrer(page);
  return page.getByRole("button", { name: "Put them forward" });
}

test("au tableau, on voit le document, l'objet et le visage, pas seulement leur titre", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await fouiller(page, "Arthur's dressing room");
  await page.getByRole("button", { name: "Question: Victor Moretti" }).click();
  await page.getByRole("button", { name: "Leave" }).click();
  for (const id of ["D2", "I5", "T3"]) {
    await punaiser(page, id);
    await chargee(noeud(page, id).locator("img"));
  }
  // Le document est vu en grand : c'est lui qu'on lit, pas son etiquette.
  expect((await noeud(page, "D2").locator("img").boundingBox())!.height).toBeGreaterThan(120);
  await chargee(pile(page).locator("img").first());
});

test("la pile est a sa place des l'entree, meme si le tableau tarde a arriver", async ({ page }) => {
  let livrer = () => {};
  const retenu = new Promise<void>((ok) => (livrer = ok));
  let tableaux = 0;
  await page.route("**/_next/static/**/*.js", async (route) => {
    const reponse = await route.fetch();
    if ((await reponse.text()).includes("react-flow__renderer")) {
      tableaux++;
      await retenu;
    }
    await route.fulfill({ response: reponse });
  });
  await page.goto("/");
  await entrer(page);
  await expect.poll(() => tableaux).toBeGreaterThan(0);
  await expect(page.getByTestId("tableau")).toHaveCount(0);
  const avant = await pile(page).boundingBox();

  livrer();
  await expect(page.getByTestId("tableau")).toBeVisible();
  expect(await pile(page).boundingBox()).toEqual(avant);
});

test("on glisse une carte de la pile au tableau : elle se punaise la ou on la lache", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const carte = pile(page).getByRole("button", { name: titre(en, "D2") });
  const [c, t] = [(await carte.boundingBox())!, (await page.getByTestId("tableau").boundingBox())!];
  const ou = { x: t.x + 500, y: t.y + 260 };

  // Lachee hors du tableau, elle revient dans la pile.
  await page.mouse.move(c.x + 20, c.y + 15);
  await page.mouse.down();
  await page.mouse.move(60, 400, { steps: 5 });
  await page.mouse.up();
  await expect(carte).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.mouse.move(c.x + 20, c.y + 15);
  await page.mouse.down();
  await page.mouse.move(ou.x, ou.y, { steps: 8 });
  await page.mouse.up();
  await expect(carte).toHaveCount(0);
  const n = (await noeud(page, "D2").boundingBox())!;
  expect(ou.x).toBeGreaterThan(n.x);
  expect(ou.x).toBeLessThan(n.x + n.width);
  expect(Math.abs(ou.y - n.y)).toBeLessThan(40);

  // Un simple clic ouvre toujours la carte.
  await pile(page)
    .getByRole("button", { name: titre(en, "D1") })
    .click();
  await expect(page.getByRole("dialog", { name: titre(en, "D1") })).toBeVisible();
});

test("un trio qui tient montre ses trouvailles une par une : la photo, le texte, le trombone", async ({ page }) => {
  await (await proposerTrio(page)).click();
  const trouvaille = page.getByRole("dialog", { name: "What you found" });
  for (const [i, id] of TRIO.entries()) {
    const fiche = trouvaille.getByRole("article");
    await expect(fiche).toContainText(titre(en, id));
    const aveu = en.confrontations.find((x: { id: string }) => x.id === id);
    if (aveu) await expect(fiche).toContainText(aveu.texte);
    await chargee(fiche.locator("img"));
    await expect(fiche.getByTestId("trombone")).toBeVisible();
    await expect(trouvaille).toContainText(`${i + 1} / ${TRIO.length}`);
    await page.keyboard.press("Enter");
  }
  await expect(trouvaille).toHaveCount(0);
  for (const id of TRIO) await expect(pile(page).getByRole("button", { name: titre(en, id) })).toBeVisible();
});

test("le trombone tient la photo et le papier, meme pour un document etroit", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const salle = await aller(page, "The main room");
  const trouvaille = page.getByRole("dialog", { name: "What you found" });
  for (const [objet, id] of [
    ["the coat check", "I1"],
    ["the cash register", "D3"],
  ]) {
    const titrePiece = titre(en, id);
    await page.setViewportSize({ width: 1400, height: 900 });
    await salle.getByRole("button", { name: `Look at ${objet}` }).press("Enter");
    for (const taille of [
      { width: 1400, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(taille);
      await expect(trouvaille.getByRole("article", { name: titrePiece })).toBeVisible();
      await chargee(trouvaille.locator("article img"));
      const fil = (await trouvaille.getByTestId("trombone").boundingBox())!;
      for (const partie of ["cliche", "papier"]) {
        const b = (await trouvaille.getByTestId(partie).boundingBox())!;
        const largeur = Math.min(fil.x + fil.width, b.x + b.width) - Math.max(fil.x, b.x);
        const hauteur = Math.min(fil.y + fil.height, b.y + b.height) - Math.max(fil.y, b.y);
        expect(Math.min(largeur, hauteur), `${titrePiece}, ${partie}, ${taille.width}`).toBeGreaterThan(8);
      }
    }
    await ranger(page);
  }
});

test.describe("avec les mouvements", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("une piece ramassee : le viseur, la photo, puis elle glisse dans le dossier", async ({ page }) => {
    await (await proposerTrio(page)).click();
    const trouvaille = page.getByRole("dialog", { name: "What you found" });
    const premiere = trouvaille.getByRole("article", { name: titre(en, TRIO[0]) });
    const opacites = () =>
      trouvaille.evaluate((d) =>
        ["viseur", "cliche"].map((id) => Number(getComputedStyle(d.querySelector(`[data-testid="${id}"]`)!).opacity)),
      );

    // D'abord dans le viseur ; la photo ne sort qu'apres le flash.
    await expect.poll(opacites, { intervals: [30] }).toEqual([1, 0]);
    await expect.poll(opacites, { intervals: [30] }).toEqual([0, 1]);

    // Un clic finit le texte, le suivant range : la photo descend dans le dossier, et laisse la place.
    const avant = (await premiere.boundingBox())!;
    const dossier = (await trouvaille.getByTestId("dossier").boundingBox())!;
    await page.keyboard.press("Enter");
    await page.keyboard.press("Enter");
    let bas = 0;
    await expect
      .poll(
        async () => {
          const b = await premiere.boundingBox({ timeout: 50 }).catch(() => null);
          if (b) bas = Math.max(bas, b.y + b.height / 2);
          return b;
        },
        { intervals: [15] },
      )
      .toBeNull();
    expect(bas).toBeGreaterThan(avant.y + avant.height / 2 + 150);
    expect(bas).toBeGreaterThan(dossier.y - 60);
    await expect(trouvaille.getByRole("article", { name: titre(en, TRIO[1]) })).toBeVisible();
  });

  test("qui va vite n'a pas de flash : jamais plusieurs eclairs par seconde", async ({ page }) => {
    const proposer = await proposerTrio(page);
    await page.evaluate(() => {
      document.documentElement.dataset.flashs = "0";
      document.addEventListener("animationstart", (e) => {
        if (e.animationName.includes("flash")) document.documentElement.dataset.flashs += "!";
      });
    });
    await proposer.click();
    const trouvaille = page.getByRole("dialog", { name: "What you found" });
    await expect(trouvaille).toBeVisible();
    // Entree reste enfoncee : tout defile.
    while (await trouvaille.count()) {
      await page.keyboard.press("Enter");
      await page.waitForTimeout(40);
    }
    expect(await page.evaluate(() => document.documentElement.dataset.flashs)).toBe("0");
  });
});

test("face a un suspect, sa declaration se note sur une fiche, avec sa photo", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Question: Victor Moretti" }).click();
  const scene = page.getByRole("dialog", { name: "Victor Moretti" });
  await expect(scene.getByRole("article")).toHaveCount(0);
  await scene.getByRole("button", { name: titre(en, "T3") }).click();
  const fiche = scene.getByRole("article");
  await expect(fiche).toContainText(titre(en, "T3"));
  await chargee(fiche.locator("img"));
  // La scene ne glisse pas, meme poussee (un focus suffit) : sortir reste au bord, et la fiche ne le cache pas.
  const bouton = scene.getByRole("button", { name: "Leave" });
  await bouton.evaluate((b) => b.parentElement!.scrollTo(60, 60));
  const sortir = (await bouton.boundingBox())!;
  expect(sortir.x).toBe(0);
  expect((await fiche.boundingBox())!.y).toBeGreaterThanOrEqual(sortir.y + sortir.height);
  // Deja notee, elle ne se note pas deux fois.
  await scene.getByRole("button", { name: "Who has a master key?" }).click();
  await expect(fiche).toHaveCount(0);
  await scene.getByRole("button", { name: titre(en, "T3") }).click();
  await expect(scene.getByRole("button", { name: titre(en, "T4") })).toBeVisible();
  await expect(fiche).toHaveCount(0);
});

test.describe("au doigt", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("on glisse une carte de la pile au tableau", async ({ page }) => {
    await page.goto("/");
    await entrer(page);
    await page.getByRole("button", { name: /^Board/ }).tap();
    const c = (await pile(page)
      .getByRole("button", { name: titre(en, "D2") })
      .boundingBox())!;
    const t = (await page.getByTestId("tableau").boundingBox())!;
    const doigt = await page.context().newCDPSession(page);
    const toucher = (type: "touchStart" | "touchMove" | "touchEnd", x?: number, y?: number) =>
      doigt.send("Input.dispatchTouchEvent", { type, touchPoints: x === undefined ? [] : [{ x, y: y! }] });
    const [x0, y0, x1, y1] = [c.x + 30, c.y + 15, t.x + t.width / 2, t.y + t.height / 3];
    await toucher("touchStart", x0, y0);
    for (let i = 1; i <= 10; i++) await toucher("touchMove", x0 + ((x1 - x0) * i) / 10, y0 + ((y1 - y0) * i) / 10);
    await toucher("touchEnd");
    await expect(noeud(page, "D2")).toBeVisible();
  });
});
