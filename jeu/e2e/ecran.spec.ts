/** L'ecran de l'enquete, sans colonne : le club d'un cote, le tableau de l'autre, et tout ce qu'il faut sous la main. */
import { expect, test, type Page } from "@playwright/test";
import {
  accuser,
  auClub,
  auTableau,
  bureau,
  en,
  entrer,
  fil,
  FOUILLES,
  fr,
  INTERROGATOIRES,
  JUSQU_A_LA_REGIE,
  noeud,
  pile,
  poser,
  presqueFini,
  ranger,
  titre,
  trio,
} from "./outils";

const TAILLES = [
  ["un ordinateur", 1400, 900],
  ["un petit portable", 1200, 700],
  ["un telephone", 390, 844],
  ["un petit telephone", 360, 640],
  ["un telephone couche", 844, 390],
  ["un petit telephone couche", 667, 375],
] as const;
/** Dans l'ecran. Pas tout a fait 1 : les ciseaux (clip-path) rognent un bout de chaque bouton decoupe. */
const DEDANS = { ratio: 0.9 };

test("la lettre du capitaine : on voit tout de suite comment la quitter, sur tous les ecrans", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open the case" }).click();
  for (const [nom, width, height] of TAILLES) {
    await page.setViewportSize({ width, height });
    await expect(page.getByRole("button", { name: "To work" }), nom).toBeInViewport(DEDANS);
  }
});
const AVANCE = [...FOUILLES, ...INTERROGATOIRES];
const etiquette = (page: Page, raison: string) =>
  page.getByTestId("tableau").getByRole("button", { name: `Remove this thread: ${raison}` });

