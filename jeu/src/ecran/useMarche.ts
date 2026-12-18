"use client";
/** La marche : un clic donne un but, et l'inspecteur y va, image par image. Les fleches le dirigent aussi. */
import { useEffect, useEffectEvent, useRef, type KeyboardEvent } from "react";
import type { Decor, Objet, Point } from "./decors";
import { dessiner, type Scene } from "./dessin";
import { auSol, avancer, deDos, echelle, parcouru, pasDe } from "./marche";

/** Un appui sur une fleche, en pixels du decor. */
const FLECHES: Record<string, Point> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] };

interface Props {
  decor: Decor;
  /** Sans mouvement, il arrive d'un coup, et rien ne bouge. */
  calme: boolean;
  eclats: readonly Point[];
  onArrive: (o: Objet) => void;
}

export function useMarche({ decor, calme, eclats, onArrive }: Props) {
  const plan = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const lui = useRef<{ ou: Point; sens: 1 | -1; dos: boolean; chemin: number; but: Point | null; objet: Objet | null }>({
    ou: decor.entree,
    sens: 1,
    dos: false,
    // Ce que ses pieds ont fait depuis qu'il est parti : le pas en depend, pas l'horloge.
    chemin: 0,
    but: decor.arrivee,
    objet: null,
  });
  const tenues = useRef(new Set<string>());

  /** Un pas, puis une image. */
  const tour = useEffectEvent((g: CanvasRenderingContext2D, planche: HTMLImageElement, t: number, dt: number) => {
    const l = lui.current;
    if (!calme) for (const f of tenues.current) pousser(f);
    const { but } = l;
    if (but) {
      if (Math.abs(but[0] - l.ou[0]) > 0.5) l.sens = but[0] > l.ou[0] ? 1 : -1;
      l.dos = deDos(l.ou, but);
      const avant = l.ou;
      l.ou = calme ? but : avancer(decor, avant, but, dt);
      l.chemin += parcouru(decor, avant, l.ou);
      if (l.ou[0] === but[0] && l.ou[1] === but[1]) {
        const { objet } = l;
        l.but = l.objet = null;
        l.chemin = 0;
        if (objet) {
          l.sens = objet.sens;
          l.dos = false;
          onArrive(objet);
        }
      }
    }
    const [x, y] = l.ou;
    const style = plan.current!.style;
    style.setProperty("--x", x.toFixed(1));
    style.setProperty("--y", y.toFixed(1));
    style.setProperty("--tete", (y - 100 * echelle(decor, y)).toFixed(1));
    const scene: Scene = { x, y, sens: l.sens, dos: l.dos, pas: l.but && pasDe(l.chemin), eclats };
    dessiner(g, decor, scene, planche, calme ? 0 : t);
  });

  useEffect(() => {
    const g = toile.current!.getContext("2d")!;
    const planche = Object.assign(new Image(), { src: "/img/inspecteur.png" });
    const debut = performance.now();
    let avant = debut;
    let id = requestAnimationFrame(function boucle(t) {
      // Un onglet reste derriere longtemps : il reprend ou il en etait, sans bond.
      tour(g, planche, (t - debut) / 1000, Math.min(0.05, Math.max(0, t - avant) / 1000));
      avant = t;
      id = requestAnimationFrame(boucle);
    });
    return () => cancelAnimationFrame(id);
  }, []);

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
