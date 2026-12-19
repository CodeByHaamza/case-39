/** Le `test` du jeu : le carton du studio est deja passe, sinon chaque test l'attendrait. Il a le sien (studio.spec.ts). */
import { test as nu } from "@playwright/test";

export { expect, type Locator, type Page } from "@playwright/test";

export const test = nu.extend<{ sansCarton: void }>({
  sansCarton: [
    async ({ context }, suite) => {
      await context.addInitScript(() => sessionStorage.setItem("case39-studio", "vu"));
      await suite();
    },
    { auto: true },
  ],
});
