/** La phrase que lit le joueur apres chaque action, ou chaque erreur. */
import type { Retour } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import type { Textes } from "./textes";

const titres = (ids: string[], v: VuePartie) => ids.map((id) => v.cartes.find((c) => c.id === id)?.titre ?? id).join(", ");

const nouveau = (ids: string[], v: VuePartie, t: Textes) => (ids.length ? `${t.nouvelles} ${titres(ids, v)}.` : "");

export function messageRetour(r: Retour, v: VuePartie, t: Textes): string {
  switch (r.type) {
    case "fouille":
    case "interrogatoire":
      return r.nouvelles.length ? nouveau(r.nouvelles, v, t) : t.rien;
    case "verdict": {
      if (!r.tient) return `${t.tientPas} ${r.gratuit ? t.gratuit : t.penalite}`;
      const lieux = r.lieux.map((id) => t.lieuOuvert(v.lieux.find((l) => l.id === id)?.nom ?? id));
      return [t.tient(r.liens.length), nouveau(r.nouvelles, v, t), ...lieux, v.fini ? t.fini : ""].filter(Boolean).join(" ");
    }
    case "accusation":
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
  if (code === "fil_deja_valide") return t.dejaValide;
  if (code === "fil_en_double") return t.enDouble;
  return t.erreur;
}

/** Ces erreurs-la ne se corrigent pas : la partie repart de zero. */
export const partieIrrecuperable = (code: string) => code === "affaire_changee" || code === "sauvegarde_invalide";
