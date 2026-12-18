/** Dans le club : les suspects sont la, la loupe montre ce qu'il reste, et la regie attend sa cle. */
import { expect, test, type Page } from "@playwright/test";
import { aller, auTableau, en, entrer, fouiller, FOUILLES, fr, INTERROGATOIRES, pile, poser, ranger, titre, trio } from "./outils";

const OUVERTE = [...FOUILLES, ...INTERROGATOIRES, trio(1, 2, 4)];
const regie = (a: typeof en) => a.lieux.find((l: { id: string }) => l.id === "regie").decor;

/** La couleur d'un point du dessin, en pixels du decor. */
const pixel = (page: Page, x: number, y: number) =>
  page
    .getByTestId("decor")
    .locator("canvas")
    .evaluate((c: HTMLCanvasElement, p) => [...c.getContext("2d")!.getImageData(p[0], p[1], 1, 1).data], [x, y]);

test("on trouve un suspect la ou il se tient, on lui parle, et on reste dans la salle", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const salle = await aller(page, "The main room");
  await salle.getByRole("button", { name: "Talk to Sam (has something to say)" }).click();
  const sam = page.getByRole("dialog", { name: "Sam" });
  for (const id of ["T1", "T2"]) await sam.getByRole("button", { name: titre(en, id) }).click();
  await sam.getByRole("button", { name: "Leave", exact: true }).click();
  await expect(sam).toHaveCount(0);
  // Tout est entendu : il n'a plus sa bulle. Les deux autres, si.
  await expect(salle.getByRole("button", { name: "Talk to Sam", exact: true })).toBeVisible();
  for (const nom of ["Clara Bell", "Miles K."])
    await expect(salle.getByRole("button", { name: `Talk to ${nom} (has something to say)` })).toBeAttached();
  await salle.getByRole("button", { name: "Leave" }).click();
  await auTableau(page);
  for (const id of ["T1", "T2"]) await expect(pile(page).getByRole("button", { name: titre(en, id) })).toBeVisible();
});

test("une coupure pendant qu'on parle le dit sur place", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const bureau = await aller(page, "Victor's office");
  await page.route("**/api/partie", (r) => r.abort());
  await bureau.getByRole("button", { name: /^Talk to Victor Moretti/ }).click();
  await expect(bureau.getByRole("status")).toContainText("The line is dead.");
  await expect(page.getByRole("dialog", { name: "Victor Moretti" })).toHaveCount(0);
});

test("la salle est plus large que l'ecran : elle suit l'inspecteur, et celui qui joue au clavier", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const salle = await aller(page, "The main room");
  const decor = page.getByTestId("decor");
  expect((await decor.boundingBox())!.width).toBeGreaterThan(1800);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1400);
  const programme = salle.getByRole("button", { name: "Look at the program" });
  await expect(programme).not.toBeInViewport();
  // Il est le dernier de la piece : on remonte depuis la sortie.
  await salle.getByRole("button", { name: "Magnifier" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(programme).toBeFocused();
  await expect(programme).toBeInViewport({ ratio: 1 });
  // Une fleche, et c'est de nouveau l'inspecteur qu'on regarde.
  await page.keyboard.press("ArrowRight");
  await expect(programme).not.toBeInViewport();
  // A la souris, on avance jusqu'au mur, et il entre dans l'ecran.
  for (let i = 0; i < 3; i++) {
    await page.mouse.click(1390, 760);
    await page.waitForTimeout(100);
  }
  await expect(programme).toBeInViewport({ ratio: 1 });
});

