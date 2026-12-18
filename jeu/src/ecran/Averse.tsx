"use client";
/** La pluie sur le plan du club, et le reverbere de la ruelle. Dessinee a la taille du plan, puis agrandie sans lissage. */
import { useEffect, useRef } from "react";
import { lumiere } from "./ambiance";
import { gouttes, HAUT, LARGE } from "./gouttes";
import styles from "./club.module.css";
import type { Lueur } from "./decors";
import { useReglages } from "./reglages";

/** La pluie n'a pas besoin de plus, et un telephone respire. */
const PAR_SECONDE = 24;
const REVERBERE: Lueur = { ou: [343, 183], rayon: 46, haut: 0.5, couleur: "255, 240, 208", force: 0.2, neon: true };

function dessiner(g: CanvasRenderingContext2D, t: number) {
  g.clearRect(0, 0, LARGE, HAUT);
  lumiere(g, REVERBERE, t);
  g.fillStyle = "rgba(178, 174, 196, 0.42)";
  for (const [x, y] of gouttes(t)) g.fillRect(x, y, 1, 1);
}

export function Averse({ actif }: { actif: boolean }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const { calme } = useReglages();

  useEffect(() => {
    const g = toile.current!.getContext("2d")!;
    if (calme || !actif) return dessiner(g, 0);
    let derniere = -1;
    let id = requestAnimationFrame(function boucle(ms) {
      const image = Math.floor((ms / 1000) * PAR_SECONDE);
      if (image !== derniere) dessiner(g, image / PAR_SECONDE);
      derniere = image;
      id = requestAnimationFrame(boucle);
    });
    return () => cancelAnimationFrame(id);
  }, [calme, actif]);

  return <canvas ref={toile} className={styles.pluie} width={LARGE} height={HAUT} aria-hidden="true" />;
}
