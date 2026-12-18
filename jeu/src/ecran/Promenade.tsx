"use client";
/** Un lieu ou l'on marche, plein ecran : ce qu'on y ramasse, qui l'on y croise, et les portes vers les pieces d'a cote. */
import type { VueLieu } from "../moteur/vue";
import type { Decor, Mots, Objet } from "./decors";
import { Plateau, type Dit } from "./Plateau";
import { Scene } from "./Scene";
import type { Textes } from "./textes";

interface Props {
  lieu: VueLieu;
  decor: Decor;
  mots: Mots;
  /** La piece d'ou il vient, s'il a passe une porte. */
  depuis?: string;
  /** Les lieux dont la porte est fermee a cle. */
  fermes: readonly string[];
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
  /** Passe dans la piece d'a cote. Rend faux si la ligne est coupee. */
  onPasser: (lieu: string) => Promise<boolean>;
  onFermer: () => void;
}

export function Promenade(props: Props) {
  const { lieu, decor, mots, depuis, fermes, noms, neufs, t, message, onRamasser, onParler, onRelire, onPasser, onFermer } = props;
  const p = t.promenade;
  const tenue = (o: Objet) => (o.rang === undefined ? null : lieu.objets[o.rang]);
  const restes = decor.objets.flatMap((o) => (o.rang === undefined || lieu.objets[o.rang] ? [] : [o.rang]));
  const aDire = decor.objets.flatMap((o) => (o.qui && neufs.includes(o.qui) ? [o.qui] : []));
  const fini = restes.length === 0 && aDire.length === 0;

  /** La piece derriere cette porte, si c'en est une. */
  const derriere = (o: Objet) => (typeof o.mene === "string" ? o.mene : null);
  const close = (o: Objet) => fermes.includes(derriere(o) ?? "");

  async function arrive(o: Objet, passer: () => Promise<void>): Promise<Dit> {
    const suivante = derriere(o);
    if (suivante && !close(o)) {
      await passer();
      return (await onPasser(suivante)) ? null : "echec";
    }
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
        geste={(o) => (o.qui ? p.parler(noms.get(o.qui) ?? o.qui) : (o.mene ? p.ouvrir : p.regarder)(mots.objets[o.cle]))}
        etat={(o) => (close(o) ? ` (${t.ferme})` : tenue(o) ? ` (${t.fait})` : o.qui && aDire.includes(o.qui) ? ` (${t.nouveau})` : "")}
        aide={fini ? mots.vide : p.aide}
        fini={fini}
        message={message}
        depuis={depuis && decor.objets.find((o) => o.mene === depuis)?.cle}
        loupable
        compte={p.trouves(lieu.objets.filter(Boolean).length, lieu.objets.length)}
        onArrive={arrive}
        onSortir={onFermer}
      />
    </Scene>
  );
}
