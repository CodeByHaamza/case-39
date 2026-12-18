import { expect, test } from "@playwright/test";
import { YEUX } from "../src/ecran/cadres";
import { entrer, fouiller } from "./outils";

const SUSPECTS = { clara: "Clara Bell", victor: "Victor Moretti", miles: "Miles K.", sam: "Sam" };

/** Les yeux d'un portrait a l'ecran, d'apres sa boite et la place des yeux dans le dessin. */
const yeux = (qui: string, b: { x: number; y: number; width: number; height: number }) => ({
  x: b.x + YEUX[qui][0] * b.width,
  y: b.y + YEUX[qui][1] * b.height,
});

for (const [nom, width, height] of [
  ["un portable", 1440, 900],
  ["un grand ecran", 1920, 1080],
  ["un telephone", 390, 844],
] as const)
  test(`face a face, sur ${nom} : tous les regards sont a la meme place, et aucun buste ne flotte`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await entrer(page);
    const vus: { x: number; y: number }[] = [];
    for (const [qui, ecrit] of Object.entries(SUSPECTS)) {
      await page.getByRole("button", { name: `Question: ${ecrit}` }).click();
      const scene = page.getByRole("dialog", { name: ecrit });
      const boite = (await scene.locator(`[data-qui="${qui}"]`).boundingBox())!;
      expect(boite.width, "l'image n'est pas deformee").toBeCloseTo(boite.height, 0);
      if (width > 800) expect(boite.y + boite.height).toBeGreaterThanOrEqual(height - 1);
      vus.push(yeux(qui, boite));
      await scene.getByRole("button", { name: "Leave" }).click();
    }
    for (const v of vus) {
      expect(v.x).toBeCloseTo(vus[0].x, 0);
      expect(v.y).toBeCloseTo(vus[0].y, 0);
      expect(v.x).toBeGreaterThan(width * 0.3);
      expect(v.x).toBeLessThan(width * 0.8);
    }
  });

test("les vignettes des suspects cadrent toutes les yeux au meme endroit", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  for (const [qui, ecrit] of Object.entries(SUSPECTS)) {
    const bouton = page.getByRole("button", { name: `Question: ${ecrit}` });
    const cadre = (await bouton.boundingBox())!;
    const oeil = yeux(qui, (await bouton.locator("img").boundingBox())!);
    expect((oeil.x - cadre.x) / cadre.width, `${ecrit}, de gauche a droite`).toBeCloseTo(0.5, 1);
    expect((oeil.y - cadre.y) / cadre.height, `${ecrit}, de haut en bas`).toBeCloseTo(0.42, 1);
  }
});

test.describe("avec les mouvements", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("la bouche bouge tant qu'on parle, meme trouble, et se ferme apres", async ({ page }) => {
    await page.goto("/");
    await entrer(page);
    // La perle trouble Clara : avant, son visage se figeait.
    await fouiller(page, "Arthur's dressing room");
    await page.getByRole("button", { name: "Question: Clara Bell" }).click();
    const image = page.getByRole("dialog", { name: "Clara Bell" }).locator('[data-qui="clara"] [data-montre="true"]');
    const vues = new Set<string>();
    for (let i = 0; i < 20; i++) {
      vues.add((await image.getAttribute("src"))!);
      await page.waitForTimeout(60);
    }
    expect([...vues].sort()).toEqual(["/img/p-c-d.webp", "/img/p-c-dc.webp"]);
    await expect(page.getByRole("button", { name: "Did you love him?" })).toBeVisible();
    await expect(image).toHaveAttribute("src", "/img/p-c-d.webp");
    await page.waitForTimeout(300);
    await expect(image).not.toHaveAttribute("src", "/img/p-c-dc.webp");
  });
});
