/** Ce que les tests de bout en bout partagent : lire l'affaire, entrer dans le jeu, punaiser, tirer un fil, accuser. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type APIResponse, type Locator, type Page } from "@playwright/test";
import { TEXTES, type Textes } from "../src/ecran/textes";
import { LANGUES } from "../src/moteur/langues";

/** Le test connait la solution ; le navigateur, lui, ne doit jamais la voir. */
export const lireAffaire = (fichier: string) => JSON.parse(readFileSync(path.resolve(__dirname, "../../affaire", fichier), "utf8"));
export const en = lireAffaire("the-last-note.json");
export const fr = lireAffaire("fr/la-derniere-note.json");

type Paquet = { id: string; nom?: string; sujet?: string; texte?: string };
export function titre(affaire: typeof en, id: string): string {
  const toutes: Paquet[] = [...affaire.indices, ...affaire.temoignages, ...affaire.confrontations, ...affaire.documents];
  const c = toutes.find((x) => x.id === id)!;
  return (c.nom ?? c.sujet)!;
}
export const texte = (affaire: typeof en, id: string) => affaire.confrontations.find((c: Paquet) => c.id === id).texte as string;

/** La carte tient entiere dans le tableau, avec un peu de marge, et reste lisible : pas reduite dans un coin. */
export async function cadree(page: Page, n: Locator) {
  await expect(async () => {
    const [c, t] = [(await n.boundingBox())!, (await page.getByTestId("tableau").boundingBox())!];
    expect(c.x).toBeGreaterThanOrEqual(t.x + 8);
    expect(c.y).toBeGreaterThanOrEqual(t.y + 8);
    expect(c.x + c.width).toBeLessThanOrEqual(t.x + t.width - 8);
    expect(c.y + c.height).toBeLessThanOrEqual(t.y + t.height - 8);
    expect(c.width).toBeGreaterThan(70);
  }).toPass({ timeout: 5000 });
}

/** Le meme bouton dans toutes les langues du jeu : les gestes d'ici marchent quelle que soit celle de l'ecran. */
const mot = (...choix: ((t: Textes) => string)[]) =>
  new RegExp(`^(${choix.flatMap((c) => LANGUES.map((l) => c(TEXTES[l]).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))).join("|")})$`);

export const bureau = (page: Page) => page.getByRole("dialog", { name: mot((t) => t.bureau) });

/** Le bureau de l'inspecteur, ou l'on marche. */
export const cabinet = (page: Page) => page.getByRole("region", { name: mot((t) => t.cabinet.nom) });
const moment = (page: Page) => page.locator("[data-moment]").getAttribute("data-moment");

/** Va dans le bureau, sur la carte du club, ou devant le tableau, en passant par la ou l'on passe. Rien si l'on y est deja. */
export async function auBureau(page: Page) {
  if ((await moment(page)) !== "cabinet")
    await page
      .getByRole("button", {
        name: mot(
          (t) => t.cabinet.nom,
          (t) => t.reculer,
        ),
      })
      .click();
  await expect(cabinet(page)).toBeVisible();
}
export async function auClub(page: Page) {
  if ((await moment(page)) === "club") return;
  await auBureau(page);
  await cabinet(page)
    .getByRole("button", { name: mot((t) => t.sortie) })
    .click();
  await expect(page.locator("[data-moment]")).toHaveAttribute("data-moment", "club");
}
export async function auTableau(page: Page) {
  if ((await moment(page)) === "tableau") return;
  await auBureau(page);
  await cabinet(page)
    .getByRole("button", { name: new RegExp(mot((t) => t.cabinet.gestes.liege).source.slice(0, -1)) })
    .click();
  await expect(page.locator("[data-moment]")).toHaveAttribute("data-moment", "tableau");
}

