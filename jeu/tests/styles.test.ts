/** Un style demande doit exister : le compilateur ne dit rien quand une classe manque, et le bouton s'affiche nu. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ECRAN = path.resolve(__dirname, "../src/ecran");
const lire = (f: string) => readFileSync(path.join(ECRAN, f), "utf8");
const feuilles = readdirSync(ECRAN).filter((f) => f.endsWith(".module.css"));
const classes = new Map(feuilles.map((f) => [f, new Set([...lire(f).matchAll(/\.([a-zA-Z][\w-]*)/g)].map((m) => m[1]))] as const));

describe("les styles", () => {
  it.each(feuilles)("%s n'emprunte que des classes qui existent", (f) => {
    for (const [, noms, source] of lire(f).matchAll(/composes:\s*([^;]+?)(?:\s+from\s+"\.\/([^"]+)")?;/g))
      for (const nom of noms.split(/\s+/)) expect(classes.get(source ?? f), `${nom} dans ${source ?? f}`).toContain(nom);
  });

  it.each(readdirSync(ECRAN).filter((f) => f.endsWith(".tsx")))("%s ne demande que des classes qui existent", (f) => {
    const code = lire(f);
    for (const [, nom, feuille] of code.matchAll(/import (\w+) from "\.\/([^"]+\.module\.css)"/g))
      for (const [, classe] of code.matchAll(new RegExp(`(?<![./"\\w])${nom}\\.(\\w+)`, "g")))
        expect(classes.get(feuille), `${classe} dans ${feuille}`).toContain(classe);
  });
});
