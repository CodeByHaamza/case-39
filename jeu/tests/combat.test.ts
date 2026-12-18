/** Le corps a corps : on esquive du bon cote, on frappe dans l'ouverture, et trois coups suffisent. */
import { describe, expect, test } from "vitest";
import { abri, ASSAUTS, COUPS, DEBUT, esquiver, frapper, issue, jusqua, phase, prochain, type Etat } from "../src/ecran/combat";
import { ISSUES } from "../src/moteur/affaire";

/** Laisse filer le temps jusqu'au debut d'une phase de l'assaut en cours. */
const attendre = (e: Etat, quoi: ReturnType<typeof phase>) => {
  let suite = e;
  for (let i = 0; i < 2000 && phase(suite) !== quoi && !issue(suite); i++) suite = jusqua(suite, suite.t + 0.01);
  return suite;
};
/** Un assaut bien joue : on part de l'autre cote, puis on frappe. */
const bien = (e: Etat) => {
  const arme = attendre(e, "arme");
  return frapper(attendre(esquiver(arme, abri(ASSAUTS[arme.n % ASSAUTS.length])), "ouvert"));
};

describe("le corps a corps", () => {
  test("trois esquives et trois coups l'assomment", () => {
    let e = DEBUT;
    for (let i = 1; i <= COUPS; i++) {
      expect(issue(e)).toBeNull();
      e = bien(e);
      expect([e.donnes, e.recus]).toEqual([i, 0]);
    }
    expect(issue(e)).toBe("assomme");
  });

  test("sans bouger, trois assauts le blessent", () => {
    const e = jusqua(DEBUT, 60);
    expect([e.donnes, e.recus]).toEqual([0, COUPS]);
    expect(issue(e)).toBe("blesse");
  });

  test("du mauvais cote, on prend le coup, et il n'y a pas d'ouverture", () => {
    const arme = attendre(DEBUT, "arme");
    const e = attendre(esquiver(arme, ASSAUTS[0].cote), "garde");
    expect([e.n, e.recus]).toEqual([1, 1]);
  });

  test("frapper dans sa garde ne fait rien, et coute l'esquive de cet assaut", () => {
    const arme = attendre(DEBUT, "arme");
    const e = frapper(arme);
    expect(e.donnes).toBe(0);
    expect(attendre(esquiver(e, abri(ASSAUTS[0])), "garde").recus).toBe(1);
  });

  test("on ne change pas d'avis : la premiere esquive compte", () => {
    const [a] = ASSAUTS;
    const e = esquiver(esquiver(attendre(DEBUT, "arme"), abri(a)), a.cote);
    expect(attendre(e, "ouvert").recus).toBe(0);
  });

  test("une ouverture ne donne qu'un coup", () => {
    const e = bien(DEBUT);
    expect(frapper(e).donnes).toBe(1);
  });

  test("une ouverture manquee ne coute rien : il revient", () => {
    const arme = attendre(DEBUT, "arme");
    const ouvert = attendre(esquiver(arme, abri(ASSAUTS[0])), "ouvert");
    const e = attendre(ouvert, "garde");
    expect([e.n, e.donnes, e.recus]).toEqual([1, 0, 0]);
  });

  test("le temps avance d'un trait ou par petits pas, c'est pareil", () => {
    let pas = DEBUT;
    for (let i = 1; i <= 700; i++) pas = jusqua(pas, i / 100);
    const trait = jusqua(DEBUT, 7);
    expect([pas.n, pas.recus, phase(pas)]).toEqual([trait.n, trait.recus, phase(trait)]);
  });

  test("on a toujours le temps de voir venir, et les deux cotes servent", () => {
    for (const a of ASSAUTS) expect(a.arme).toBeGreaterThanOrEqual(0.55);
    expect(new Set(ASSAUTS.map((a) => a.cote))).toEqual(new Set([-1, 1]));
  });

  test("sans mouvements, le temps ne s'arrete que quand il y a un choix a faire", () => {
    // Il arme : on choisit. Bien parti, il est ouvert : on choisit encore. Puis l'assaut d'apres.
    let e = prochain(DEBUT);
    expect([e.n, phase(e)]).toEqual([0, "arme"]);
    e = prochain(esquiver(e, abri(ASSAUTS[0])));
    expect([e.n, phase(e), e.recus]).toEqual([0, "ouvert", 0]);
    e = prochain(frapper(e));
    expect([e.n, phase(e), e.donnes]).toEqual([1, "arme", 1]);
    // Mal parti, ou trop presse : on prend le coup, et on passe au suivant.
    e = prochain(esquiver(e, ASSAUTS[1].cote));
    expect([e.n, phase(e), e.recus]).toEqual([2, "arme", 1]);
    e = prochain(frapper(e));
    expect([e.n, phase(e), e.recus]).toEqual([3, "arme", 2]);
    e = prochain(esquiver(e, ASSAUTS[3].cote));
    expect(issue(e)).toBe("blesse");
  });

  test("le serveur connait ces deux fins", () => {
    expect([issue(bien(bien(bien(DEBUT)))), issue(jusqua(DEBUT, 60))]).toEqual([...ISSUES.combat]);
  });
});
