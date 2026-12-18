"use client";
/** Chez l'inspecteur : tout y commence. La porte mene au club, le liege est au mur, et la table cache le reste. */
import { useMemo, useState } from "react";
import type { Langue } from "../moteur/langues";
import { CABINET, CABINET_NEIGE, type Decor, type Objet } from "./decors";
import { memoire } from "./memoire";
import { Plateau } from "./Plateau";
import type { Textes } from "./textes";
import { Tiroir } from "./Tiroir";

/** Ce qu'il y avait dans le tiroir, pose sur les papiers : la seule tache de couleur de la piece. On peut le reprendre. */
const avecTrouvaille = (d: Decor): Decor => ({
  ...d,
  objets: d.objets.flatMap((o): Objet[] =>
    o.cle === "table" ? [o, { cle: "trouvaille", zone: [266, 126, 22, 20], pied: [262, 190], sens: 1, dos: true }] : [o],
  ),
  bibelots: [
    {
      ou: [272, 131],
      pied: 183,
      taches: [
        ["#0c0b10", "M3 0h4v1h2v1h1v7H9v1H7v1H3v-1H1V9H0V2h1V1h2z"],
        ["#fdfaf0", "M3 1h2v1H3zM5 2h2v1H5z"],
        ["#ffd21f", "M5 1h2v1H5zM1 2h2v1H1zM7 7h2v1H7z"],
        ["#1f5fe0", "M3 2h2v1H3zM7 2h2v1H7zM3 3h4v1H3z"],
        ["#12a85a", "M1 4h2v2H1zM3 7h1v2H3z"],
        ["#e0142a", "M3 5h1v2H3zM1 7h2v1H1zM6 5h1v2H6z"],
        ["#ff7a1a", "M7 4h2v2H7zM6 8h1v1H6z"],
      ],
    },
  ],
});

interface Props {
  langue: Langue;
  t: Textes;
  /** Les cartes en main, pas encore punaisees. */
  enMain: number;
  /** Le cafe : pas encore merite, chaud, ou froid quand l'affaire est close. */
  cafe: "trop tot" | "chaud" | "froid";
  /** D'ou il vient : de la porte, du liege ou de la table. */
  depuis: string;
  neige: boolean;
  /** Ouvrir le classeur. Absent tant qu'il n'y a qu'une affaire : il n'a alors rien a montrer. */
  onClasseur?: () => void;
  onSortir: () => void;
  onTableau: () => void;
  onTable: () => void;
  onCafe: () => void;
}

export function Cabinet({ langue, t, enMain, cafe, depuis, neige, onClasseur, onSortir, onTableau, onTable, onCafe }: Props) {
  const m = t.cabinet;
  const [tiroir, setTiroir] = useState(false);
  /** Ce qu'il y avait dans le tiroir a sa place sur la table. */
  const [trouve, setTrouve] = useState(() => memoire.tiroir() !== null);
  const decor = useMemo(() => {
    const ici = neige ? CABINET_NEIGE : CABINET;
    return trouve ? avecTrouvaille(ici) : ici;
  }, [neige, trouve]);
  function arrive(o: Objet) {
    if (o.cle === "liege") onTableau();
    else if (o.cle === "table") onTable();
    else if (o.cle === "tiroir" && trouve) return { phrase: m.tiroirVide };
    else if (o.cle === "tiroir" || o.cle === "trouvaille") setTiroir(true);
    else if (o.cle === "classeur" && onClasseur) onClasseur();
    else if (o.cle !== "cafetiere") return { phrase: m.remarques[o.cle as keyof typeof m.remarques] };
    else if (cafe !== "chaud") return { phrase: cafe === "froid" ? m.cafeFroid : m.pasDeCafe };
    else onCafe();
    return null;
  }
  return (
    <>
      <Plateau
        decor={decor}
        nom={m.nom}
        texte={m.texte}
        t={t}
        geste={(o) =>
          (o.cle === "classeur" && onClasseur ? t.classeur.ouvrir : m.gestes[o.cle]) ??
          t.promenade.regarder(m.objets[o.cle as keyof typeof m.objets])
        }
        etat={(o) => (o.cle === "liege" && enMain > 0 ? ` (${m.aPunaiser(enMain)})` : "")}
        aide={t.promenade.aide}
        depuis={depuis === "porte" ? undefined : depuis}
        papiers={enMain > 0 ? { liege: String(enMain) } : undefined}
        onArrive={arrive}
        onSortir={onSortir}
      />
      {tiroir && <Tiroir langue={langue} t={t} onOuvert={() => setTrouve(true)} onFermer={() => setTiroir(false)} />}
    </>
  );
}
