/**
 * Les ecrans principaux, compares au pixel a leurs images de reference (e2e/images/).
 * Les lettres ne se dessinent pas pareil d'un systeme a l'autre : ce test ne tourne que dans le
 * conteneur de Playwright, par `make images`. Apres un changement voulu : `make images-refaire`.
 */
import { expect, test, type Page } from "./base";
import {
  ACCUSEE_3,
  aller,
  auClub,
  auTableau,
  bureau,
  en,
  entrer,
  fil,
  FOUILLES,
  INTERROGATOIRES,
  ouvrir,
  JUSQU_A_LA_REGIE,
  deux,
  poser,
  poserApres,
  presqueFini,
  titre,
  tourDe,
  trio,
  trois,
} from "./outils";

test.skip(!process.env.IMAGES, "dans le conteneur seulement : make images");
// Plus petit que d'habitude : ces images vont dans git.
test.use({ viewport: { width: 1200, height: 790 } });
// La musique se charge au fil de l'ecoute : le reseau ne se tairait jamais.
test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem("case39-reglages", JSON.stringify({ musique: 0 }))));

/** Les polices et les images sont la, et plus rien ne bouge. */
async function comparer(page: Page, nom: string) {
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() => page.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)), {
      message: "des images manquent",
    })
    .toBe(true);
  await expect(page).toHaveScreenshot(`${nom}.png`);
}

const tableau = {
  T2: { x: 40, y: 60 },
  D3: { x: 420, y: 60 },
  T3: { x: 40, y: 360 },
  I1: { x: 800, y: 380 },
  D1: { x: 800, y: 40 },
  // Les deux bouts du fil encore en attente.
  T9: { x: 40, y: 210 },
  D2: { x: 1120, y: 60 },
};

test("le carton du studio", async ({ page }) => {
  // Le temps est arrete : le carton attend qu'on le regarde.
  await page.clock.install();
  await page.addInitScript(() => sessionStorage.removeItem("case39-studio"));
  await page.goto("/");
  await expect(page.getByTestId("studio")).toBeVisible();
  await comparer(page, "studio");
});

test("le bureau", async ({ page }) => {
  await page.goto("/");
  await expect(bureau(page)).toBeVisible();
  await comparer(page, "bureau");
});

test("chez l'inspecteur : le liege, la table et la porte", async ({ page }) => {
  await poser(page, FOUILLES);
  await page.goto("/");
  await ouvrir(page);
  // Loin des objets : rien n'est vise, et la ligne du bas aide.
  await page.mouse.move(600, 785);
  await comparer(page, "cabinet");
});

test("le club, une partie bien avancee", async ({ page }) => {
  await poser(page, [...FOUILLES, ...INTERROGATOIRES]);
  await page.goto("/");
  await entrer(page);
  await comparer(page, "club");
});

test("le tableau : des cartes, des fils prets et des fils valides", async ({ page }) => {
  await poser(page, [...FOUILLES, ...INTERROGATOIRES, trio(1, 2, 3)], { fils: [fil(4)], tableau });
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await expect(page.locator(".react-flow__edge").first()).toBeAttached();
  await comparer(page, "tableau");
});

test("une trouvaille", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await (await aller(page, "The main room")).getByRole("button", { name: "Look at the coat check" }).press("Enter");
  // Sans animation, la phrase est deja finie : un clic ou Entree passerait a la piece d'apres.
  await expect(page.getByText("1 / 1")).toBeVisible();
  await comparer(page, "trouvaille");
});

/** Entre dans un lieu, va devant un objet qui ne sert a rien, et attend que tout soit dessine. */
async function devant(page: Page, lieu: string, objet: string, dit: string) {
  await page.goto("/");
  await entrer(page);
  const scene = await aller(page, lieu);
  await scene.getByRole("button", { name: `Look at ${objet}` }).press("Enter");
  await expect(scene.getByRole("status")).toContainText(dit);
  await page.waitForLoadState("networkidle");
  return scene;
}

test("la salle : Sam, Clara et Miles ont quelque chose a dire", async ({ page }) => {
  await devant(page, "The main room", "the clock", "It runs right on time.");
  await comparer(page, "salle");
});

