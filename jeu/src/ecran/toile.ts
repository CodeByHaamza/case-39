"use client";
/** Une toile de pixels qui prend la place qu'on lui donne, et qu'on redessine a chaque image. La poursuite et le corps a corps s'en servent. */
import { useEffect, useEffectEvent, useRef } from "react";
import { HAUTEUR } from "./decors";

/** Le pinceau, les planches dans l'ordre demande, puis le temps depuis l'image d'avant et depuis toujours, en secondes. */
type Dessin = (g: CanvasRenderingContext2D, planches: HTMLImageElement[], dt: number, t: number) => void;

interface Options {
  /** Elle ne montre jamais moins large que ca, en pixels du jeu. */
  etroit?: number;
  /** Ni plus large que ca : au-dela, elle coupe le haut et le bas. */
  large?: number;
  /** Sur un ecran en hauteur, elle grandit vers le haut au lieu de couper les cotes. */
  grandit?: boolean;
}

/** Rien ne se dessine tant qu'il manque une planche. */
export function useToile(
  sources: readonly (string | null | undefined)[],
  dessin: Dessin,
  { etroit = 190, large = 520, grandit = false }: Options = {},
) {
  const toile = useRef<HTMLCanvasElement>(null);
  const image = useEffectEvent(dessin);
  const liste = sources.map((s) => s ?? "").join("\n");
  useEffect(() => {
    const c = toile.current!;
    const g = c.getContext("2d")!;
    const planches = liste.split("\n").map((src) => (src ? Object.assign(new Image(), { src }) : null));
    let avant = performance.now();
    const peindre = (ms: number) => {
      // Un onglet qu'on a quitte ne rattrape pas son retard d'un coup.
      const dt = Math.min(0.05, Math.max(0, ms - avant) / 1000);
      avant = ms;
      const pretes = planches.filter((p): p is HTMLImageElement => !!p?.complete && p.naturalWidth > 0);
      if (pretes.length === planches.length) image(g, pretes, dt, ms / 1000);
    };
    const tailler = () => {
      // Aussi large que l'ecran le veut, sans jamais etirer les pixels.
      const w = Math.round(Math.max(etroit, Math.min(large, (HAUTEUR * c.clientWidth) / Math.max(1, c.clientHeight))));
      const h = grandit ? Math.round(Math.max(HAUTEUR, (w * c.clientHeight) / Math.max(1, c.clientWidth))) : HAUTEUR;
      if (c.width === w && c.height === h) return;
      // Changer sa taille l'efface : on la repeint tout de suite, sinon elle clignote.
      [c.width, c.height] = [w, h];
      peindre(avant);
    };
    const guetteur = new ResizeObserver(tailler);
    guetteur.observe(c);
    tailler();
    let id = requestAnimationFrame(function boucle(ms) {
      peindre(ms);
      id = requestAnimationFrame(boucle);
    });
    return () => {
      cancelAnimationFrame(id);
      guetteur.disconnect();
    };
  }, [liste, etroit, large, grandit]);
  return toile;
}
