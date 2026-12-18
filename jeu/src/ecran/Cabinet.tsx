"use client";
/** Chez l'inspecteur : tout y commence. La porte mene au club, le liege est au mur, et la table cache le reste. */
import { CABINET, type Objet } from "./decors";
import { Plateau } from "./Plateau";
import type { Textes } from "./textes";

interface Props {
  t: Textes;
  /** Les cartes en main, pas encore punaisees. */
  enMain: number;
  /** Le cafe : pas encore merite, chaud, ou froid quand l'affaire est close. */
  cafe: "trop tot" | "chaud" | "froid";
  /** D'ou il vient : de la porte, du liege ou de la table. */
  depuis: string;
  onSortir: () => void;
  onTableau: () => void;
  onTable: () => void;
  onCafe: () => void;
}

export function Cabinet({ t, enMain, cafe, depuis, onSortir, onTableau, onTable, onCafe }: Props) {
  const m = t.cabinet;
  function arrive(o: Objet) {
    if (o.cle === "liege") onTableau();
    else if (o.cle === "table") onTable();
    else if (o.cle !== "cafetiere") return { phrase: m.remarques[o.cle as keyof typeof m.remarques] };
    else if (cafe !== "chaud") return { phrase: cafe === "froid" ? m.cafeFroid : m.pasDeCafe };
    else onCafe();
    return null;
  }
  return (
    <Plateau
      decor={CABINET}
      nom={m.nom}
      texte={m.texte}
      t={t}
      geste={(o) => m.gestes[o.cle] ?? t.promenade.regarder(m.objets[o.cle as keyof typeof m.objets])}
      etat={(o) => (o.cle === "liege" && enMain > 0 ? ` (${m.aPunaiser(enMain)})` : "")}
      aide={t.promenade.aide}
      depuis={depuis === "porte" ? undefined : depuis}
      papiers={enMain > 0 ? { liege: String(enMain) } : undefined}
      onArrive={arrive}
      onSortir={onSortir}
    />
  );
}
