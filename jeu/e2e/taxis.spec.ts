/** La deuxieme affaire : le telephone qui l'ouvre, le classeur, les empreintes, et la poursuite. */
import { expect, test, type Page } from "@playwright/test";
import { COURSE } from "../src/ecran/course";
import { auBureau, auTableau, cabinet, CLOSE, en, entrer, filDe, lireAffaire, ouvrir, poser, poserApres, ranger } from "./outils";

const deux = lireAffaire("2/en.json");
const nom = (id: string) => deux.indices.find((i: { id: string }) => i.id === id).nom as string;
const lieux = (...ids: string[]) => ids.map((lieu) => ({ type: "fouiller", lieu }));
const trio = (...n: number[]) => ({ type: "proposer", fils: n.map(filDe(deux)) });
const FOUILLE = lieux("garage", "standard", "diner", "compta");
const [arme, ruse, mobile] = ["arme", "ruse", "mobile"].map((p) => deux.verite.pieces[p][0]);
const ACCUSEE = [
  ...FOUILLE,
  ...["nora", "otis", "jo", "finch"].map((qui) => ({ type: "interroger", qui })),
  ...deux.empreintes.map(({ sur, qui }: { sur: string; qui: string }) => ({ type: "relever", objet: sur, qui })),
  trio(1, 2, 3),
  trio(4, 5, 6),
  ...lieux("box"),
  trio(7, 8, 9),
  { type: "accuser", qui: deux.verite.coupable, arme, ruse, mobile },
];

/** Relit le rapport, tourne les pages de la confrontation, et prend le volant. */
async function auVolant(page: Page) {
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  return jusquAuVolant(page);
}

async function jusquAuVolant(page: Page) {
  const poursuite = page.getByTestId("poursuite");
  await expect(async () => {
    await page.keyboard.press("Enter");
    await expect(poursuite).toBeVisible({ timeout: 100 });
  }).toPass();
  return poursuite;
}

/** Il court jusqu'a une voiture : deux images, puis la route. */
async function courir(page: Page) {
  const poursuite = page.getByTestId("poursuite");
  await poursuite.getByRole("button", { name: "Next" }).click();
  for (const phrase of deux.verite.duel.course) {
    await expect(poursuite).toContainText(phrase);
    await expect(poursuite).not.toContainText(/steer|arrow|chase|crash|dodge/i);
    await poursuite.getByRole("button", { name: "Next" }).click();
  }
  await expect(poursuite).toHaveAttribute("data-etat", "roule");
}

/** Une voie libre a chaque taxi, jusqu'au pont. */
async function conduire(page: Page) {
  const poursuite = page.getByTestId("poursuite");
  await courir(page);
  let voie = 1;
  for (const [n, { prises }] of COURSE.entries()) {
    await expect(poursuite).toHaveAttribute("data-vague", String(n));
    // Sans mouvements, un geste par vague : d'une voie au plus. Il en faut parfois deux, et on prend un choc.
    const but = [voie, voie - 1, voie + 1].find((v) => v >= 0 && v <= 2 && !prises.includes(v)) ?? voie;
    const bouton = but < voie ? "Steer left" : but > voie ? "Steer right" : "Straight on";
    await poursuite.getByRole("button", { name: bouton }).click();
    voie = but;
  }
  await expect(poursuite).toHaveAttribute("data-etat", "rattrape");
}

