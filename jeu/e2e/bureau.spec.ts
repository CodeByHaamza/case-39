/** Le bureau, ses reglages, le carnet et la nuit. */
import { expect, test } from "@playwright/test";
import { auClub, bureau, entrer, fouiller, sAsseoir } from "./outils";

test("le bureau : on y entre, on y revient avec Echap, et ses reglages tiennent", async ({ page }) => {
  // On garde les AudioContext ouverts par la page, pour voir si le son tourne. Et le nombre de bruits joues.
  await page.addInitScript(() => {
    const sons: AudioContext[] = [];
    Object.assign(window, { sons, bruits: 0 });
    const { start } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...a) {
      (window as unknown as { bruits: number }).bruits++;
      return start.apply(this, a);
    };
    window.AudioContext = class extends AudioContext {
      constructor() {
        super();
        sons.push(this);
      }
    };
  });
  const sons = () => page.evaluate(() => (window as unknown as { sons: AudioContext[] }).sons.map((s) => s.state));
  const bruits = () => page.evaluate(() => (window as unknown as { bruits: number }).bruits);
  const html = page.locator("html");

  await page.goto("/");
  await expect(bureau(page).getByRole("button", { name: "Open the case" })).toBeVisible();
  await expect(bureau(page).getByRole("button", { name: "Coffee" })).toHaveCount(0);
  // Un objet banal : au cinquieme clic, l'inspecteur s'agace.
  for (let i = 0; i < 4; i++) await bureau(page).getByTestId("lampe").click();
  await expect(bureau(page)).not.toContainText("It's a lamp.");
  await bureau(page).getByTestId("lampe").click();
  await expect(bureau(page)).toContainText("It's a lamp.");
  await entrer(page);
  await fouiller(page, "The main room");
  await expect(page.getByRole("status")).toContainText("New:");
  // Un seul moteur pour tout le son : la pluie, la porte, la photo.
  await expect.poll(sons).toEqual(["running"]);
  expect(await bruits()).toBeGreaterThan(5);

  await sAsseoir(page);
  await expect(bureau(page).getByRole("heading", { name: "PAUSED" })).toBeVisible();
  await expect(bureau(page).getByRole("button", { name: "Coffee" })).toBeVisible();
  await bureau(page).getByRole("button", { name: "Settings" }).click();
  const reglages = page.getByRole("dialog", { name: "Settings" });

  // Chacun se tait a zero ; tous a zero, la machine dort, et plus rien ne se joue.
  await reglages.getByLabel("Rain").fill("0");
  await expect.poll(sons).toEqual(["running"]);
  await reglages.getByLabel("Music").fill("0");
  await reglages.getByLabel("Sounds and voices").fill("0");
  await expect.poll(sons).toEqual(["suspended"]);
  const avant = await bruits();
  await page.keyboard.press("Escape");
  await bureau(page).getByRole("button", { name: "The Captain" }).click();
  await page.keyboard.press("Escape");
  expect(await bruits()).toBe(avant);
  await bureau(page).getByRole("button", { name: "Settings" }).click();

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
  await fouiller(page, "The back alley");
  await expect(page.getByRole("status")).toContainText("New:");
  await page.route("**/api/partie", (r) => r.abort());
  const repartir = async () => {
    await sAsseoir(page);
    await bureau(page).getByRole("button", { name: "Settings" }).click();
    await page.getByRole("button", { name: "Start the case over" }).click();
    await page.getByRole("button", { name: "Yes, start over" }).click();
  };
  await repartir();
  await expect(page.getByRole("status").filter({ hasText: "The line is dead." })).toBeVisible();
  await page.unrouteAll();
  await page.reload();
  await entrer(page);
  await expect(page.getByRole("button", { name: "Search: The back alley (done)" })).toBeAttached();

  // Une enquete neuve part d'un carnet vide.
  await repartir();
  await page.getByRole("button", { name: "To work" }).click();
  await auClub(page);
  await page.getByRole("button", { name: "The notebook" }).click();
  await expect(carnet.getByRole("textbox")).toHaveValue("");
});

test("la premiere fois, un film : la ville, la cigarette, la porte, et l'enveloppe qu'on ouvre. Pas la fois d'apres", async ({ page }) => {
  await page.goto("/");
  await bureau(page).getByRole("button", { name: "Open the case" }).click();
  const film = page.getByRole("dialog", { name: "The envelope" });
  for (const debut of ["Sunday, eight in the morning.", "I'd slept at the office.", "First cigarette", "Two knocks"]) {
    await expect(film.getByRole("status")).toContainText(debut);
    await page.keyboard.press("Enter");
  }
  await expect(film.getByRole("status")).toContainText("with no stamp.");
  await film.getByRole("button", { name: "Open the envelope" }).click();
  const lettre = page.getByRole("dialog", { name: "The Captain's letter" });
  await expect(lettre).toBeVisible();

  await page.reload();
  await bureau(page).getByRole("button", { name: "Open the case" }).click();
  await expect(lettre).toBeVisible();
  await expect(film).toHaveCount(0);
});
