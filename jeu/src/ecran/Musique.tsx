"use client";
/** La musique de fond de l'affaire. Un seul fichier, compose pour le jeu (style/sources/musique.py), charge au premier geste. */
import { useEffect, useRef } from "react";
import { useReglages } from "./reglages";
import { contexte } from "./son";

/** Du reglage (0 a 1) au volume : elle reste derriere les voix, meme a fond. */
export const gainMusique = (v: number) => 0.5 * v * v;

interface Props {
  /** Le fichier, sans son dossier ni son extension. */
  morceau: string;
  /** Ce que la scene lui laisse : 1 quand on cherche, moins quand on parle, 0 pendant un film. */
  place: number;
}

export function Musique({ morceau, place }: Props) {
  const { musique } = useReglages();
  const audio = useRef<HTMLAudioElement>(null);
  const gain = useRef<GainNode>(null);
  /** Le joueur a touche a quelque chose : avant, le navigateur refuse le son. */
  const geste = useRef(false);
  const volume = gainMusique(musique) * place;

  useEffect(() => {
    let pause: ReturnType<typeof setTimeout> | undefined;
    const regler = () => {
      const a = audio.current;
      if (!a || !geste.current) return;
      const v = document.hidden ? 0 : volume;
      if (v === 0 && !gain.current) return;
      const c = contexte();
      if (!c) return;
      if (!gain.current) {
        gain.current = new GainNode(c, { gain: 0 });
        c.createMediaElementSource(a).connect(gain.current).connect(c.destination);
      }
      clearTimeout(pause);
      gain.current.gain.setTargetAtTime(v, c.currentTime, v > 0 ? 0.7 : 0.25);
      // Elle reprend ou elle en etait.
      if (v > 0) void Promise.all([c.resume(), a.play()]).catch(() => {});
      else pause = setTimeout(() => a.pause(), 900);
    };
    regler();
    const toucher = () => {
      geste.current = true;
      regler();
    };
    // Au doigt, c'est en le levant que le navigateur donne le droit au son.
    const gestes = ["pointerdown", "pointerup", "keydown"] as const;
    for (const g of gestes) window.addEventListener(g, toucher);
    document.addEventListener("visibilitychange", regler);
    return () => {
      for (const g of gestes) window.removeEventListener(g, toucher);
      document.removeEventListener("visibilitychange", regler);
      clearTimeout(pause);
    };
  }, [volume, morceau]);

  return <audio ref={audio} src={`/son/${morceau}.mp3`} loop preload="none" data-testid="musique" />;
}