for (const [nom, width, height] of TAILLES)
  test(`tout tient dans l'ecran, sans colonne et sans defiler, sur ${nom}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await poser(page, AVANCE, { fils: [1, 2, 4].map(fil) });
    await page.goto("/");
    await entrer(page);
    const large = () => page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight]);
    const dedans = async (nomBouton: string | RegExp) =>
      expect(page.getByRole("button", { name: nomBouton }), String(nomBouton)).toBeInViewport(DEDANS);

    // Le club d'abord : le plan prend la place, et les quatre suspects sont la.
    await expect(page.getByRole("complementary")).toHaveCount(0);
    await expect(page.getByTestId("tableau")).toBeHidden();
    for (const l of en.lieux) await expect(page.getByRole("button", { name: `Search: ${l.nom}` })).toBeInViewport(DEDANS);
    for (const qui of ["Clara Bell", "Victor Moretti", "Miles K.", "Sam"]) await dedans(`Question: ${qui}`);
    for (const b of ["The desk", "The notebook", "The night", /^Coffee/, /^The club/, /^The board/]) await dedans(b);
    expect((await large())[0]).toBeLessThanOrEqual(width);
    expect((await large())[1]).toBeLessThanOrEqual(height);

    // Puis le tableau, d'un bord a l'autre, et les fils prets a partir.
    await auTableau(page);
    await expect(page.getByRole("button", { name: "Search: The main room" })).toBeHidden();
    const t = (await page.getByTestId("tableau").boundingBox())!;
    expect(t.width).toBeGreaterThan(width * 0.95);
    expect(t.height).toBeGreaterThan(height * 0.35);
    for (const b of ["Put them forward", "The desk", /^Coffee/, /^The club/, /^The board/]) await dedans(b);
    await expect(pile(page).getByRole("button", { name: titre(en, "D4") })).toBeVisible();
    expect((await large())[0]).toBeLessThanOrEqual(width);
    expect((await large())[1]).toBeLessThanOrEqual(height);
  });

test("on passe du club au tableau d'un clic ou d'une touche, et la partie reprend au club", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const plan = page.getByRole("button", { name: "Search: The main room" });
  await expect(plan).toBeVisible();
  await page.keyboard.press("2");
  await expect(page.getByTestId("tableau")).toBeVisible();
  await expect(plan).toBeHidden();
  await expect(page.getByRole("button", { name: /^The board/ })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("1");
  await expect(plan).toBeVisible();
  await page.getByRole("button", { name: /^The board/ }).click();
  await expect(pile(page)).toBeVisible();

  // Ecrire un chiffre dans le carnet ne change pas d'ecran.
  await page.getByRole("button", { name: "The notebook" }).click();
  await page.getByRole("dialog", { name: "The notebook" }).getByRole("textbox").fill("");
  await page.keyboard.type("11:05");
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("tableau")).toBeVisible();
});

test("sur un clavier francais, les touches 1 et 2 marchent sans majuscule", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  // Un clavier AZERTY : la touche du 2 ecrit « e accent aigu », celle du 1 « et commercial ».
  const toucher = (key: string, code: string) =>
    page.evaluate((k) => void window.dispatchEvent(new KeyboardEvent("keydown", k)), { key, code });
  await toucher("\u00e9", "Digit2");
  await expect(page.getByTestId("tableau")).toBeVisible();
  await toucher("&", "Digit1");
  await expect(page.getByTestId("tableau")).toBeHidden();
});

test("de retour au club, le tableau cache ne prend ni les clics ni le clavier", async ({ page }) => {
  // Des cartes partout, la ou sont les pieces du club.
  const ids = ["D1", "D2", "D3", "D4", "D5", "D6", "D7", "D8"];
  await poser(page, AVANCE, { tableau: Object.fromEntries(ids.map((id, i) => [id, { x: (i % 4) * 210, y: Math.floor(i / 4) * 300 }])) });
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await expect(noeud(page, "D1")).toBeVisible();
  await auClub(page);
  for (const l of en.lieux.filter((x: { id: string }) => x.id !== "regie"))
    await page.getByRole("button", { name: `Search: ${l.nom}` }).click({ trial: true, timeout: 2000 });
  await page.getByRole("button", { name: "Question: Sam" }).focus();
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement!.closest('[data-testid="tableau"]'))).toBeNull();
  }
});

test("viser un suspect allume la piece ou il se tient, et dit laquelle", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: /^Question: Victor Moretti/ }).hover();
  await expect(page.getByRole("button", { name: "Search: Victor's office" })).toHaveAttribute("data-vise", "true");
  await expect(page.getByRole("button", { name: "Search: The main room" })).toHaveAttribute("data-vise", "false");
  await expect(page.getByTestId("fiche")).toContainText("Victor's office");
  await expect(page.getByTestId("fiche")).toContainText("He owns the walls, the glasses and the debts.");
  await page.getByRole("button", { name: "Search: The main room" }).hover();
  await expect(page.getByTestId("fiche")).toContainText("0 / 7 found");
});

test("un fil passe par-dessus les cartes, et n'empeche pas de les ouvrir", async ({ page }) => {
  // D1 est pile entre les deux cartes que relie le fil.
  const f = fil(1);
  await poser(page, AVANCE, {
    fils: [f],
    tableau: { [f.de]: { x: 0, y: 100 }, D1: { x: 260, y: 20 }, [f.vers]: { x: 540, y: 100 } },
  });
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  const trait = page.locator(".react-flow__edge path").last();
  await expect(trait).toBeAttached();
  // Des points du fil au-dessus de D1, loin de l'etiquette. Plusieurs : il est en pointilles, et un trou ne se touche pas.
  const points = await trait.evaluate((c: SVGPathElement) =>
    Array.from({ length: 12 }, (_, i) => {
      const { x, y } = c.getPointAtLength(c.getTotalLength() * 0.4 + i * 2);
      const m = c.getScreenCTM()!;
      return { x: m.a * x + m.e, y: m.d * y + m.f };
    }),
  );
  const p = points[0];
  const d1 = (await noeud(page, "D1").boundingBox())!;
  expect(p.x > d1.x && p.x < d1.x + d1.width && p.y > d1.y && p.y < d1.y + d1.height, "le fil croise la carte").toBe(true);
  // On rend le fil touchable, le temps de voir ce qui est au-dessus.
  const dessus = await page.evaluate((ps) => {
    const style = document.createElement("style");
    style.textContent = ".react-flow__edge path { pointer-events: stroke !important }";
    document.head.append(style);
    const touche = ps.some(({ x, y }) => document.elementFromPoint(x, y)!.closest(".react-flow__edge") !== null);
    style.remove();
    return touche;
  }, points);
  expect(dessus).toBe(true);

  // Cliquer la ou le fil croise la carte ouvre la carte, et le fil reste.
  await page.mouse.click(p.x, p.y);
  await expect(page.getByRole("dialog", { name: titre(en, "D1") })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".react-flow__edge")).toHaveCount(1);
  // Son etiquette, elle, le retire.
  await etiquette(page, "The time").click();
  await expect(page.locator(".react-flow__edge")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Threads ready: 0 / 3" })).toBeVisible();
});

/** Ouvre D2 et pose D1 a cote. */
async function comparer(page: Page) {
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await pile(page)
    .getByRole("button", { name: titre(en, "D2") })
    .click();
  const lecture = page.getByRole("dialog", { name: titre(en, "D2") });
  await lecture.getByRole("button", { name: "Compare with…" }).click();
  await lecture.getByRole("button", { name: titre(en, "D1"), exact: true }).click();
  const cote = (id: string) => lecture.getByRole("article", { name: titre(en, id) });
  for (const id of ["D1", "D2"])
    await expect
      .poll(() =>
        cote(id)
          .locator("img")
          .evaluate((x: HTMLImageElement) => x.naturalWidth),
      )
      .toBeGreaterThan(500);
  return { lecture, cote };
}

test("deux documents cote a cote, et le fil se tire entre les deux", async ({ page }) => {
  const { lecture, cote } = await comparer(page);
  const [a, b] = [(await cote("D2").boundingBox())!, (await cote("D1").boundingBox())!];
  expect(a.x + a.width).toBeLessThanOrEqual(b.x);
  for (const c of [a, b]) {
    expect(c.width).toBeGreaterThan(500);
    expect(c.height).toBeGreaterThan(600);
  }
  // On agrandit l'un sans toucher a l'autre, et il se fait defiler.
  const feuille = cote("D2").locator("img");
  const avant = (await feuille.boundingBox())!.width;
  await cote("D2").getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(async () => (await feuille.boundingBox())!.width).toBeGreaterThan(avant * 1.5);
  expect((await cote("D2").boundingBox())!.width).toBeCloseTo(a.width, 0);
  expect((await cote("D1").boundingBox())!.width).toBeCloseTo(b.width, 0);
  await cote("D2").getByRole("button", { name: "Zoom out" }).click();

  // Aucune des deux n'etait au tableau : le fil les y met.
  await lecture.getByRole("button", { name: "Pull a thread between them" }).click();
  await page.getByRole("radio", { name: "The time" }).check();
  await page.getByRole("button", { name: "Pin the thread" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  for (const id of ["D1", "D2"]) await expect(noeud(page, id)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Threads ready: 1 / 3" })).toBeVisible();

  // Le meme fil, une deuxieme fois : on le dit sur place, et on reste devant les cartes.
  await noeud(page, "D2").click();
  await lecture.getByRole("button", { name: "Compare with…" }).click();
  await lecture.getByRole("button", { name: titre(en, "D1"), exact: true }).click();
  await lecture.getByRole("button", { name: "Pull a thread between them" }).click();
  await expect(lecture.getByRole("alert")).toHaveText("You already pulled that thread.");
});

test("sur un telephone, les deux documents se lisent l'un au-dessus de l'autre", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { lecture, cote } = await comparer(page);
  const [a, b] = [(await cote("D2").boundingBox())!, (await cote("D1").boundingBox())!];
  expect(a.y + a.height).toBeLessThanOrEqual(b.y);
  for (const c of [a, b]) expect(c.height).toBeGreaterThan(250);
  await expect(lecture.getByRole("button", { name: "Pull a thread between them" })).toBeInViewport(DEDANS);
});

test("le cafe : la tasse dit ce qu'il reste, et garde ce qu'il a dit", async ({ page }) => {
  await poser(page, AVANCE);
  await page.goto("/");
  await entrer(page);
  const cafe = page.getByRole("dialog", { name: "Coffee" });
  await page.getByRole("button", { name: "Coffee (3 sips left)" }).click();
  await expect(cafe).toContainText("costs you a point");
  await cafe.getByRole("button", { name: "Take a sip" }).click();
  await expect(cafe.getByRole("listitem")).toHaveCount(1);
  const indice = await cafe.getByRole("listitem").innerText();
  await page.keyboard.press("Escape");

  // La tasse du bureau est la meme.
  await page.getByRole("button", { name: "The desk" }).click();
  await bureau(page).getByRole("button", { name: "Coffee" }).click();
  await expect(cafe.getByRole("listitem")).toHaveText(indice);
  await expect(cafe).toContainText("2 sips left");
});

test("recommencer est dans les reglages, et seulement si l'enquete a commence", async ({ page }) => {
  await page.goto("/");
  const reglages = page.getByRole("dialog", { name: "Settings" });
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  await expect(reglages.getByRole("button", { name: "Start the case over" })).toHaveCount(0);
  await page.keyboard.press("Escape");
  await poser(page, [{ type: "ramasser", lieu: "ruelle", rang: 0 }]);
  await page.goto("/");
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  page.on("dialog", (d) => d.accept());
  await reglages.getByRole("button", { name: "Start the case over" }).click();
  await expect(page.getByRole("dialog", { name: "The Captain's letter" })).toBeVisible();
  await page.getByRole("button", { name: "To work" }).click();
  await expect(page.getByRole("button", { name: "Search: The back alley", exact: true })).toBeVisible();
});

test("la main : on trie ses cartes par genre, on la baisse pour voir le tableau, la derniere trouvee est devant", async ({ page }) => {
  await poser(page, [{ type: "ramasser", lieu: "ruelle", rang: 0 }]);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  const cartes = pile(page).getByRole("list").getByRole("button");
  await expect(cartes.first()).toContainText(titre(en, "I7"));
  const avant = await cartes.count();
  await pile(page).getByRole("button", { name: "Clues 1" }).click();
  await expect(cartes).toHaveCount(1);
  await pile(page)
    .getByRole("button", { name: `All ${avant}` })
    .click();
  await expect(cartes).toHaveCount(avant);

  const haut = async () => (await page.getByTestId("tableau").boundingBox())!.height;
  const h = await haut();
  const main = pile(page).getByRole("button", { name: /^Your cards/ });
  await expect(main).toHaveAttribute("aria-expanded", "true");
  await main.click();
  await expect(main).toHaveAttribute("aria-expanded", "false");
  await expect(cartes).toHaveCount(0);
  expect(await haut()).toBeGreaterThan(h);
  await main.click();
  await expect(cartes).toHaveCount(avant);
});

test("accuser : chaque piece se reconnait a son image", async ({ page }) => {
  await presqueFini(page);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Name the killer" }).click();
  const scene = page.getByRole("dialog", { name: "Name the killer" });
  await scene.getByRole("button", { name: /^Sam/ }).click();
  for (const id of ["D3", "I3", "T5"]) {
    const image = scene.getByRole("button", { name: titre(en, id), exact: true }).locator("img");
    await expect.poll(() => image.evaluate((x: HTMLImageElement) => x.naturalWidth)).toBeGreaterThan(50);
  }
});

test("l'affaire close, le dossier du bureau l'est aussi", async ({ page }) => {
  await presqueFini(page);
  await page.goto("/");
  await expect(bureau(page).getByTestId("clos")).toHaveCount(0);
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Name the killer" }).click();
  await accuser(page, "Sam", ["I3", "I10", "D11"]);
  await expect(page.getByRole("dialog", { name: "The end" })).toBeVisible();
  await page.reload();
  await expect(bureau(page).getByTestId("clos")).toBeVisible();
  // Plus de cafe, plus de fils : il reste le rapport.
  await expect(bureau(page).getByRole("button", { name: "Coffee" })).toHaveCount(0);
  await entrer(page);
  await expect(page.getByRole("button", { name: /^Coffee/ })).toHaveCount(0);
});

test("l'affaire close, tout le tableau se voit d'un coup, meme sur un telephone couche", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  const accusation = { type: "accuser", qui: "sam", arme: "I3", ruse: "I10", mobile: "D11" };
  await poser(page, [...JUSQU_A_LA_REGIE, trio(5, 6, 9), accusation]);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Fit View" }).click();
  await expect(async () => {
    const t = (await page.getByTestId("tableau").boundingBox())!;
    const cartes = await page.locator(".react-flow__node").all();
    // Les neuf fils prouves, et les deux visages au-dessus.
    expect(cartes.length).toBeGreaterThan(15);
    for (const carte of cartes) {
      const c = (await carte.boundingBox())!;
      expect(c.y).toBeGreaterThanOrEqual(t.y);
      expect(c.y + c.height).toBeLessThanOrEqual(t.y + t.height);
    }
  }).toPass({ timeout: 5000 });
});

test("le bandeau attend qu'on puisse le lire, puis s'efface, meme sans les mouvements", async ({ page }) => {
  await page.clock.install();
  // Une partie que le serveur ne sait plus lire : il faut dire au joueur pourquoi il repart de zero.
  await page.addInitScript(() => localStorage.setItem("case39-sauvegarde", JSON.stringify("v1.vieille.partie")));
  await page.goto("/");
  await expect(bureau(page)).toBeVisible();
  await page.clock.fastForward(30_000);
  await entrer(page);
  const bandeau = page.getByRole("status").filter({ hasText: "A new one starts." });
  await expect(bandeau).toBeVisible();
  await page.clock.fastForward(8_000);
  await expect(bandeau).toBeVisible();
  await page.clock.fastForward(5_000);
  await expect(bandeau).toHaveCount(0);
});

test("le couloir se note dans la nuit, dans les deux langues", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "The night" }).click();
  const nuit = page.getByRole("dialog", { name: "The night, minute by minute" });
  await nuit.getByLabel("Hallway", { exact: true }).check();
  const c = nuit.getByRole("button", { name: /^Miles K\., 11:00 :/ });
  await c.click();
  await expect(c).toHaveAccessibleName(/Hallway\. In pencil/);
  await page.reload();
  await entrer(page);
  await page.getByRole("button", { name: "The night" }).click();
  await expect(c).toHaveAccessibleName(/Hallway\. In pencil/);
});

test("en francais, tout tient aussi sur un petit telephone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.addInitScript(() => localStorage.setItem("case39-langue", JSON.stringify("fr")));
  await poser(page, AVANCE, { fils: [1, 2, 4].map(fil) });
  await page.goto("/");
  await entrer(page);
  for (const b of ["Le bureau", "Le carnet", "La nuit", /^Le café/, /^Le club/, /^Le tableau/])
    await expect(page.getByRole("button", { name: b, exact: typeof b === "string" })).toBeInViewport(DEDANS);
  for (const l of fr.lieux) await expect(page.getByRole("button", { name: `Fouiller : ${l.nom}` })).toBeInViewport(DEDANS);
  await page.getByRole("button", { name: /^Le tableau/ }).click();
  await expect(page.getByRole("button", { name: "Les proposer" })).toBeInViewport(DEDANS);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test.describe("avec les mouvements", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("un trio refuse : tous les fils tremblent pareil, et rien ne dit lequel cloche", async ({ page }) => {
    const fils = [fil(1), fil(2), { de: "D4", vers: "I6", raison: "lieu" }];
    const cartes = fils.flatMap((f) => [f.de, f.vers]);
    await poser(page, AVANCE, { fils, tableau: Object.fromEntries(cartes.map((id, i) => [id, { x: (i % 3) * 260, y: i < 3 ? 0 : 320 }])) });
    await page.goto("/");
    await entrer(page);
    await auTableau(page);
    await page.getByRole("button", { name: "Put them forward" }).click();
    const verdict = page.getByTestId("verdict");
    // En lettres decoupees, mot par mot : on s'y fie a la reponse, le bandeau dit la phrase.
    await expect(verdict).toHaveAttribute("data-tient", "false");
    const traits = await page.locator(".react-flow__edge").evaluateAll((e) =>
      e.map((x) => {
        const s = getComputedStyle(x.querySelector("g, path")!);
        return [s.animationName, s.stroke, s.animationDelay].join();
      }),
    );
    expect(traits).toHaveLength(3);
    expect(traits[0]).toContain("trembler");
    expect(new Set(traits).size).toBe(1);
    await expect(verdict).toHaveCount(0);
    await expect(page.getByRole("status")).toContainText("It doesn't hold.");
    await expect(page.getByRole("heading", { name: "Threads ready: 3 / 3" })).toBeVisible();
  });

  test("un trio qui tient : on l'annonce, puis les trouvailles arrivent", async ({ page }) => {
    await poser(page, AVANCE, { fils: [1, 2, 4].map(fil) });
    await page.goto("/");
    await entrer(page);
    await auTableau(page);
    await page.getByRole("button", { name: "Put them forward" }).click();
    await expect(page.getByTestId("verdict")).toHaveAttribute("data-tient", "true");
    await expect(page.getByRole("dialog", { name: "What you found" })).toHaveCount(0);
    await expect(page.getByRole("dialog", { name: "What you found" })).toBeVisible();
    await expect(page.getByTestId("verdict")).toHaveCount(0);
  });

  test("le dernier trio : ouvrir le carnet pendant la reponse ne fait pas perdre le defi", async ({ page }) => {
    await presqueFini(page);
    await page.goto("/");
    await entrer(page);
    await auTableau(page);
    await page.getByRole("button", { name: "Put them forward" }).click();
    await expect(page.getByTestId("verdict")).toHaveAttribute("data-tient", "true");
    await page.getByRole("button", { name: "The notebook" }).click();
    await ranger(page);
    await expect(page.getByRole("dialog")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "One more thing" })).toBeVisible();
  });
});

test("la regie ouverte, on revient au club : elle n'est plus fermee sur le plan", async ({ page }) => {
  await poser(page, JUSQU_A_LA_REGIE.slice(0, -1));
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await auClub(page);
  await expect(page.getByRole("button", { name: "Search: The control booth", exact: true })).toBeVisible();
});
