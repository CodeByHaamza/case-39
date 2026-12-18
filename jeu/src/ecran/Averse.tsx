"use client";
/** Le temps qu'il fait sur la carte, et ses lampes. Dessine a la taille de la carte, puis agrandi sans lissage. */
import { useEffect, useRef } from "react";
import { lumiere } from "./ambiance";
import { gouttes, HAUT, LARGE } from "./gouttes";
import styles from "./club.module.css";
import { useReglages } from "./reglages";
import type { Carte } from "./zones";

/** La pluie n'a pas besoin de plus, et un telephone respire. */
const PAR_SECONDE = 24;

function dessiner(g: CanvasRenderingContext2D, carte: Carte, t: number) {
  g.clearRect(0, 0, LARGE, HAUT);
  for (const l of carte.lueurs) lumiere(g, l, t);
  if (!carte.ciel) return;
  g.fillStyle = carte.ciel.tombe === "neige" ? "rgba(236, 240, 250, 0.62)" : "rgba(178, 174, 196, 0.42)";
  for (const [x, y] of gouttes(carte, t)) g.fillRect(x, y, 1, 1);
}

export function Averse({ carte, actif }: { carte: Carte; actif: boolean }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const { calme } = useReglages();

  useEffect(() => {
    const g = toile.current!.getContext("2d")!;
    if (calme || !actif) return dessiner(g, carte, 0);
    let derniere = -1;
    let id = requestAnimationFrame(function boucle(ms) {
      const image = Math.floor((ms / 1000) * PAR_SECONDE);
      if (image !== derniere) dessiner(g, carte, image / PAR_SECONDE);
      derniere = image;
      id = requestAnimationFrame(boucle);
    });
    return () => cancelAnimationFrame(id);
  }, [calme, actif, carte]);

  return <canvas ref={toile} className={styles.pluie} width={LARGE} height={HAUT} aria-hidden="true" />;
}
