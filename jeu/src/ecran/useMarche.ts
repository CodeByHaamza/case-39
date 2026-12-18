"use client";
/** La marche : un clic donne un but, et l'inspecteur y va, image par image. Les fleches le dirigent aussi. */
import { useEffect, useEffectEvent, useRef, type KeyboardEvent } from "react";
import { HAUTEUR, type Decor, type Objet, type Point, type Sens } from "./decors";
import { dessiner, type Planches, type Scene } from "./dessin";
import { auSol, avancer, deDos, echelle, parcouru, pasDe } from "./marche";
import { jouer } from "./son";
import { voile } from "./vivant";

/** Un appui sur une fleche, en pixels du decor. */
const FLECHES: Record<string, Point> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };

interface Props extends Pick<Scene, "restes" | "neufs"> {
  decor: Decor;
  /** Sans mouvement, il arrive d'un coup, et rien ne bouge. */
  calme: boolean;
  loupe: boolean;
  /** L'objet ou il se tient deja. Sans lui, il entre. */
  depuis?: Objet;
  onArrive: (o: Objet) => void;
}

const charger = (src: string) => Object.assign(new Image(), { src });

export function useMarche({ decor, calme, loupe, restes, neufs, depuis, onArrive }: Props) {
  const plan = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const lui = useRef<{ ou: Point; sens: Sens; dos: boolean; chemin: number; but: Point | null; objet: Objet | null; ombre: number }>({
    ou: depuis?.pied ?? decor.entree,
    sens: depuis?.sens ?? 1,
    dos: depuis?.dos ?? false,
    // Ce que ses pieds ont fait depuis qu'il est parti : le pas en depend, pas l'horloge.
    chemin: 0,
    but: depuis ? null : decor.arrivee,
    objet: null,
    ombre: 0,
  });
  const tenues = useRef(new Set<string>());

  /** Un pas, puis une image. */
  const tour = useEffectEvent((g: CanvasRenderingContext2D, planches: Planches, t: number, dt: number) => {
    const l = lui.current;
    if (!calme) for (const f of tenues.current) pousser(f);
    const { but } = l;
    if (but) {
      if (Math.abs(but[0] - l.ou[0]) > 0.5) l.sens = but[0] > l.ou[0] ? 1 : -1;
      l.dos = deDos(l.ou, but);
      const avant = l.ou;
      const pas = pasDe(l.chemin);
      l.ou = calme ? but : avancer(decor, avant, but, dt);
      l.chemin += parcouru(decor, avant, l.ou);
      // Un pied se pose toutes les quatre images. On l'entend du cote ou il marche.
      const pose = pasDe(l.chemin);
      if (!calme && pose !== pas && pose % 4 === 0)
        jouer(decor.pluie ? "pasMouille" : decor.dalles ? "pasDur" : "pasBois", {
          force: 0.35 * echelle(decor, l.ou[1]),
          vite: 0.94 + 0.12 * Math.random(),
          cote: (l.ou[0] / decor.largeur - 0.5) * 0.8,
        });
      if (l.ou[0] === but[0] && l.ou[1] === but[1]) {
        const { objet } = l;
        l.but = l.objet = null;
        l.chemin = 0;
        if (objet) {
          l.sens = objet.sens;
          l.dos = objet.dos ?? false;
          onArrive(objet);
        }
      }
    }
    l.ombre = voile(l.ombre, loupe, calme ? Infinity : dt);
    const [x, y] = l.ou;
    // On change de piece : le plan est deja parti, et cette image etait encore dans la file.
    if (!plan.current) return;
    const { style } = plan.current;
    style.setProperty("--x", x.toFixed(1));
    style.setProperty("--y", y.toFixed(1));
    style.setProperty("--tete", (y - 100 * echelle(decor, y)).toFixed(1));
    const scene: Scene = { ou: l.ou, sens: l.sens, dos: l.dos, pas: l.but && pasDe(l.chemin), restes, neufs, loupe: l.ombre, fixe: calme };
    dessiner(g, decor, scene, planches, calme ? 0 : t);
  });

  useEffect(() => {
    const g = toile.current!.getContext("2d")!;
    const ombre = Object.assign(document.createElement("canvas"), { width: decor.largeur, height: HAUTEUR });
    const planches: Planches = {
      lui: charger("/img/inspecteur.png"),
      gens: charger("/img/gens.png"),
      devant: decor.devant ? charger(decor.devant.image) : null,
      ombre,
    };
    const debut = performance.now();
    let avant = debut;
    let id = requestAnimationFrame(function boucle(t) {
      // Un onglet reste derriere longtemps : il reprend ou il en etait, sans bond.
      tour(g, planches, (t - debut) / 1000, Math.min(0.05, Math.max(0, t - avant) / 1000));
      avant = t;
      id = requestAnimationFrame(boucle);
    });
    return () => cancelAnimationFrame(id);
  }, [decor]);

  function pousser(fleche: string) {
    const l = lui.current;
    const [dx, dy] = FLECHES[fleche];
    // Sans mouvement, deux appuis entre deux images comptent tous les deux.
    const [x, y] = calme && l.but ? l.but : l.ou;
    l.but = auSol(decor, [x + dx, y + dy]);
    l.objet = null;
  }

  return {
    plan,
    toile,
    /** Va la. Le meme objet, vise une deuxieme fois en chemin : il y est deja. */
    aller(p: Point, objet: Objet | null = null, vite = false) {
      const l = lui.current;
      const but = auSol(decor, p);
      if (vite || (objet && l.objet === objet)) l.ou = but;
      l.but = but;
      l.objet = objet;
    },
    /** Rend vrai si la touche etait une fleche. */
    appuyer(e: KeyboardEvent): boolean {
      if (!(e.key in FLECHES)) return false;
      e.preventDefault();
      if (!tenues.current.has(e.key) || calme) pousser(e.key);
      tenues.current.add(e.key);
      return true;
    },
    lacher: (e?: KeyboardEvent) => void (e ? tenues.current.delete(e.key) : tenues.current.clear()),
  };
}