test("l'affaire close appelle la suivante : le telephone, la lettre, et le classeur pour revenir", async ({ page }) => {
  await poser(page, CLOSE);
  await page.goto("/");
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await page.getByRole("button", { name: "Next case" }).click();

  // Il se souvient de la fin d'avant, puis ca sonne : on ne passe pas sans decrocher.
  const film = page.getByRole("dialog", { name: "The next file" });
  await expect(film).toContainText(deux.prologue.selon.main);
  await film.getByRole("button", { name: "Next" }).click();
  await expect(film).toContainText(deux.prologue.suite[0]);
  await film.getByRole("button", { name: "Pick up the phone" }).click();
  for (const phrase of deux.prologue.suite.slice(1)) {
    await expect(film).toContainText(phrase);
    await film.getByRole("button", { name: "Next" }).click();
  }
  const lettre = page.getByRole("dialog").filter({ hasText: deux.briefing.texte[0] });
  await expect(lettre).toContainText("CASE 40");
  await page.getByRole("button", { name: "To work" }).click();
  await expect(cabinet(page)).toBeVisible();

  // Le classeur rouvre la premiere, toujours close ; et la deuxieme n'a pas bouge.
  await cabinet(page).getByRole("button", { name: "Open the filing cabinet" }).click();
  const classeur = page.getByRole("dialog", { name: "The filing cabinet" });
  await expect(classeur.getByRole("button", { name: `${deux.titre} (on the desk)` })).toBeDisabled();
  await classeur.getByRole("button", { name: `Open “${en.titre}”` }).click();
  await expect(classeur).toHaveCount(0);
  await auTableau(page);
  await expect(page.getByRole("heading", { name: "The case is closed." })).toBeVisible();
  await page.reload();
  await ouvrir(page);
  await auTableau(page);
  await expect(page.getByRole("heading", { name: "The case is closed." })).toBeVisible();
  await auBureau(page);
  await cabinet(page).getByRole("button", { name: "Open the filing cabinet" }).click();
  await classeur.getByRole("button", { name: `Open “${deux.titre}”` }).click();
  await expect(classeur).toHaveCount(0);
  // Deja ouverte : ni film, ni coup de telephone. Rien n'y est encore fouille, la lettre attend donc sur la table.
  await page.getByRole("button", { name: "To work" }).click();
  await expect(film).toHaveCount(0);
  await auTableau(page);
  await expect(page.getByRole("heading", { name: "The case is closed." })).toHaveCount(0);
});

