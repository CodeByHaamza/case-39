import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { SECRET_E2E } from "../playwright.config";

/** Le test connait la solution ; le navigateur, lui, ne doit jamais la voir. */
const lireAffaire = (fichier: string) => JSON.parse(readFileSync(path.resolve(__dirname, "../../affaire", fichier), "utf8"));
const en = lireAffaire("the-last-note.json");
const fr = lireAffaire("fr/la-derniere-note.json");

type Paquet = { id: string; nom?: string; sujet?: string; texte?: string };
function titre(affaire: typeof en, id: string): string {
  const toutes: Paquet[] = [...affaire.indices, ...affaire.temoignages, ...affaire.confrontations, ...affaire.documents];
  const c = toutes.find((x) => x.id === id)!;
  return (c.nom ?? c.sujet)!;
}
const texte = (affaire: typeof en, id: string) => affaire.confrontations.find((c: Paquet) => c.id === id).texte as string;

/** La carte tient entiere dans le tableau, avec un peu de marge, et reste lisible : pas reduite dans un coin. */
async function cadree(page: Page, n: Locator) {
  await expect(async () => {
    const [c, t] = [(await n.boundingBox())!, (await page.getByTestId("tableau").boundingBox())!];
    expect(c.x).toBeGreaterThanOrEqual(t.x + 8);
    expect(c.y).toBeGreaterThanOrEqual(t.y + 8);
    expect(c.x + c.width).toBeLessThanOrEqual(t.x + t.width - 8);
    expect(c.y + c.height).toBeLessThanOrEqual(t.y + t.height - 8);
    expect(c.width).toBeGreaterThan(70);
  }).toPass({ timeout: 5000 });
}

const bureau = (page: Page) => page.getByRole("dialog", { name: /^(The desk|Le bureau)$/ });

