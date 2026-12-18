/** Ce que les tests de bout en bout partagent : lire l'affaire, entrer dans le jeu, punaiser, tirer un fil, accuser. */
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, type APIResponse, type Locator, type Page } from "@playwright/test";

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

export const bureau = (page: Page) => page.getByRole("dialog", { name: /^(The desk|Le bureau)$/ });

/** Le bureau de l'inspecteur, ou l'on marche. */
export const cabinet = (page: Page) => page.getByRole("region", { name: /^(My office|Mon bureau)$/ });
const moment = (page: Page) => page.locator("[data-moment]").getAttribute("data-moment");

/** Va dans le bureau, sur la carte du club, ou devant le tableau, en passant par la ou l'on passe. Rien si l'on y est deja. */
export async function auBureau(page: Page) {
  if ((await moment(page)) !== "cabinet") await page.getByRole("button", { name: /^(My office|Mon bureau|Step back|Reculer)$/ }).click();
  await expect(cabinet(page)).toBeVisible();
}
export async function auClub(page: Page) {
  if ((await moment(page)) === "club") return;
  await auBureau(page);
  await cabinet(page)
    .getByRole("button", { name: /^(Exit|Sortie)$/ })
    .click();
  await expect(page.locator("[data-moment]")).toHaveAttribute("data-moment", "club");
}
export async function auTableau(page: Page) {
  if ((await moment(page)) === "tableau") return;
  await auBureau(page);
  await cabinet(page)
    .getByRole("button", { name: /^(Step up to the board|Aller au tableau)/ })
    .click();
  await expect(page.locator("[data-moment]")).toHaveAttribute("data-moment", "tableau");
}

/** Ouvre le jeu : le dossier, et la lettre du capitaine si l'enquete commence. On est dans le bureau. */
export async function ouvrir(page: Page) {
  await bureau(page)
    .getByRole("button", { name: /^(Open the case|Ouvrir le dossier|Continue|Continuer)$/ })
    .click();
  await expect(bureau(page)).toHaveCount(0);
  // La premiere fois, il y a le film : on le passe.
  const passer = page.getByRole("dialog", { name: /^(The envelope|L'enveloppe)$/ }).getByRole("button", { name: /^(Skip|Passer)$/ });
  if (await passer.isVisible()) await passer.click();
  const auTravail = page.getByRole("button", { name: /^(To work|Au travail)$/ });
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
  await page.getByRole("radio", { name: raison }).check();
  await page.getByLabel("In one sentence, for you alone:").fill("Ma phrase, qui ne part jamais au serveur.");
  await page.getByRole("button", { name: "Pin the thread" }).click();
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
  const trouvaille = page.getByRole("dialog", { name: /^(What you found|Ce que tu as trouvé)$/ });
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
export async function changerLangue(page: Page, vers: "Français" | "English") {
  await sAsseoir(page);
  await bureau(page)
    .getByRole("button", { name: /^(Settings|Réglages)$/ })
    .click();
  const reglages = page.getByRole("dialog", { name: /^(Settings|Réglages)$/ });
  await reglages.getByRole("button", { name: vers }).click();
  await expect(reglages.getByRole("button", { name: vers === "English" ? "Français" : "English" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

/** Le fil n de l'affaire, tel que le joueur le tendrait. */
export function fil(n: number) {
  const l = en.liens.find((x: { n: number }) => x.n === n);
  return { de: l.a as string, vers: l.b[0] as string, raison: l.raison as string };
}

export const FOUILLES = ["salle", "loge", "ruelle", "bureau"].map((lieu) => ({ type: "fouiller", lieu }));
export const INTERROGATOIRES = ["sam", "victor", "clara", "miles"].map((qui) => ({ type: "interroger", qui }));
export const trio = (...n: number[]) => ({ type: "proposer", fils: n.map(fil) });

/** Joue par l'API, puis pose la partie dans le navigateur, avec ce que le joueur a range sur son tableau. */
export async function poser(
  page: Page,
  actions: object[],
  range: { fils?: object[]; tableau?: Record<string, { x: number; y: number }> } = {},
) {
  let sauvegarde: string | null = null;
  for (const action of actions) {
    const r: APIResponse = await page.request.post("/api/partie", { data: { langue: "en", sauvegarde, action } });
    expect(r.status(), JSON.stringify(action)).toBe(200);
    ({ sauvegarde } = await r.json());
  }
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
