/** Jusqu'au bout : le dernier trio, l'accusation, la confrontation et le rapport. */
import { expect, test, type Page } from "@playwright/test";
import { accuser, cadree, en, entrer, fouiller, noeud, presqueFini, punaiser, ranger, titre } from "./outils";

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
  ]) {
    await avancer(page);
    if (replique) await expect(fin.getByRole("button", { name: `Miles K. : ${replique[0]}` })).toBeVisible();
  }
  await expect(fin.getByRole("listitem")).toHaveText(["I3", "I10", "D11"].map((id) => titre(en, id)));
  await avancer(page);
  await expect(fin).toContainText("This time, somebody asked.");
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
  await expect(page.getByRole("heading", { name: "The case is closed." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Take a sip" })).toHaveCount(0);
  await page.getByRole("button", { name: "Read the report" }).click();
  await expect(fin).toContainText("12 / 12");
});

test("toute l'enquete a l'ecran, de la lettre au rapport, avec un refus et une gorgee de cafe", async ({ page }) => {
  test.setTimeout(90_000);
  const etat = page.getByRole("status");
  const raisons = { heure: "The time", lieu: "The place", objet: "The object" };

  /** Tend un fil depuis la lecture d'une carte, comme au clavier : ou qu'elle soit sur le tableau. */
  const tendre = async (de: string, vers: string, raison: keyof typeof raisons) => {
    for (const id of [de, vers]) if ((await noeud(page, id).count()) === 0) await punaiser(page, id);
    await noeud(page, de).getByRole("button", { name: "Read" }).focus();
    await page.keyboard.press("Enter");
    await page.getByLabel("Pull a thread to…").selectOption(vers);
    await page.getByRole("button", { name: "Pull", exact: true }).click();
    await page.getByLabel(raisons[raison]).check();
    await page.getByRole("button", { name: "Pin the thread" }).click();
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
  for (const qui of ["Sam", "Victor Moretti", "Clara Bell", "Miles K."]) {
    await page.getByRole("button", { name: `Question: ${qui}` }).click();
    await page.getByRole("dialog", { name: qui }).getByRole("button", { name: "Leave" }).click();
  }

  // Un trio dont un fil est faux : le premier refus est offert, et les fils restent.
  await tendre("D1", "D2", "lieu");
  await trio(1, 2);
  await expect(etat).toContainText("The first one's on the house.");
  await page.getByRole("button", { name: "Remove this thread" }).first().click();
  await tendre(en.liens[2].a, en.liens[2].b[0], en.liens[2].raison);
  await page.getByRole("button", { name: "Put them forward" }).click();
  await expect(etat).toContainText("All three hold.");
  await ranger(page);
  await page.getByRole("button", { name: "Take a sip" }).click();
  await expect(page.getByText("Penalties: 1")).toBeVisible();

  // Le deuxieme trio ouvre la regie ; sans elle, pas de fin.
  await expect(page.getByRole("button", { name: "Search: The control booth (locked)" })).toBeAttached();
  await trio(4, 7, 8);
  await expect(etat).toContainText("Now open: The control booth.");
  await ranger(page);
  await fouiller(page, "The control booth");
  await expect(etat).toContainText(titre(en, "D11"));
  await trio(5, 6, 9);
  await ranger(page);

  // Les neuf liens sont au mur : un fil de plus n'est pas « un fil de trop », il n'y a plus rien a prouver.
  await expect(page.getByRole("dialog", { name: "One more thing" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await noeud(page, "D1").getByRole("button", { name: "Read" }).focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("Pull a thread to…").selectOption("D2");
  await page.getByRole("button", { name: "Pull", exact: true }).click();
  await expect(etat).toHaveText("It's all on the board. Now, who?");

  await page.getByRole("button", { name: "Name the killer" }).click();
  await accuser(page, "Miles K.", ["D2", "X5", "X9"]);

  const fin = page.getByRole("dialog", { name: "The end" });
  while (!(await fin.getByRole("button", { name: "The report" }).isVisible())) {
    await page.keyboard.press("Enter");
    await page.waitForTimeout(30);
  }
  await fin.getByRole("button", { name: "The report" }).click();
  await expect(fin).toContainText("11 / 12");
});

test("accuser la mauvaise personne : un dementi, et la fin ratee", async ({ page }) => {
  await presqueFini(page);
  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "Name the killer" }).click();
  await accuser(page, "Clara Bell", ["I3", "I10", "D11"]);
  const fin = page.getByRole("dialog", { name: "The end" });
  await avancer(page);
  await expect(fin.getByRole("button", { name: /^Clara Bell : At 10:53 I was on that stool/ })).toBeVisible();
  await avancer(page);
  await expect(fin).toContainText("He looks at his hands.");
  await fin.getByRole("button", { name: "The report" }).click();
  await expect(fin).toContainText("8 / 12");
  await expect(fin).toContainText("Wrong call");
});
