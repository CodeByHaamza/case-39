import { defineConfig, devices } from "@playwright/test";

const PORT = 3939;
const CI = Boolean(process.env.CI);
/** Un serveur deja lance, le conteneur Docker par exemple. Sinon, le test lance le sien. */
const DEHORS = process.env.E2E_URL;
/** Un secret pour les tests seulement : il ne signe rien d'autre que ces parties-la. */
export const SECRET_E2E = "e2e-seulement-pas-un-vrai-secret-0123456789";

/** De bout en bout : le vrai build, un vrai serveur, un vrai navigateur. */
export default defineConfig({
  testDir: "./e2e",
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  // Une seule serie d'images : elles se prennent toujours dans le meme conteneur.
  snapshotPathTemplate: "e2e/images/{arg}{ext}",
  expect: { toHaveScreenshot: { maxDiffPixels: 100, animations: "disabled" } },
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: DEHORS ?? `http://localhost:${PORT}`,
    locale: "en-US",
    trace: "retain-on-failure",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1400, height: 900 } } }],
  webServer: DEHORS
    ? undefined
    : {
        command: `npm run build && npx next start -p ${PORT}`,
        url: `http://localhost:${PORT}/api/sante`,
        // Jamais un serveur deja lance : il pourrait servir un vieux build.
        reuseExistingServer: false,
        timeout: 240_000,
        env: { CASE39_SECRET: SECRET_E2E },
      },
});