/** Ouvre le jeu : le dossier, et la lettre du capitaine si l'enquete commence. On est dans le bureau. */
export async function ouvrir(page: Page) {
  await bureau(page)
    .getByRole("button", {
      name: mot(
        (t) => t.objets.dossier[0],
        (t) => t.objets.suite[0],
      ),
    })
    .click();
  await expect(bureau(page)).toHaveCount(0);
  // La premiere fois, il y a le film : on le passe.
  const passer = page.getByRole("dialog", { name: mot((t) => t.enveloppe.film) }).getByRole("button", { name: mot((t) => t.film.passer) });
  const auTravail = page.getByRole("button", { name: mot((t) => t.auTravail) });
  if (await passer.isVisible()) {
    await passer.click();
    // La lettre suit le film : sans l'attendre, le geste d'apres tomberait entre les deux.
    await expect(auTravail).toBeVisible();
  }
  if (await auTravail.isVisible()) await auTravail.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

/** Ouvre le jeu, et sort jusqu'a la carte du club. */
export async function entrer(page: Page) {
  await ouvrir(page);
  await auClub(page);
}

/** S'assoit a la table de travail : les reglages, la lettre, le carnet. */
export async function sAsseoir(page: Page) {
  await auBureau(page);
  // La fenetre qu'on vient de fermer met un instant a quitter la page.
  await expect(page.locator("dialog")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(bureau(page)).toBeVisible();
}

export const pile = (page: Page) => page.getByRole("region", { name: "Your cards" });
export const noeud = (page: Page, id: string) => page.locator(`.react-flow__node[data-id="${id}"]`);

export async function punaiser(page: Page, id: string) {
  await auTableau(page);
  await pile(page)
    .getByRole("button", { name: titre(en, id) })
    .click();
  await page.getByRole("button", { name: "Pin to the board" }).click();
  await expect(noeud(page, id)).toBeVisible();
}

export async function tirer(page: Page, de: string, vers: string, raison: "The time" | "The place") {
  await auTableau(page);
  await noeud(page, de).click();
  await page.getByRole("button", { name: "Pull a thread from here" }).click();
  await noeud(page, vers).click();
  await page.getByLabel(/^A note for yourself/).fill("Ma phrase, qui ne part jamais au serveur.");
  await tendre(page, raison);
}

/** Dit ce qui cloche entre les deux cartes : un clic, et le fil est tendu. */
export async function tendre(page: Page, raison: string) {
  const choix = page.getByRole("dialog", { name: "What doesn't fit?" });
  await choix.getByRole("button", { name: new RegExp(`^${raison}`) }).click();
  await expect(choix).toHaveCount(0);
}

/** Une porte vient de s'ouvrir : le film le dit, et on ira plus tard. */
export async function plusTard(page: Page) {
  const porte = page.getByRole("dialog", { name: mot((t) => t.porte.titre) });
  await expect(porte).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(porte).toHaveCount(0);
}

/** Ouvre la carte depuis le tableau, au clavier : ou qu'elle soit sur le liege. */
export async function lire(page: Page, id: string): Promise<Locator> {
  await noeud(page, id).getByRole("button", { name: "Read" }).focus();
  await page.keyboard.press("Enter");
  return page.getByRole("dialog", { name: titre(en, id) });
}

/** Pose la deuxieme carte a cote de celle qu'on lit, et tend le fil entre les deux. */
export async function relier(lecture: Locator, vers: string) {
  await lecture.getByRole("button", { name: "Compare with…" }).click();
  await lecture.getByRole("button", { name: titre(en, vers), exact: true }).click();
  await lecture.getByRole("button", { name: "Pull a thread between them" }).click();
}

/** Questionne un suspect, puis s'en va. */
export async function interroger(page: Page, qui: string) {
  await auClub(page);
  await page.getByRole("button", { name: `Question: ${qui}` }).click();
  await page.getByRole("dialog", { name: qui }).getByRole("button", { name: "Leave", exact: true }).click();
}

/** Choisit ses trois conclusions, puis designe quelqu'un devant tout le monde. */
export async function accuser(page: Page, nom: string, pieces: string[]) {
  const scene = page.getByRole("dialog", { name: "Name the killer" });
  for (const id of pieces) await scene.getByRole("button", { name: titre(en, id), exact: true }).click();
  await scene.getByRole("button", { name: `Look at ${nom}` }).click();
  await expect(scene.getByText("You only get to say it once.")).toBeVisible();
  await scene.getByRole("button", { name: `It was ${nom}` }).click();
}

/** Range d'un coup ce qu'on vient de trouver, si la scene s'ouvre. */
export async function ranger(page: Page) {
  const trouvaille = page.getByRole("dialog", { name: mot((t) => t.trouvaille) });
  await expect(trouvaille).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(trouvaille).toHaveCount(0);
}

/** Ce qu'on regarde dans chaque lieu pour tout y trouver, dans l'ordre ou l'affaire le range. */
const OBJETS: Record<string, string[]> = {
  "The main room": [
    "the coat check",
    "the speaker",
    "the box on the piano",
    "the program",
    "the cash register",
    "the photographer's table",
    "table 6",
  ],
  "Arthur's dressing room": ["the saxophone case", "the floor, under the table", "the dressing table"],
  "The back alley": ["the iron door", "the mud under the streetlamp"],
  "Victor's office": ["the typewriter", "the papers on the desk", "the note on the wall", "the key board"],
  "The control booth": ["the turntable", "the records", "the music stand", "the paper on the spike"],
};

/** Ouvre un lieu, et rend sa fenetre. */
export async function aller(page: Page, lieu: string): Promise<Locator> {
  await auClub(page);
  await page.getByRole("button", { name: `Search: ${lieu}` }).click();
  const scene = page.getByRole("dialog", { name: lieu });
  await expect(scene).toBeVisible();
  return scene;
}

/** Fouille un lieu : on va chercher ses objets un par un (tous, ou ceux-la), puis on ressort. */
export async function fouiller(page: Page, lieu: string, objets = OBJETS[lieu]) {
  const scene = await aller(page, lieu);
  for (const objet of objets) {
    // Au clavier : dans la grande salle, tout n'est pas a l'ecran en meme temps.
    await scene.getByRole("button", { name: `Look at ${objet}` }).press("Enter");
    await ranger(page);
  }
  await scene.getByRole("button", { name: "Exit" }).click();
  await expect(scene).toHaveCount(0);
}

/** La langue se change dans les reglages : le bureau, puis les cigarettes. */
export async function changerLangue(page: Page, vers: string) {
  await sAsseoir(page);
  const nom = mot((t) => t.objets.clope[0]);
  await bureau(page).getByRole("button", { name: nom }).click();
  const reglages = page.getByRole("dialog", { name: nom });
  // Le serveur rend l'affaire dans la nouvelle langue : le cercle rouge change quand elle est la.
  const choix = reglages.getByRole("radio", { name: vers });
  await choix.click();
  await expect(choix).toBeChecked();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

/** Le fil n de l'affaire, tel que le joueur le tendrait. */
export const filDe = (affaire: typeof en) => (n: number) => {
  const l = affaire.liens.find((x: { n: number }) => x.n === n);
  return { de: l.a as string, vers: l.b[0] as string, raison: l.raison as string };
};
export const fil = filDe(en);

export const FOUILLES = ["salle", "loge", "ruelle", "bureau"].map((lieu) => ({ type: "fouiller", lieu }));
export const INTERROGATOIRES = ["sam", "victor", "clara", "miles"].map((qui) => ({ type: "interroger", qui }));
export const trio = (...n: number[]) => ({ type: "proposer", fils: n.map(fil) });

/** Joue par l'API. A partir de la deuxieme affaire, le serveur veut voir la precedente, close. */
async function jouer(page: Page, actions: object[], affaire?: { numero: number; avant: string }): Promise<string> {
  let sauvegarde: string | null = null;
  for (const action of affaire ? [undefined, ...actions] : actions) {
    const neuve = affaire && !sauvegarde && { affaire: affaire.numero, avant: affaire.avant };
    const r: APIResponse = await page.request.post("/api/partie", { data: { langue: "en", sauvegarde, action, ...neuve } });
    expect(r.status(), JSON.stringify(action)).toBe(200);
    ({ sauvegarde } = await r.json());
  }
  return sauvegarde!;
}

/** Joue par l'API, puis pose la partie dans le navigateur, avec ce que le joueur a range sur son tableau. */
export async function poser(
  page: Page,
  actions: object[],
  range: { fils?: object[]; tableau?: Record<string, { x: number; y: number }> } = {},
) {
  const sauvegarde = await jouer(page, actions);
  await page.addInitScript(
    ([s, f, t]) => {
      if (sessionStorage.getItem("pose")) return;
      localStorage.setItem("case39-sauvegarde", JSON.stringify(s));
      localStorage.setItem("case39-fils", JSON.stringify(f));
      localStorage.setItem("case39-tableau", JSON.stringify(t));
      sessionStorage.setItem("pose", "1");
    },
    [sauvegarde, range.fils ?? [], range.tableau ?? {}] as const,
  );
}

export const JUSQU_A_LA_REGIE = [...FOUILLES, ...INTERROGATOIRES, trio(1, 2, 3), trio(4, 7, 8), { type: "fouiller", lieu: "regie" }];

/** Jusqu'au dernier trio, laisse tendu sur le tableau du joueur. */
export const presqueFini = (page: Page) => poser(page, JUSQU_A_LA_REGIE, { fils: [5, 6, 9].map(fil) });

/** La premiere affaire, close, la balle dans la main. */
export const CLOSE = [
  ...JUSQU_A_LA_REGIE,
  trio(5, 6, 9),
  { type: "accuser", qui: "miles", arme: "I3", ruse: "I10", mobile: "D11" },
  { type: "degainer", cible: "main" },
];

export const deux = lireAffaire("2/en.json");
export const trois = lireAffaire("3/en.json");

/** Tout ce qui est ouvert au depart : chaque lieu, chaque personne. */
export const tourDe = (affaire: typeof en) => [
  ...affaire.lieux.filter((l: { ferme?: boolean }) => !l.ferme).map((l: { id: string }) => ({ type: "fouiller", lieu: l.id })),
  ...affaire.personnages.filter((p: { victime?: boolean }) => !p.victime).map((p: { id: string }) => ({ type: "interroger", qui: p.id })),
];
export const trioDe = (affaire: typeof en, ...n: number[]) => ({ type: "proposer", fils: n.map(filDe(affaire)) });
const accuserDans = ({ verite }: typeof en) => ({
  type: "accuser",
  qui: verite.coupable,
  ...Object.fromEntries(Object.entries<string[]>(verite.pieces).map(([piece, [id]]) => [piece, id])),
});

/** La deuxieme et la troisieme, jusqu'a la bonne accusation : il reste a conduire, ou a se battre. */
export const ACCUSEE_2 = [
  ...tourDe(deux),
  ...deux.empreintes.map(({ sur, qui }: { sur: string; qui: string }) => ({ type: "relever", objet: sur, qui })),
  trioDe(deux, 1, 2, 3),
  trioDe(deux, 4, 5, 6),
  { type: "fouiller", lieu: "box" },
  trioDe(deux, 7, 8, 9),
  accuserDans(deux),
];
export const ACCUSEE_3 = [
  ...tourDe(trois),
  trioDe(trois, 1, 2, 3),
  { type: "fouiller", lieu: "anders" },
  trioDe(trois, 4, 5, 6),
  trioDe(trois, 7, 8, 9),
  accuserDans(trois),
];
export const CLOSE_2 = [...ACCUSEE_2, { type: "degainer", cible: "rattrape" }];

/** Pose une partie d'une autre affaire, avec les precedentes closes dans le classeur. */
export async function poserApres(page: Page, numero: number, actions: object[]) {
  const parties: Record<string, string> = { "case39-sauvegarde": await jouer(page, CLOSE) };
  let avant = parties["case39-sauvegarde"];
  if (numero > 2) parties["case39-2-sauvegarde"] = avant = await jouer(page, CLOSE_2, { numero: 2, avant });
  parties[`case39-${numero}-sauvegarde`] = await jouer(page, actions, { numero, avant });
  await page.addInitScript(
    ([n, toutes]) => {
      if (sessionStorage.getItem("pose")) return;
      localStorage.setItem("case39-affaire", n);
      for (const [cle, partie] of Object.entries(toutes)) localStorage.setItem(cle, JSON.stringify(partie));
      sessionStorage.setItem("pose", "1");
    },
    [String(numero), parties] as const,
  );
}