test("la loupe : la touche L, un appui long, ou un clic", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const loge = await aller(page, "Arthur's dressing room");
  const loupe = loge.getByRole("button", { name: "Magnifier" });
  // Un coin de plafond : rien n'y est dessine, sauf l'ombre de la loupe.
  const ombre = async () => (await pixel(page, 370, 4))[3];
  const ouverte = (oui: boolean) =>
    expect(async () => {
      await expect(loupe).toHaveAttribute("aria-pressed", String(oui), { timeout: 100 });
      if (oui) expect(await ombre()).toBeGreaterThan(180);
      else expect(await ombre()).toBe(0);
    }).toPass({ timeout: 3000 });

  await ouverte(false);
  await page.keyboard.down("l");
  await ouverte(true);
  // L'indice, lui, reste en pleine lumiere.
  expect(await pixel(page, 196, 162)).toEqual([255, 243, 224, 255]);
  await page.keyboard.up("l");
  await ouverte(false);

  await loupe.click();
  await ouverte(true);
  await loupe.click();
  await ouverte(false);
  await loupe.press("Enter");
  await ouverte(true);
  await loupe.press("Enter");
  await ouverte(false);

  const b = (await loupe.boundingBox())!;
  await page.mouse.move(b.x + 10, b.y + 10);
  await page.mouse.down();
  await ouverte(true);
  await page.waitForTimeout(400);
  // Meme relachee a cote du bouton.
  await page.mouse.move(b.x - 200, b.y - 200);
  await page.mouse.up();
  await ouverte(false);
});

test("L lachee pendant qu'une autre fenetre est ouverte : la loupe ne reste pas coincee", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const loge = await aller(page, "Arthur's dressing room");
  const loupe = loge.getByRole("button", { name: "Magnifier" });
  await page.keyboard.down("l");
  await expect(loupe).toHaveAttribute("aria-pressed", "true");
  await loge.getByRole("button", { name: "Look at the saxophone case" }).click();
  await expect(page.getByRole("dialog", { name: "What you found" })).toBeVisible();
  await page.keyboard.up("l");
  await ranger(page);
  await expect(loupe).toHaveAttribute("aria-pressed", "false");
  // Ouverte d'un clic, elle attend qu'on la referme, meme si on ramasse quelque chose.
  await loupe.click();
  await loge.getByRole("button", { name: "Look at the dressing table" }).click();
  await ranger(page);
  await expect(loupe).toHaveAttribute("aria-pressed", "true");
});

test.describe("avec les mouvements", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("un indice ne brille que de temps en temps ; a la loupe, tout le temps", async ({ page }) => {
    await page.goto("/");
    await entrer(page);
    await aller(page, "Arthur's dressing room");
    const brille = async () => (await pixel(page, 196, 162)).join() === "255,243,224,255";
    await expect.poll(brille, { intervals: [50], timeout: 8000 }).toBe(true);
    await expect.poll(brille, { intervals: [50], timeout: 8000 }).toBe(false);
    await page.keyboard.down("l");
    await page.waitForTimeout(400);
    for (let i = 0; i < 10; i++) {
      expect(await brille()).toBe(true);
      await page.waitForTimeout(150);
    }
  });
});

test("la regie fermee ne laisse rien voir, ni dans le code, ni sur le serveur", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (r) => {
    if (r.url().includes("/_next/static/") && r.url().endsWith(".js")) scripts.push(r.text());
  });
  await page.goto("/");
  await entrer(page);
  await fouiller(page, "The back alley");
  expect(scripts.length).toBeGreaterThan(3);
  const code = (await Promise.all(scripts)).join("\n");
  // Les autres lieux y sont : on cherche bien au bon endroit.
  expect(code).toContain("the coat check");
  for (const a of [en, fr]) {
    const { objets, remarques, vide } = regie(a);
    for (const mot of [...Object.values<string>(objets), ...Object.values<string>(remarques), vide]) expect(code, mot).not.toContain(mot);
  }
  expect(code).not.toContain("lieu-regie");
  for (const url of ["/img/lieu-regie.webp", "/lieu-regie.webp", "/documents/lieu-regie.webp"])
    expect((await page.request.get(url)).status(), url).toBe(404);
  const sauvegarde = await page.evaluate(() => JSON.parse(localStorage.getItem("case39-sauvegarde")!));
  const r = await page.request.post("/api/lieu", { data: { langue: "en", sauvegarde, lieu: "regie" } });
  expect(r.status()).toBe(404);
  expect(await r.json()).toEqual({ erreur: "lieu_absent" });
});

