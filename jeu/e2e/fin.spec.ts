/** Jusqu'au bout : le dernier trio, l'accusation, la confrontation et le rapport. */
import { expect, test, type Page } from "@playwright/test";
import {
  accuser,
  auClub,
  auTableau,
  cadree,
  CLOSE,
  en,
  entrer,
  fouiller,
  interroger,
  JUSQU_A_LA_REGIE,
  lire,
  noeud,
  poser,
  presqueFini,
  punaiser,
  ranger,
  relier,
  tendre as tendreFil,
  titre,
} from "./outils";

/** Tourne la page une fois la replique finie : avant, Entree la finirait au lieu d'avancer. */
async function avancer(page: Page) {
  await expect(page.locator('[data-fini="true"]')).toBeVisible();
  await page.keyboard.press("Enter");
}

test("la fin : le defi, la confrontation piece par piece, la note, et le trait rouge", async ({ page }) => {
  const reponses: string[] = [];
  page.on("response", async (r) => {
    if (r.url().includes("/api/partie")) reponses.push(await r.text());
  });
  await presqueFini(page);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Put them forward" }).click();
  await ranger(page);

  // Tout est trouve : le defi au lecteur. Toujours rien de la solution dans ce que le navigateur a recu.
  const defi = page.getByRole("dialog", { name: "One more thing" });
  await expect(defi).toContainText("You only get to say it once.");
  for (const r of reponses)
    for (const s of [en.verite.resume, en.verite.confrontation.ouverture]) expect(r).not.toContain(JSON.stringify(s).slice(1, 50));
  await defi.getByRole("button", { name: "Name the killer" }).click();
  await accuser(page, "Miles K.", ["I3", "I10", "D11"]);

  const fin = page.getByRole("dialog", { name: "The end" });
  const { coupable, ouverture } = en.verite.confrontation;
  await expect(fin.getByRole("button", { name: `Inspector : ${ouverture}` })).toBeVisible();
  for (const replique of [
    coupable.accueil,
    null,
    coupable.arme.juste,
    null,
    coupable.ruse.juste,
    null,
    coupable.mobile.juste,
    coupable.aveu,
    en.verite.duel.annonce,
  ]) {
    await avancer(page);
    if (replique) await expect(fin.getByRole("button", { name: `Miles K. : ${replique[0]}` })).toBeVisible();
  }
  await expect(fin.getByRole("listitem")).toHaveText(["I3", "I10", "D11"].map((id) => titre(en, id)));
  await avancer(page);

  // Il degaine. A cote, rien n'est perdu ; a la main, il vivra. La suite n'arrive du serveur qu'apres le tir.
  // Rien ne previent : avant le clic, l'ecran ne parle ni d'arme ni de tir.
  const duel = fin.getByTestId("duel");
  await expect(duel).toContainText(en.verite.duel.geste);
  await expect(fin).not.toContainText(/gun|shoot|bullet|ready|duel/i);
  await expect(duel.getByRole("button")).toHaveText(["Next"]);
  const suites = Object.entries(en.verite.fins as Record<string, { epilogue: string[] }>).map(([, f]) => f.epilogue[0]);
  for (const r of reponses) for (const s of suites) expect(r).not.toContain(JSON.stringify(s).slice(1, 40));
  await duel.getByRole("button", { name: "Next" }).click();
  await expect(duel).toHaveAttribute("data-temps", "vise");
  const cadre = (await duel.getByRole("button", { name: "Head" }).boundingBox())!;
  await page.mouse.click(cadre.x - 120, cadre.y + 10);
  await expect(duel).toHaveAttribute("data-temps", "vise");
  await duel.getByRole("button", { name: "Hand" }).click();
  await expect(duel).toContainText(en.verite.duel.apres.main);
  await duel.getByRole("button", { name: "Next" }).click();

  // La prison, plan par plan, puis l'epilogue de cette fin-la.
  const film = fin.getByTestId("cinema");
  for (const [, , legende] of en.verite.fins.main.plans) {
    await expect(film).toContainText(legende);
    await film.getByRole("button", { name: "Next" }).click();
  }
  await expect(fin).toContainText(en.verite.fins.main.epilogue[0]);
  await expect(fin).toContainText("The K. is for Kettleborough");
  await fin.getByRole("button", { name: "The report" }).click();
  await expect(fin.getByRole("heading", { name: /^The Last Note/ })).toBeInViewport();
  await expect(fin).toContainText("12 / 12");
  await expect(fin.getByText("CAPTAIN", { exact: true })).toBeAttached();
  await fin.getByRole("button", { name: "See the board" }).click();

  // Sur le tableau : la victime, l'assassin, et le trait entre eux.
  await expect(page.locator(".react-flow__node-visage")).toHaveCount(2);
  await expect(page.locator('.react-flow__edge[data-id="fin"]')).toBeAttached();
  for (const n of await page.locator(".react-flow__node-visage").all()) await cadree(page, n);

  // Rechargee, l'affaire reste close, et le rapport se relit.
  await page.reload();
  await entrer(page);
  await auTableau(page);
  await expect(page.getByRole("heading", { name: "The case is closed." })).toBeVisible();
  await page.getByRole("button", { name: "Read the report" }).click();
  await expect(fin).toContainText("12 / 12");
});

