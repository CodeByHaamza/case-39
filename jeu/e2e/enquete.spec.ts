import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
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
  await page.getByRole("button", { name: "To work" }).click();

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

test("changer de langue pendant une fouille ne perd pas la fouille", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "To work" }).click();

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
  await page.getByRole("button", { name: "To work" }).click();
  await expect(page.getByRole("status")).toContainText("The case file changed since your last visit.");
});

test("face a Clara : la perle change son visage, et donne de quoi la presser", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "To work" }).click();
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
  await expect(page.getByRole("button", { name: "Question: Clara Bell", exact: true })).toBeVisible();
});

test.describe("avec les animations", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("la replique se tape lettre par lettre, et Entree la finit", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "To work" }).click();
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

test("on tire un fil au clavier, sans souris", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "To work" }).click();
  await expect(page.getByRole("heading", { name: "How it works" })).toHaveCount(0);
  await page.getByRole("button", { name: "The Captain's letter" }).click();
  await expect(page.getByRole("heading", { name: "How it works" })).toBeVisible();
  await page.keyboard.press("Escape");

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

    // Un suspect, au doigt : la replique et les questions tiennent dans l'ecran.
    await page.getByRole("button", { name: "Question: Sam" }).tap();
    const sam = page.getByRole("dialog", { name: "Sam" });
    await sam.getByRole("button", { name: titre(en, "T1") }).tap();
    await expect(sam.getByRole("button", { name: "Where were you?" })).toBeInViewport({ ratio: 1 });
    await sam.getByRole("button", { name: "Leave" }).tap();
    await expect(sam).toHaveCount(0);
  });
});
