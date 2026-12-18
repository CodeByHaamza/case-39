/** La partie elle-meme : la jouer, la reprendre, changer de langue, perdre la ligne. */
import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";
import { SECRET_E2E } from "../playwright.config";
import { aller, bureau, changerLangue, en, entrer, fouiller, fr, pile, punaiser, ranger, texte, tirer, titre } from "./outils";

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
    await fouiller(page, lieu);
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
  await ranger(page);
  await expect(pile(page).getByRole("button", { name: titre(en, "X1") })).toBeVisible();
  await expect(page.getByText("Links: 3 / 9")).toBeVisible();

  // Rechargee, la partie est toujours la.
  await page.reload();
  await entrer(page);
  await expect(page.getByText("Links: 3 / 9")).toBeVisible();
  await expect(pile(page).getByRole("button", { name: titre(en, "X1") })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  // En francais, les titres changent et la partie reste.
  await changerLangue(page, "Français");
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

test("changer de langue pendant qu'on ramasse un objet ne perd pas l'objet", async ({ page }) => {
  await page.goto("/");
  await entrer(page);

  // L'objet met du temps a arriver, et la langue encore plus : sa reponse arrive en dernier.
  await page.route("**/api/partie", async (route) => {
    const corps = route.request().postDataJSON();
    const attente = corps?.action?.type === "ramasser" ? 800 : 2000;
    await new Promise((ok) => setTimeout(ok, attente));
    await route.continue();
  });
  const salle = await aller(page, "The main room");
  // On attend que la demande parte, avant de ressortir de la salle et d'aller au bureau.
  const partie = page.waitForRequest((r) => r.postData()?.includes('"ramasser"') ?? false);
  await salle.getByRole("button", { name: "Look at the coat check" }).press("Enter");
  await partie;
  await page.keyboard.press("Escape");
  await expect(salle).toHaveCount(0);
  await page.keyboard.press("Escape");
  await bureau(page).getByRole("button", { name: "Settings" }).click();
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