test("les empreintes : la poudre, une mauvaise fiche, puis la bonne", async ({ page }) => {
  const reponses: string[] = [];
  page.on("response", async (r) => {
    if (r.url().includes("/api/partie")) reponses.push(await r.text());
  });
  await poserApres(page, 2, FOUILLE);
  await page.goto("/");
  await ouvrir(page);
  await auTableau(page);
  const [{ sur, qui, nom: trouvee }, autre] = deux.empreintes;
  // Trois objets attendent : la mallette le dit en haut de l'ecran, et chacune de leurs cartes aussi.
  const mallette = page.getByRole("button", { name: /^The print kit/ });
  await expect(mallette).toHaveAccessibleName(`The print kit (${deux.empreintes.length} to dust)`);
  await expect(page.getByRole("button", { name: nom(sur) }).getByTitle("There's a print on it")).toBeVisible();
  await mallette.click();
  const labo = page.getByRole("dialog", { name: "The print kit" });
  // On passe d'un objet a l'autre sans refermer la mallette.
  await labo.getByRole("button", { name: nom(autre.sur), exact: true }).click();
  await expect(labo.getByRole("button", { name: nom(autre.sur), exact: true })).toHaveAttribute("aria-pressed", "true");
  await labo.getByRole("button", { name: nom(sur), exact: true }).click();
  const etape = labo.locator('[aria-current="step"]');
  await expect(etape).toHaveText(/Dust/);

  // Un peu a la souris, le reste au bouton.
  const b = (await labo.getByTestId("metal").boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.3, b.y + b.height * 0.3);
  await page.mouse.move(b.x + b.width * 0.7, b.y + b.height * 0.5, { steps: 12 });
  const coup = labo.getByRole("button", { name: "One stroke of the brush" });
  const fiches = labo.getByRole("button", { name: /'s card$/ });
  await expect(async () => {
    if (await coup.isVisible()) await coup.click();
    await expect(fiches).toHaveCount(5, { timeout: 200 });
  }).toPass();

  // Personne ne dit a qui elle est, pas meme dans ce que le navigateur a recu.
  for (const r of reponses) expect(r).not.toContain(trouvee);
  const carte = (id: string) =>
    labo.getByRole("button", { name: `${deux.personnages.find((p: { id: string }) => p.id === id).nom}'s card` });
  const faux = qui === "jo" ? "otis" : "jo";
  await expect(etape).toHaveText(/Compare/);
  const nomme = (id: string) =>
    labo.getByRole("button", { name: `It's ${deux.personnages.find((p: { id: string }) => p.id === id).nom}'s thumb` });
  await carte(faux).click();
  // La fiche couvre la moitie de l'empreinte, et elle glisse au clavier comme a la souris.
  await expect(labo.getByRole("status")).toContainText("Look where the two halves meet.");
  const couture = labo.getByRole("slider", { name: "Slide the card" });
  await expect(couture).toHaveValue("50");
  await couture.press("ArrowLeft");
  await expect(labo.getByTestId("moitie")).toHaveAttribute("style", /inset\(0px 0px 0px 4\d%\)/);
  await nomme(faux).click();
  await expect(labo.getByRole("status")).toContainText("That print isn't theirs.");
  await expect(labo.getByRole("button", { name: /not this one/ })).toBeDisabled();
  await carte(qui).click();
  await nomme(qui).click();
  await expect(page.getByText(trouvee).first()).toBeVisible();
  await ranger(page);
  await expect(mallette).toHaveAccessibleName(`The print kit (${deux.empreintes.length - 1} to dust)`);
  await expect(page.getByRole("button", { name: trouvee, exact: true })).toBeVisible();
});

test("un objet qui porte une empreinte le dit des qu'on le ramasse, et la poudre est a un clic", async ({ page }) => {
  await poserApres(page, 2, lieux("standard"));
  await page.goto("/");
  await entrer(page);
  const { sur } = deux.empreintes[0];
  const lieu = deux.lieux.find((l: { contient: string[] }) => l.contient.includes(sur));
  await page.getByRole("button", { name: `Search: ${lieu.nom}` }).click();
  const scene = page.getByRole("dialog", { name: lieu.nom });
  await scene.getByRole("button", { name: /^Look at the flask/ }).press("Enter");
  const trouvaille = page.getByRole("dialog", { name: "What you found" });
  await expect(trouvaille).toContainText("There's a print on it");
  await trouvaille.getByRole("button", { name: "Dust it for prints" }).click();
  await expect(trouvaille).toHaveCount(0);
  const labo = page.getByRole("dialog", { name: "The print kit" });
  await expect(labo).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(scene).toBeVisible();
});

test("la poursuite : rien ne previent, une voie libre a chaque taxi, et elle est rattrapee", async ({ page }) => {
  await poserApres(page, 2, ACCUSEE);
  const poursuite = await auVolant(page);
  // Avant de partir, l'ecran ne parle ni de conduire, ni d'eviter quoi que ce soit.
  await expect(poursuite).toContainText(deux.verite.duel.geste);
  await expect(poursuite).not.toContainText(/steer|arrow|chase|crash|dodge/i);
  await expect(poursuite.getByRole("button")).toHaveText(["Next"]);
  await conduire(page);
  await expect(poursuite).toContainText(deux.verite.duel.apres.rattrape);
  await poursuite.getByRole("button", { name: "Next" }).click();
  await expect(page.getByTestId("cinema")).toContainText(deux.verite.fins.rattrape.plans[0].at(-1));
});

test("trois chocs, et la voiture ne repart pas", async ({ page }) => {
  await poserApres(page, 2, ACCUSEE);
  const poursuite = await auVolant(page);
  await courir(page);
  await expect(async () => {
    const droit = poursuite.getByRole("button", { name: "Straight on" });
    if (await droit.isVisible()) await droit.click();
    await expect(poursuite).toHaveAttribute("data-etat", "perdu", { timeout: 100 });
  }).toPass();
  await expect(poursuite).toContainText(deux.verite.duel.apres.perdu);
  // Rechargee : la course est faite, c'est le rapport qui s'ouvre.
  await page.reload();
  await entrer(page);
  await auTableau(page);
  await page.getByRole("button", { name: "Read the report" }).click();
  await expect(page.getByRole("heading", { name: new RegExp(`^${deux.titre}`) })).toBeVisible();

  // Mais qui rejoue la confrontation reprend le volant, et peut faire mieux.
  await page.getByRole("button", { name: "Play the confrontation again" }).click();
  await jusquAuVolant(page);
  await expect(poursuite).toHaveAttribute("data-etat", "attend");
  await expect(poursuite).not.toContainText(deux.verite.duel.apres.perdu);
  await conduire(page);
  await expect(poursuite).toContainText(deux.verite.duel.apres.rattrape);
});