test("rejouer la confrontation, c'est rejouer le duel : une autre balle, une autre fin, la meme note", async ({ page }) => {
  await poser(page, CLOSE);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  const fin = page.getByRole("dialog", { name: "The end" });
  await fin.getByRole("button", { name: "Play the confrontation again" }).click();
  const duel = fin.getByTestId("duel");
  // Au doigt, n'importe ou sur l'ecran : la boite change de cote a chaque replique.
  await expect(async () => {
    await page.mouse.click(700, 30);
    await expect(duel).toBeVisible({ timeout: 100 });
  }).toPass();
  // L'ancienne fin ne se lit pas avant d'avoir tire.
  await expect(duel).toHaveAttribute("data-temps", "attend");
  await expect(duel).not.toContainText(en.verite.duel.apres.main);
  await duel.getByRole("button", { name: "Next" }).click();
  await duel.getByRole("button", { name: "Leg" }).click();
  await expect(duel).toContainText(en.verite.duel.apres.jambe);
  await duel.getByRole("button", { name: "Next" }).click();
  await expect(fin.getByTestId("cinema")).toContainText(en.verite.fins.jambe.plans[0][2]);
  await fin.getByRole("button", { name: "Skip" }).click();
  await expect(fin).toContainText(en.verite.fins.jambe.epilogue[0]);
  await fin.getByRole("button", { name: "The report" }).click();
  await expect(fin).toContainText("12 / 12");
});

test("trop tard, il tire le premier ; et qui part avant la fin du duel y revient", async ({ page }) => {
  await page.clock.install();
  await poser(page, [...JUSQU_A_LA_REGIE, { type: "accuser", qui: "miles", arme: "I3", ruse: "I10", mobile: "D11" }]);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  const fin = page.getByRole("dialog", { name: "The end" });
  const duel = fin.getByTestId("duel");
  await expect(async () => {
    await page.keyboard.press("Enter");
    await expect(duel).toBeVisible({ timeout: 100 });
  }).toPass();
  await duel.getByRole("button", { name: "Next" }).click();
  await expect(duel.getByRole("button", { name: "Head" })).toBeVisible();
  await page.clock.fastForward(20_000);
  await expect(duel).toContainText(en.verite.duel.apres.tard);
  // Rechargee : le coup est parti, on ne le rejoue pas.
  await page.reload();
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await expect(fin.getByRole("heading", { name: /^The Last Note/ })).toBeVisible();
});

