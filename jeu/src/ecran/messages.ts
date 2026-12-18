/** La phrase que lit le joueur apres chaque action, ou chaque erreur. */
import type { Paire, Retour } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import type { Textes } from "./textes";

const titres = (ids: string[], v: VuePartie, entre = ", ") => ids.map((id) => v.cartes.find((c) => c.id === id)?.titre ?? id).join(entre);

/** Un lien deja prouve n'est plus un secret : on montre lequel des fils le repete. */
export const dejaProuve = (f: Paire, v: VuePartie, t: Textes) => t.dejaValide(titres([f.de, f.vers], v, " — "));

const nouveau = (ids: string[], v: VuePartie, t: Textes) => (ids.length ? `${t.nouvelles} ${titres(ids, v)}.` : "");

export function messageRetour(r: Retour, v: VuePartie, t: Textes): string {
  switch (r.type) {
    case "fouille":
    case "interrogatoire":
      return r.nouvelles.length ? nouveau(r.nouvelles, v, t) : t.rien;
    case "verdict": {
      if (!r.tient)
        return [t.tientPas, r.justes === undefined ? "" : t.justes(r.justes, v.tailleTrio), r.gratuit ? t.gratuit : t.penalite]
          .filter(Boolean)
          .join(" ");
      const lieux = r.lieux.map((id) => t.lieuOuvert(v.lieux.find((l) => l.id === id)?.nom ?? id));
      return [t.tient(r.liens.length), nouveau(r.nouvelles, v, t), ...lieux, v.fini ? t.fini : ""].filter(Boolean).join(" ");
    }
    case "empreinte":
      return r.juste ? nouveau(r.nouvelles, v, t) : `${t.empreinte.faux} ${r.gratuit ? t.gratuit : t.penalite}`;
    case "conseil":
      if (r.quoi === "deja") return dejaProuve(r.fil, v, t);
      return r.quoi === "accord" ? t.accord : t.memeLien;
    case "accusation":
    case "duel":
      return t.affaireClose;
    case "cafe":
      return r.froid ? t.froid : `${t.gorgee} ${v.cafe.indices.at(-1) ?? ""}`.trim();
  }
}

export function messageErreur(code: string, t: Textes): string {
  if (code === "reseau" || code === "serveur" || code === "secret_manquant") return t.hsServeur;
  if (code === "partie_close") return t.affaireClose;
  if (code === "affaire_changee") return t.affaireChangee;
  if (code === "sauvegarde_invalide") return t.partiePerdue;
  if (code === "affaire_fermee") return t.classeur.ferme;
  if (code === "fil_en_double") return t.enDouble;
  return t.erreur;
}

/** Ces erreurs-la ne se corrigent pas : la partie repart de zero. */
export const partieIrrecuperable = (code: string) => code === "affaire_changee" || code === "sauvegarde_invalide";