test("la loge : l'inspecteur est dans la glace", async ({ page }) => {
  await poser(page, [{ type: "ramasser", lieu: "loge", rang: 2 }]);
  const scene = await devant(page, "Arthur's dressing room", "the red scarf", "His red scarf.");
  await scene.getByRole("button", { name: "Look at the dressing table (done)" }).press("Enter");
  await expect(page.getByRole("dialog", { name: titre(en, "I6") })).toBeVisible();
  await page.keyboard.press("Escape");
  await comparer(page, "loge");
});

test("le bureau de Victor, a la loupe", async ({ page }) => {
  const scene = await devant(page, "Victor's office", "the ashtray", "Always the same cigar.");
  await scene.getByRole("button", { name: "Magnifier" }).press("Enter");
  await expect(scene.getByRole("button", { name: "Magnifier" })).toHaveAttribute("aria-pressed", "true");
  await comparer(page, "loupe");
});

test("la regie, une fois ouverte", async ({ page }) => {
  await poser(page, [...FOUILLES, ...INTERROGATOIRES, trio(1, 2, 4)]);
  await devant(page, "The control booth", "the amplifier", "It hums when you get close.");
  await comparer(page, "regie");
});

/** Entre dans la ruelle, ou il reste la porte a voir. */
async function ruelle(page: Page) {
  await poser(page, [{ type: "ramasser", lieu: "ruelle", rang: 1 }]);
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Search: The back alley" }).click();
  // Au clavier : sur un telephone, l'enseigne est hors de l'ecran tant qu'on n'y est pas.
  await page.getByRole("button", { name: "Look at the neon sign" }).press("Enter");
  await expect(page.getByText("Everybody looks guilty under that")).toBeVisible();
  // L'inspecteur est dans un canvas : son image n'est pas dans la page.
  await page.waitForLoadState("networkidle");
}

test("la ruelle, devant l'enseigne", async ({ page }) => {
  await ruelle(page);
  await comparer(page, "ruelle");
});

test("face a un suspect, sa declaration notee", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Question: Victor Moretti" }).click();
  const scene = page.getByRole("dialog", { name: "Victor Moretti" });
  await scene.getByRole("button", { name: titre(en, "T3") }).click();
  await expect(scene.getByRole("article")).toBeVisible();
  await comparer(page, "dialogue");
});

test("une carte lue, puis une autre posee a cote", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: titre(en, "D2") }).click();
  await comparer(page, "lecture");
  const lecture = page.getByRole("dialog", { name: titre(en, "D2") });
  await lecture.getByRole("button", { name: "Compare with…" }).click();
  await lecture.getByRole("button", { name: titre(en, "D1"), exact: true }).click();
  await comparer(page, "comparaison");
});

test("les objets de la table : la lettre, le carnet, la nuit", async ({ page }) => {
  await poser(page, [...FOUILLES, ...INTERROGATOIRES, trio(1, 2, 4)]);
  await page.goto("/");
  await bureau(page).getByRole("button", { name: "The Captain" }).click();
  await comparer(page, "lettre");
  await page.keyboard.press("Escape");
  await entrer(page);
  await page.getByRole("button", { name: "The notebook" }).click();
  await comparer(page, "carnet");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "The night" }).click();
  await comparer(page, "nuit");
});

test("le choix d'un fil, le nez sur le liege", async ({ page }) => {
  await poser(page, FOUILLES);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: titre(en, "D2") }).click();
  const lecture = page.getByRole("dialog", { name: titre(en, "D2") });
  await lecture.getByRole("button", { name: "Compare with…" }).click();
  await lecture.getByRole("button", { name: titre(en, "D1"), exact: true }).click();
  await lecture.getByRole("button", { name: "Pull a thread between them" }).click();
  await expect(page.getByRole("button", { name: /^The time/ })).toBeVisible();
  await comparer(page, "fil");
});

test("l'accusation", async ({ page }) => {
  await presqueFini(page);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Name the killer" }).click();
  await comparer(page, "accusation");
  const scene = page.getByRole("dialog", { name: "Name the killer" });
  for (const id of ["I3", "I10", "D11"]) await scene.getByRole("button", { name: titre(en, id), exact: true }).click();
  // La souris s'ecarte : sinon, elle designe quelqu'un.
  await page.mouse.move(600, 700);
  await comparer(page, "suspects");
});