test("toute l'enquete a l'ecran, de la lettre au rapport, avec un refus et une gorgee de cafe", async ({ page }) => {
  test.setTimeout(90_000);
  const etat = page.getByRole("status");
  const raisons = { heure: "The time", lieu: "The place", objet: "The object" };

  /** Tend un fil en posant les deux cartes cote a cote. */
  const tendre = async (de: string, vers: string, raison: keyof typeof raisons) => {
    for (const id of [de, vers]) if ((await noeud(page, id).count()) === 0) await punaiser(page, id);
    await relier(await lire(page, de), vers);
    await tendreFil(page, raisons[raison]);
  };
  const trio = async (...numeros: number[]) => {
    for (const n of numeros) {
      const l = en.liens.find((x: { n: number }) => x.n === n);
      await tendre(l.a, l.b[0], l.raison);
    }
    await page.getByRole("button", { name: "Put them forward" }).click();
  };

  await page.goto("/");
  await entrer(page);
  for (const lieu of ["The main room", "Arthur's dressing room", "The back alley", "Victor's office"]) {
    await fouiller(page, lieu);
    await expect(page.getByRole("button", { name: `Search: ${lieu} (done)` })).toBeAttached();
  }
  for (const qui of ["Sam", "Victor Moretti", "Clara Bell", "Miles K."]) await interroger(page, qui);

  // Un trio dont un fil est faux : le premier refus est offert, et les fils restent.
  await tendre("D4", "I6", "lieu");
  await trio(1, 2);
  await expect(etat).toContainText("The first one's on the house.");
  await page.getByTestId("tableau").getByRole("button", { name: "Remove this thread: The place" }).first().click();
  await tendre(en.liens[2].a, en.liens[2].b[0], en.liens[2].raison);
  await page.getByRole("button", { name: "Put them forward" }).click();
  await expect(etat).toContainText("All three hold.");
  await ranger(page);
  await page.getByRole("button", { name: /^Coffee/ }).click();
  await page.getByRole("button", { name: "Take a sip" }).click();
  await expect(page.getByText("2 sips left")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("Penalties: 1")).toBeVisible();

  // Le deuxieme trio ouvre la regie ; sans elle, pas de fin.
  await auClub(page);
  await expect(page.getByRole("button", { name: "Search: The control booth (locked)" })).toBeVisible();
  await trio(4, 7, 8);
  await expect(etat).toContainText("Now open: The control booth.");
  await ranger(page);
  // Une porte vient de s'ouvrir : un petit film le dit, et propose d'y aller.
  const porte = page.getByRole("dialog", { name: "A door opens" });
  const [cle, lampe] = en.lieux.find((l: { id: string }) => l.id === "regie").annonce;
  await expect(porte).toContainText(cle);
  await porte.getByRole("button", { name: "Next" }).click();
  await expect(porte).toContainText(lampe);
  await expect(porte).toContainText("The control booth");
  // A cote des boutons, un clic ne choisit pas a sa place.
  await page.mouse.click(700, 200);
  await expect(porte).toBeVisible();
  await porte.getByRole("button", { name: "Go in" }).click();
  const regie = page.getByRole("dialog", { name: "The control booth" });
  await expect(regie).toBeVisible();
  await regie.getByRole("button", { name: "Exit" }).click();
  await expect(regie).toHaveCount(0);
  await fouiller(page, "The control booth");
  await expect(etat).toContainText(titre(en, "D12"));
  await trio(5, 6, 9);
  await ranger(page);

  // Les neuf liens sont au mur : un fil de plus n'est pas « un fil de trop », il n'y a plus rien a prouver.
  await expect(page.getByRole("dialog", { name: "One more thing" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const d1 = await lire(page, "D1");
  await relier(d1, "D2");
  await expect(d1.getByRole("alert")).toHaveText("It's all on the board. Now, who?");
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Name the killer" }).click();
  await accuser(page, "Miles K.", ["D2", "X5", "X9"]);

  const fin = page.getByRole("dialog", { name: "The end" });
  // Entree tourne toutes les pages ; devant l'arme, il faut viser : au clavier, 3, c'est la jambe.
  while (!(await fin.getByRole("button", { name: "The report" }).isVisible())) {
    await page.keyboard.press((await fin.locator('[data-temps="vise"]').count()) ? "3" : "Enter");
    await page.waitForTimeout(30);
  }
  await expect(fin).toContainText(en.verite.fins.jambe.epilogue[0]);
  await fin.getByRole("button", { name: "The report" }).click();
  await expect(fin).toContainText("11 / 12");
});

test("accuser la mauvaise personne : un dementi, et la fin ratee", async ({ page }) => {
  await presqueFini(page);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Name the killer" }).click();
  await accuser(page, "Clara Bell", ["I3", "I10", "D11"]);
  const fin = page.getByRole("dialog", { name: "The end" });
  await avancer(page);
  await expect(fin.getByRole("button", { name: /^Clara Bell : At 10:53 I was on that stool/ })).toBeVisible();
  await avancer(page);
  // Pas de duel : un innocent ne degaine pas. Il va en prison, et l'epilogue le dit.
  await expect(fin.getByTestId("cinema")).toContainText(en.verite.fins.clara.plans[0][2]);
  await expect(fin.getByTestId("duel")).toHaveCount(0);
  await fin.getByRole("button", { name: "Skip" }).click();
  await expect(fin).toContainText("I sent an innocent woman to prison.");
  await fin.getByRole("button", { name: "The report" }).click();
  await expect(fin).toContainText("8 / 12");
  await expect(fin).toContainText("Wrong call");
});
