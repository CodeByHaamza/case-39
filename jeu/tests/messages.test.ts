import { describe, expect, it } from "vitest";
import { jouer, nouvellePartie } from "../src/moteur/partie";
import { vue } from "../src/moteur/vue";
import { messageErreur, messageRetour } from "../src/ecran/messages";
import { TEXTES } from "../src/ecran/textes";
import { filDuLien, joue, toutJouer } from "./jouer";
import { chargerAffaire } from "./outils";

const a = chargerAffaire("en");
const t = TEXTES.en;
const depart = nouvellePartie(a);

describe("la phrase apres une action", () => {
  it("nomme les cartes trouvees en fouillant", () => {
    const p = joue(a, depart, { type: "fouiller", lieu: "salle" });
    const m = messageRetour({ type: "fouille", lieu: "salle", nouvelles: ["I1"] }, vue(a, p), t);
    expect(m).toBe("New: The coat check.");
  });

  it("dit qu'il n'y a rien de neuf", () => {
    expect(messageRetour({ type: "fouille", lieu: "salle", nouvelles: [] }, vue(a, depart), t)).toBe(t.rien);
  });

  it("annonce un trio qui tient, ses cartes rouges et le lieu qui s'ouvre", () => {
    const avant = toutJouer(a, depart);
    const r = jouer(a, avant, { type: "proposer", fils: [1, 2, 4].map((n) => filDuLien(a, avant, n)) });
    const v = vue(a, r.partie);
    const m = messageRetour(r.retour, v, t);
    expect(m.startsWith("All three hold. New: ")).toBe(true);
    expect(m).toContain(`Now open: ${v.lieux.find((l) => l.id === "regie")!.nom}.`);
  });

  it("dit si le refus est offert ou s'il coute", () => {
    const v = vue(a, depart);
    expect(messageRetour({ type: "verdict", tient: false, gratuit: true }, v, t)).toBe(`${t.tientPas} ${t.gratuit}`);
    expect(messageRetour({ type: "verdict", tient: false, gratuit: false }, v, t)).toBe(`${t.tientPas} ${t.penalite}`);
  });

  it("au deuxieme refus de suite, dit combien de fils tiennent", () => {
    const m = (justes: number) => messageRetour({ type: "verdict", tient: false, gratuit: false, justes }, vue(a, depart), t);
    expect(m(0)).toBe(`${t.tientPas} Threads that hold: 0 out of 3. ${t.penalite}`);
    expect(m(2)).toBe(`${t.tientPas} Threads that hold: 2 out of 3. ${t.penalite}`);
  });

  it("explique une erreur de methode, et nomme le fil deja prouve", () => {
    const v = vue(a, toutJouer(a, depart));
    expect(messageRetour({ type: "conseil", quoi: "meme_lien" }, v, t)).toBe("Two of these threads prove the same thing. One is enough.");
    expect(messageRetour({ type: "conseil", quoi: "accord" }, v, t)).toContain("agree");
    const m = messageRetour({ type: "conseil", quoi: "deja", fil: { de: "T2", vers: "D3" } }, v, t);
    expect(m).toBe("You already proved that: Miss Bell — The register tape. Pull another thread.");
  });

  it("rend le dernier indice du cafe, ou le froid", () => {
    const p = joue(a, depart, { type: "boire" });
    const v = vue(a, p);
    expect(messageRetour({ type: "cafe", froid: false, lien: 4, rang: 0, reste: 2 }, v, t)).toBe(`${t.gorgee} ${v.cafe.indices[0]}`);
    expect(messageRetour({ type: "cafe", froid: true }, v, t)).toBe(t.froid);
  });
});

describe("la phrase apres une erreur", () => {
  it("parle de la ligne quand le serveur ne repond pas", () => {
    expect(messageErreur("reseau", t)).toBe(t.hsServeur);
    expect(messageErreur("serveur", t)).toBe(t.hsServeur);
  });

  it("explique les fils refuses avant d'etre proposes", () => {
    expect(messageErreur("fil_en_double", t)).toBe(t.enDouble);
    expect(messageErreur("lieu_ferme", t)).toBe(t.erreur);
  });

  it("previent quand la partie ne peut pas etre reprise", () => {
    expect(messageErreur("affaire_changee", t)).toBe(t.affaireChangee);
    expect(messageErreur("sauvegarde_invalide", t)).toBe(t.partiePerdue);
  });
});