const ACCUSE = [...JUSQU_A_LA_REGIE, { type: "accuser", qui: "miles", arme: "I3", ruse: "I10", mobile: "D11" }];

test("le duel", async ({ page }) => {
  await poser(page, ACCUSE);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  const duel = page.getByTestId("duel");
  await expect(async () => {
    await page.keyboard.press("Enter");
    await expect(duel).toBeVisible({ timeout: 100 });
  }).toPass();
  await comparer(page, "duel");
});

test("le rapport", async ({ page }) => {
  await poser(page, [...ACCUSE, { type: "degainer", cible: "jambe" }]);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await comparer(page, "rapport");
});

test.describe("sur un telephone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("la ruelle", async ({ page }) => {
    await ruelle(page);
    await comparer(page, "telephone-ruelle");
  });

  test("la salle", async ({ page }) => {
    await devant(page, "The main room", "the clock", "It runs right on time.");
    await comparer(page, "telephone-salle");
  });

  test("le club, puis le tableau", async ({ page }) => {
    await poser(page, [...FOUILLES, ...INTERROGATOIRES, trio(1, 2, 3)], { fils: [fil(4)], tableau });
    await page.goto("/");
    await entrer(page);
    await comparer(page, "telephone-club");
    await auTableau(page);
    await expect(page.locator(".react-flow__edge").first()).toBeAttached();
    await comparer(page, "telephone-tableau");
  });
});

test("les taxis : la carte sous la neige, le garage, et la mallette a empreintes", async ({ page }) => {
  const fouilles = tourDe(deux).filter(({ type }) => type === "fouiller");
  await poserApres(page, 2, fouilles);
  await page.goto("/");
  await ouvrir(page);
  await auClub(page);
  await comparer(page, "taxis");
  const garage = await aller(page, "The garage");
  await comparer(page, "garage");
  await garage.getByRole("button", { name: "Exit" }).click();
  await auTableau(page);
  const flasque = deux.indices.find((i: { id: string }) => i.id === "I4").nom;
  await page.getByRole("button", { name: flasque, exact: true }).click();
  await page.getByRole("button", { name: "Dust it for prints" }).click();
  const labo = page.getByRole("dialog", { name: "The print kit" });
  const fiches = labo.getByRole("button", { name: /'s card$/ });
  await expect(async () => {
    const coup = labo.getByRole("button", { name: "One stroke of the brush" });
    if (await coup.isVisible()) await coup.click();
    await expect(fiches).toHaveCount(5, { timeout: 200 });
  }).toPass();
  await fiches.first().click();
  await comparer(page, "labo");
});

test("l'appartement : le plan, et le salon", async ({ page }) => {
  await poserApres(page, 3, tourDe(trois));
  await page.goto("/");
  await ouvrir(page);
  await auClub(page);
  await comparer(page, "appartement");
  await aller(page, "The living room");
  await comparer(page, "salon");
});

test("le corps a corps : il leve le bras, et une fleche s'allume", async ({ page }) => {
  await poserApres(page, 3, ACCUSEE_3);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  const combat = page.getByTestId("combat");
  await expect(async () => {
    await page.keyboard.press("Enter");
    await expect(combat).toBeVisible({ timeout: 100 });
  }).toPass();
  await combat.getByRole("button", { name: "Next" }).click();
  await expect(combat).toHaveAttribute("data-etat", "arme");
  await page.mouse.move(600, 5);
  await comparer(page, "combat");
});

test("le generique : le film d'un cote, les noms de l'autre", async ({ page }) => {
  await poserApres(page, 3, [...ACCUSEE_3, { type: "degainer", cible: "assomme" }]);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await page.getByRole("button", { name: "Watch the credits" }).click();
  await page.getByRole("heading", { name: deux.titre }).evaluate((e) => e.scrollIntoView({ block: "center" }));
  await expect(page.getByTestId("generique")).toHaveAttribute("data-plan", "affaire-2");
  await page.mouse.move(600, 5);
  await comparer(page, "generique");
});