test("la regie ouverte : le serveur la donne, meme apres une coupure, et on y ramasse tout", async ({ page }) => {
  await poser(page, OUVERTE);
  await page.goto("/");
  await entrer(page);
  await page.route("**/api/lieu", (r) => r.abort());
  await page.getByRole("button", { name: "Search: The control booth" }).click();
  await expect(page.getByRole("status")).toContainText("The line is dead.");
  await page.unrouteAll();
  await fouiller(page, "The control booth");
  await expect(page.getByRole("button", { name: "Search: The control booth (done)" })).toBeAttached();
  await auTableau(page);
  for (const id of ["I10", "I11", "D11", "D12"]) await expect(pile(page).getByRole("button", { name: titre(en, id) })).toBeVisible();
  const scene = await aller(page, "The control booth");
  await expect(scene).toContainText(regie(en).vide);
});

test("la regie tarde a repondre : si l'on est parti ailleurs, elle ne s'ouvre pas par-dessus", async ({ page }) => {
  await poser(page, OUVERTE);
  await page.goto("/");
  await entrer(page);
  const salle = page.getByRole("dialog", { name: "The main room" });
  const cabine = page.getByRole("dialog", { name: "The control booth" });
  for (const ailleurs of ["la salle", "le tableau"]) {
    let repondre = () => {};
    const attente = new Promise<void>((r) => (repondre = r));
    await page.route("**/api/lieu", async (r) => {
      await attente;
      await r.continue();
    });
    await page.getByRole("button", { name: "Search: The control booth" }).click();
    if (ailleurs === "la salle") await aller(page, "The main room");
    else await auTableau(page);
    const reponse = page.waitForResponse("**/api/lieu");
    repondre();
    await (await reponse).finished();
    await page.waitForTimeout(200);
    await expect(cabine, ailleurs).toHaveCount(0);
    if (ailleurs === "la salle") {
      await expect(salle).toBeVisible();
      await page.keyboard.press("Escape");
    }
    await page.unrouteAll();
  }
});

for (const [langue, sortir, loupe] of [
  ["en", "Leave", "Magnifier"],
  ["fr", "Partir", "Loupe"],
])
  test(`sur un petit telephone couche, la sortie et la loupe sont a l'ecran (${langue})`, async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await page.addInitScript((l) => localStorage.setItem("case39-langue", JSON.stringify(l)), langue);
    await page.goto("/");
    await entrer(page);
    const { nom } = (langue === "en" ? en : fr).lieux.find((l: { id: string }) => l.id === "bureau");
    await page.getByRole("button", { name: nom }).click();
    const scene = page.getByRole("dialog", { name: nom });
    for (const b of [sortir, loupe]) await expect(scene.getByRole("button", { name: b })).toBeInViewport({ ratio: 0.9 });
  });

test.describe("sur un telephone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("on touche un suspect pour lui parler, et la loupe se touche aussi", async ({ page }) => {
    await page.goto("/");
    await entrer(page);
    const salle = await aller(page, "The main room");
    const clara = salle.getByRole("button", { name: /^Talk to Clara Bell/ });
    const b = (await clara.boundingBox())!;
    expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(44);
    await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
    const scene = page.getByRole("dialog", { name: "Clara Bell" });
    await expect(scene).toBeVisible();
    await scene.getByRole("button", { name: "Leave" }).tap();
    const loupe = salle.getByRole("button", { name: "Magnifier" });
    await loupe.tap();
    await expect(loupe).toHaveAttribute("aria-pressed", "true");
    await loupe.tap();
    await expect(loupe).toHaveAttribute("aria-pressed", "false");
    await salle.getByRole("button", { name: /^Look at the box on the piano/ }).press("Enter");
    await ranger(page);
    await expect(salle).toContainText("1 / 7 found");
    // Tout tient dans l'ecran, sans defiler.
    await expect(salle.getByRole("button", { name: "Leave" })).toBeInViewport({ ratio: 1 });
  });
});