/** Ouvre le jeu : le bureau, le dossier, et la lettre du capitaine si l'enquete commence. */
async function entrer(page: Page) {
  await bureau(page)
    .getByRole("button", { name: /^(Open the case|Continue|Continuer)$/ })
    .click();
  await expect(bureau(page)).toHaveCount(0);
  const auTravail = page.getByRole("button", { name: "To work" });
  if (await auTravail.isVisible()) await auTravail.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

const pile = (page: Page) => page.getByRole("region", { name: "Your cards" });
const noeud = (page: Page, id: string) => page.locator(`.react-flow__node[data-id="${id}"]`);

async function punaiser(page: Page, id: string) {
  await pile(page)
    .getByRole("button", { name: titre(en, id) })
    .click();
  await page.getByRole("button", { name: "Pin to the board" }).click();
  await expect(noeud(page, id)).toBeVisible();
}

async function tirer(page: Page, de: string, vers: string, raison: "The time" | "The place") {
  await noeud(page, de).click();
  await page.getByRole("button", { name: "Pull a thread from here" }).click();
  await noeud(page, vers).click();
  await page.getByLabel(raison).check();
  await page.getByLabel("In one sentence, for you alone:").fill("Ma phrase, qui ne part jamais au serveur.");
  await page.getByRole("button", { name: "Pin the thread" }).click();
}

test("une enquete, du premier trio au francais, sans rien laisser fuir", async ({ page }) => {
  const reponses: string[] = [];
  const envois: string[] = [];
  // Une violation de la Content-Security-Policy finit dans la console : il n'en faut aucune.
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("request", (r) => r.url().includes("/api/") && envois.push(r.postData() ?? ""));
  page.on("response", async (r) => {
    if (r.url().includes("/api/partie")) reponses.push(await r.text());
  });

  const accueil = await page.goto("/");
  expect(accueil!.headers()["content-security-policy"]).toContain("default-src 'self'");
  await entrer(page);

  // Au depart, aucune image de D11, et le texte de X9 n'est nulle part.
  const sauvegarde = await page.evaluate(() => JSON.parse(localStorage.getItem("case39-sauvegarde")!));
  const d11 = await page.request.post("/api/document", { data: { langue: "en", sauvegarde, id: "D11" } });
  expect(d11.status()).toBe(404);
  const d1 = await page.request.post("/api/document", { data: { langue: "en", sauvegarde, id: "D1" } });
  expect(d1.headers()["content-type"]).toBe("image/jpeg");

  for (const lieu of ["The main room", "Arthur's dressing room", "Victor's office"]) {
    await page.getByRole("button", { name: `Search: ${lieu}` }).click();
    await expect(page.getByRole("status")).toContainText("New:");
  }
  for (const qui of ["Sam", "Victor Moretti", "Clara Bell"]) {
    await page.getByRole("button", { name: `Question: ${qui}` }).click();
    await page.getByRole("dialog", { name: qui }).getByRole("button", { name: "Leave" }).click();
    await expect(page.getByRole("status")).toContainText("New:");
  }

  for (const id of ["T2", "D3", "T3", "I1", "T5", "I5"]) await punaiser(page, id);
  await tirer(page, "T2", "D3", "The time");
  await tirer(page, "T3", "I1", "The place");
  await tirer(page, "T5", "I5", "The place");
  await expect(page.getByRole("heading", { name: "Threads ready: 3 / 3" })).toBeVisible();

  await page.getByRole("button", { name: "Put them forward" }).click();
  await expect(page.getByRole("status")).toContainText("All three hold.");
  await expect(pile(page).getByRole("button", { name: titre(en, "X1") })).toBeVisible();
  await expect(page.getByText("Links: 3 / 9")).toBeVisible();

  // Rechargee, la partie est toujours la.
  await page.reload();
  await entrer(page);
  await expect(page.getByText("Links: 3 / 9")).toBeVisible();
  await expect(pile(page).getByRole("button", { name: titre(en, "X1") })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // En francais, les titres changent et la partie reste.
  await page.getByRole("button", { name: "Français" }).click();
  await expect(page.getByText("Liens : 3 / 9")).toBeVisible();
  await expect(page.getByRole("region", { name: "Tes cartes" }).getByRole("button", { name: titre(fr, "X1") })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");

  // Rien n'a fui : ni le texte de X9 dans la page ou les reponses, ni la phrase du joueur vers le serveur.
  const x9 = texte(en, "X9").slice(0, 60);
  await expect(page.locator("body")).not.toContainText(x9);
  for (const r of reponses) expect(r).not.toContain(x9);
  for (const e of envois) expect(e).not.toContain("Ma phrase");
  expect(erreurs).toEqual([]);
});

test("serveur injoignable au chargement : un bouton pour reessayer, et la partie revient", async ({ page }) => {
  await page.route("**/api/partie", (r) => r.abort());
  await page.goto("/");
  await expect(page.getByRole("status")).toHaveText("The line is dead. Try again.");
  await page.unroute("**/api/partie");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(bureau(page)).toBeVisible();
});

test("changer de langue pendant une fouille ne perd pas la fouille", async ({ page }) => {
  await page.goto("/");
  await entrer(page);

  // La fouille met du temps a revenir, et la langue encore plus : sa reponse arrive en dernier.
  await page.route("**/api/partie", async (route) => {
    const corps = route.request().postDataJSON();
    const attente = corps?.action?.type === "fouiller" ? 800 : 2000;
    await new Promise((ok) => setTimeout(ok, attente));
    await route.continue();
  });
  await page.getByRole("button", { name: "Search: The main room" }).click();
  await page
    .getByRole("button", { name: "Français" })
    .click({ timeout: 1000 })
    .catch(() => {});
  await page.waitForTimeout(3000);
  await page.unrouteAll();

  await page.reload();
  await entrer(page);
  await expect(
    page.getByRole("region", { name: /Your cards|Tes cartes/ }).getByRole("button", { name: /The coat check|Le vestiaire/ }),
  ).toBeVisible();
});

test("une sauvegarde d'une autre version de l'affaire : un message, et une nouvelle enquete", async ({ page }) => {
  test.skip(Boolean(process.env.E2E_URL), "il faut connaitre le secret du serveur pour signer");
  const payload = Buffer.from(JSON.stringify({ affaire: 1, empreinte: "ffffffffffffffff", actions: [] })).toString("base64url");
  const signee = `v1.${payload}.${createHmac("sha256", SECRET_E2E).update(`v1.${payload}`).digest("base64url")}`;
  await page.addInitScript((s) => {
    if (!sessionStorage.getItem("pose")) {
      localStorage.setItem("case39-sauvegarde", JSON.stringify(s));
      sessionStorage.setItem("pose", "1");
    }
  }, signee);
  await page.goto("/");
  await expect(page.getByRole("dialog")).toBeVisible();
  await entrer(page);
  await expect(page.getByRole("status")).toContainText("The case file changed since your last visit.");
});

test("face a Clara : la perle change son visage, et donne de quoi la presser", async ({ page }) => {
  await page.goto("/");
  await entrer(page);
  const clara = page.getByRole("dialog", { name: "Clara Bell" });
  const perle = clara.getByRole("button", { name: "You're missing a pearl." });
  const visage = clara.locator('[data-qui="clara"]');

  // Sans indice, elle parle des masques, et rien ne permet de la presser.
  await page.getByRole("button", { name: "Question: Clara Bell" }).click();
  await expect(clara.getByRole("button", { name: /Everybody wears a mask in here/ })).toBeVisible();
  await expect(clara.getByRole("button", { name: "Did you love him?" })).toBeVisible();
  await expect(perle).toHaveCount(0);
  await expect(visage).toHaveAttribute("data-humeur", "a");
  await page.keyboard.press("Escape");
  await expect(clara).toHaveCount(0);

  // Une porte fermee le dit.
  await page.getByRole("button", { name: "Search: The control booth (locked)" }).hover();
  await expect(page.getByText("A small door next to the dressing room.")).toBeVisible();

  // Avec la perle, son visage change, et une question s'ajoute. Elle a du nouveau : la pastille le dit.
  await page.getByRole("button", { name: "Search: Arthur's dressing room" }).click();
  await expect(page.getByRole("status")).toContainText("A red pearl");
  await page.getByRole("button", { name: "Question: Clara Bell (has something to say)" }).click();
  await expect(visage).toHaveAttribute("data-humeur", "d");
  await clara.getByRole("button", { name: titre(en, "T5") }).click();
  await expect(clara.getByRole("button", { name: /I didn't set foot in there last night/ })).toBeVisible();
  await perle.click();
  await expect(clara.getByRole("button", { name: /How careless of me/ })).toBeVisible();
  await clara.getByRole("button", { name: titre(en, "T6") }).click();
  await clara.getByRole("button", { name: "Leave" }).click();
  await expect(page.getByRole("button", { name: "Question: Clara Bell", exact: true })).toBeVisible();

  // Ce qu'on a entendu se garde d'une visite a l'autre.
  await page.reload();
  await entrer(page);
  await expect(page.getByRole("button", { name: "Question: Clara Bell", exact: true })).toBeVisible();
});

test.describe("avec les animations", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("la replique se tape lettre par lettre, et Entree la finit", async ({ page }) => {
    await page.goto("/");
    await entrer(page);
    await page.getByRole("button", { name: "Question: Victor Moretti" }).click();
    const victor = page.getByRole("dialog", { name: "Victor Moretti" });
    const question = victor.getByRole("button", { name: "Who has a master key?" });
    await expect(victor).toBeVisible();
    await expect(question).toHaveCount(0);
    await page.keyboard.press("Enter");
    await expect(question).toBeVisible({ timeout: 500 });

    // La question, puis la reponse, sans rien toucher.
    await question.click();
    await expect(victor.getByRole("button", { name: "Inspector : Who has a master key?" })).toBeVisible();
    await expect(victor.getByRole("button", { name: /It stays there/ })).toBeVisible();
  });
});

/** Joue par l'API jusqu'au dernier trio, qu'il laisse tendu sur le tableau du joueur. */
async function presqueFini(page: Page) {
  let sauvegarde: string | null = null;
  const agir = async (action: unknown) => {
    const r = await page.request.post("/api/partie", { data: { langue: "en", sauvegarde, action } });
    expect(r.status(), JSON.stringify(action)).toBe(200);
    ({ sauvegarde } = await r.json());
  };
  const fil = (n: number) => {
    const l = en.liens.find((x: { n: number }) => x.n === n);
    return { de: l.a, vers: l.b[0], raison: l.raison };
  };
  for (const lieu of ["salle", "loge", "ruelle", "bureau"]) await agir({ type: "fouiller", lieu });
  for (const qui of ["sam", "victor", "clara", "miles"]) await agir({ type: "interroger", qui });
  await agir({ type: "proposer", fils: [1, 2, 3].map(fil) });
  await agir({ type: "proposer", fils: [4, 7, 8].map(fil) });
  await agir({ type: "fouiller", lieu: "regie" });
  await page.addInitScript(
    ([s, f]) => {
      if (sessionStorage.getItem("pose")) return;
      localStorage.setItem("case39-sauvegarde", JSON.stringify(s));
      localStorage.setItem("case39-fils", JSON.stringify(f));
      sessionStorage.setItem("pose", "1");
    },
    [sauvegarde, [5, 6, 9].map(fil)] as const,
  );
}

/** Tourne la page une fois la replique finie : avant, Entree la finirait au lieu d'avancer. */
async function avancer(page: Page) {
  await expect(page.locator('[data-fini="true"]')).toBeVisible();
  await page.keyboard.press("Enter");
}

/** Choisit les quatre reponses, et accuse. */
async function accuser(page: Page, nom: string, pieces: string[]) {
  const scene = page.getByRole("dialog", { name: "Name the killer" });
  await scene.getByRole("button", { name: new RegExp(`^${nom}`) }).click();
  for (const id of pieces) await scene.getByRole("button", { name: titre(en, id), exact: true }).click();
  await expect(scene.getByText("You only get to say it once.")).toBeVisible();
  await scene.getByRole("button", { name: `It was ${nom}` }).click();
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
    await page.getByRole("button", { name: `Search: ${lieu}` }).click();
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
  await page.getByRole("button", { name: "Take a sip" }).click();
  await expect(page.getByText("Penalties: 1")).toBeVisible();

  // Le deuxieme trio ouvre la regie ; sans elle, pas de fin.
  await expect(page.getByRole("button", { name: "Search: The control booth (locked)" })).toBeAttached();
  await trio(4, 7, 8);
  await expect(etat).toContainText("Now open: The control booth.");
  await page.getByRole("button", { name: "Search: The control booth" }).click();
  await expect(etat).toContainText(titre(en, "D11"));
  await trio(5, 6, 9);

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

test("le bureau : on y entre, on y revient avec Echap, et ses reglages tiennent", async ({ page }) => {
  // On garde les AudioContext ouverts par la page, pour voir si la pluie tombe.
  await page.addInitScript(() => {
    const sons: AudioContext[] = [];
    Object.assign(window, { sons });
    window.AudioContext = class extends AudioContext {
      constructor() {
        super();
        sons.push(this);
      }
    };
  });
  const sons = () => page.evaluate(() => (window as unknown as { sons: AudioContext[] }).sons.map((s) => s.state));
  const html = page.locator("html");

  await page.goto("/");
  await expect(bureau(page).getByRole("button", { name: "Open the case" })).toBeVisible();
  await expect(bureau(page).getByRole("button", { name: "Start over" })).toHaveCount(0);
  // Un objet banal : au cinquieme clic, l'inspecteur s'agace.
  for (let i = 0; i < 4; i++) await bureau(page).getByTestId("lampe").click();
  await expect(bureau(page)).not.toContainText("It's a lamp.");
  await bureau(page).getByTestId("lampe").click();
  await expect(bureau(page)).toContainText("It's a lamp.");
  await entrer(page);
  await page.getByRole("button", { name: "Search: The main room" }).click();
  await expect(page.getByRole("status")).toContainText("New:");
  expect(await sons()).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(bureau(page).getByRole("heading", { name: "PAUSED" })).toBeVisible();
  await expect(bureau(page).getByRole("button", { name: "Start over" })).toBeVisible();
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  const reglages = page.getByRole("dialog", { name: "Settings" });

  // La pluie ne tombe que si on la demande, et se tait a zero.
  await reglages.getByLabel("Rain").fill("60");
  await expect.poll(sons).toEqual(["running"]);
  await reglages.getByLabel("Rain").fill("0");
  await expect.poll(sons).toEqual(["suspended"]);

  // Les mouvements : l'appareil dit non, le joueur dit oui.
  await expect(html).toHaveAttribute("data-calme", "true");
  await reglages.getByLabel("On", { exact: true }).check();
  await expect(html).toHaveAttribute("data-calme", "false");
  await reglages.getByLabel("Text speed").fill("90");
  await reglages.getByRole("button", { name: "Stub it out" }).click();
  await expect(reglages).toHaveCount(0);

  await page.reload();
  await expect(html).toHaveAttribute("data-calme", "false");
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  await expect(reglages.getByLabel("Text speed")).toHaveValue("90");
  await expect(reglages.getByLabel("On", { exact: true })).toBeChecked();
  await page.keyboard.press("Escape");
  await entrer(page);
});

test("le carnet et la nuit se remplissent, se gardent, et ne partent jamais au serveur", async ({ page }) => {
  const envois: string[] = [];
  page.on("request", (r) => r.url().includes("/api/") && envois.push(r.postData() ?? ""));
  const carnet = page.getByRole("dialog", { name: "The notebook" });
  const nuit = page.getByRole("dialog", { name: "The night, minute by minute" });
  const c = (qui: string, heure: string) => nuit.getByRole("button", { name: new RegExp(`^${qui}, ${heure} :`) });

  await page.goto("/");
  await entrer(page);
  await page.getByRole("button", { name: "The notebook" }).click();
  await expect(carnet).toContainText("Nothing yet.");
  await carnet.getByRole("textbox").fill("MATCH (n) RETURN n");
  await expect(carnet.getByRole("status")).toContainText("the old-fashioned way");
  await carnet.getByRole("textbox").fill("Sam ment pour Clara.");
  await page.keyboard.press("Escape");

  // Au crayon d'un clic, a l'encre au clavier, et plusieurs cases en glissant.
  await page.getByRole("button", { name: "The night" }).click();
  await c("Clara Bell", "10:30").click();
  await expect(c("Clara Bell", "10:30")).toHaveAccessibleName(/Main room\. In pencil/);
  await nuit.getByLabel("In ink: I can prove it").check();
  await nuit.getByLabel("Alley", { exact: true }).check();
  await c("Victor Moretti", "11:00").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(c("Victor Moretti", "11:05")).toHaveAccessibleName(/Alley\. In ink/);
  await c("Sam", "10:30").hover();
  await page.mouse.down();
  for (const h of ["10:35", "10:40"]) await c("Sam", h).hover();
  await page.mouse.up();
  for (const h of ["10:30", "10:35", "10:40"]) await expect(c("Sam", h)).toHaveAccessibleName(/Alley\. In ink/);
  // Remettre la meme chose l'efface.
  await c("Sam", "10:40").click();
  await expect(c("Sam", "10:40")).toHaveAccessibleName(/nothing$/);

  await page.reload();
  await entrer(page);
  await page.getByRole("button", { name: "The night" }).click();
  await expect(c("Victor Moretti", "11:00")).toHaveAccessibleName(/Alley\. In ink/);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "The notebook" }).click();
  await expect(carnet.getByRole("textbox")).toHaveValue("Sam ment pour Clara.");
  await page.keyboard.press("Escape");
  for (const e of envois) expect(e).not.toMatch(/Sam ment|sam@/);

  // Recommencer pendant une coupure ne perd rien.
  await page.getByRole("button", { name: "Search: The back alley" }).click();
  await expect(page.getByRole("status")).toContainText("New:");
  page.on("dialog", (d) => d.accept());
  await page.route("**/api/partie", (r) => r.abort());
  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByRole("status")).toContainText("The line is dead.");
  await page.unrouteAll();
  await page.reload();
  await entrer(page);
  await expect(page.getByRole("button", { name: "Search: The back alley (done)" })).toBeAttached();

  // Une enquete neuve part d'un carnet vide.
  await page.getByRole("button", { name: "The desk" }).click();
  await bureau(page).getByRole("button", { name: "Start over" }).click();
  await page.getByRole("button", { name: "To work" }).click();
  await page.getByRole("button", { name: "The notebook" }).click();
  await expect(carnet.getByRole("textbox")).toHaveValue("");
});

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
