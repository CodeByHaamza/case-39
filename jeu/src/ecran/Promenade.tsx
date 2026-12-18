"use client";
/** Un lieu du club ou l'on marche, plein ecran : ce qu'on y ramasse, et qui l'on y croise. */
import type { VueLieu } from "../moteur/vue";
import type { Decor, Mots, Objet } from "./decors";
import { Plateau, type Dit } from "./Plateau";
import { Scene } from "./Scene";
import type { Textes } from "./textes";

interface Props {
  lieu: VueLieu;
  decor: Decor;
  mots: Mots;
  /** Le nom de chaque suspect. */
  noms: ReadonlyMap<string, string>;
  /** Les suspects qui ont quelque chose a dire, ici ou ailleurs. */
  neufs: readonly string[];
  t: Textes;
  /** Ce que dit le serveur : montre ici si rien n'a pu se faire. */
  message: string;
  /** Rend faux si rien n'a ete ramasse. */
  onRamasser: (rang: number) => Promise<boolean>;
  /** Rend faux s'il n'a pas pu repondre. */
  onParler: (qui: string) => Promise<boolean>;
  onRelire: (carte: string) => void;
  onFermer: () => void;
}

export function Promenade({ lieu, decor, mots, noms, neufs, t, message, onRamasser, onParler, onRelire, onFermer }: Props) {
  const p = t.promenade;
  const tenue = (o: Objet) => (o.rang === undefined ? null : lieu.objets[o.rang]);
  const restes = decor.objets.flatMap((o) => (o.rang === undefined || lieu.objets[o.rang] ? [] : [o.rang]));
  const aDire = decor.objets.flatMap((o) => (o.qui && neufs.includes(o.qui) ? [o.qui] : []));
  const fini = restes.length === 0 && aDire.length === 0;

  async function arrive(o: Objet): Promise<Dit> {
    if (!o.qui && o.rang === undefined) return { phrase: mots.remarques[o.cle] };
    const carte = tenue(o);
    if (carte) {
      onRelire(carte);
      return null;
    }
    if (!(await (o.qui ? onParler(o.qui) : onRamasser(o.rang!)))) return "echec";
    // Le dernier : il le dit, une fois la photo rangee.
    return !o.qui && restes.length === 1 && aDire.length === 0 ? { phrase: mots.vide } : null;
  }

  return (
    <Scene titre={lieu.nom} onFermer={onFermer}>
      <Plateau
        decor={decor}
        nom={lieu.nom}
        texte={lieu.texte}
        t={t}
        restes={restes}
        aDire={aDire}
        geste={(o) => (o.qui ? p.parler(noms.get(o.qui) ?? o.qui) : p.regarder(mots.objets[o.cle]))}
        etat={(o) => (tenue(o) ? ` (${t.fait})` : o.qui && aDire.includes(o.qui) ? ` (${t.nouveau})` : "")}
        aide={fini ? mots.vide : p.aide}
        fini={fini}
        message={message}
        loupable
        compte={p.trouves(lieu.objets.filter(Boolean).length, lieu.objets.length)}
        onArrive={arrive}
        onSortir={onFermer}
      />
    </Scene>
  );
}
