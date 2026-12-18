"use client";
/** La pluie, fabriquee sur place : un bruit doux et des gouttes, sans un seul fichier a charger. */
import { useEffect } from "react";

type Hasard = () => number;

/**
 * Un bruit rose (filtre de Paul Kellet), plus grave et plus doux qu'un souffle de radio.
 * Les `fondu` premiers points se melangent a la suite du dernier : la boucle ne s'entend pas.
 */
export function bruit(n: number, fondu: number, hasard: Hasard = Math.random): Float32Array<ArrayBuffer> {
  const brut = new Float32Array(n + fondu);
  let [a, b, c] = [0, 0, 0];
  for (let i = 0; i < brut.length; i++) {
    const blanc = hasard() * 2 - 1;
    a = 0.99765 * a + blanc * 0.099046;
    b = 0.963 * b + blanc * 0.2965164;
    c = 0.57 * c + blanc * 1.0526913;
    brut[i] = (a + b + c + blanc * 0.1848) * 0.18;
  }
  const boucle = brut.slice(0, n);
  for (let i = 0; i < fondu; i++) {
    const p = i / fondu;
    boucle[i] = brut[i] * p + brut[n + i] * (1 - p);
  }
  const milieu = boucle.reduce((x, y) => x + y, 0) / n;
  return boucle.map((x) => Math.max(-1, Math.min(1, x - milieu)));
}

/** Ajoute des gouttes : de petits « ploc » tres courts, qui passent la fin de la boucle sans se couper. */
function gouttes(s: Float32Array, combien: number, echantillons: number, hasard: Hasard = Math.random) {
  for (let g = 0; g < combien; g++) {
    const debut = Math.floor(hasard() * s.length);
    const [force, pas, duree] = [0.05 + 0.2 * hasard() ** 3, (2 * Math.PI * (900 + 2600 * hasard())) / echantillons, 0.004 * echantillons];
    for (let i = 0; i < duree * 5; i++) s[(debut + i) % s.length] += force * Math.sin(i * pas) * Math.exp(-i / duree);
  }
}

/** Du reglage (0 a 1) au volume : l'oreille entend en carre, et meme a fond la pluie reste derriere. */
export const gain = (v: number) => 0.4 * v * v;

const SECONDES = 6;
let son: { ctx: AudioContext; volume: GainNode } | null = null;

function ouvrir() {
  const ctx = new AudioContext();
  const n = SECONDES * ctx.sampleRate;
  // Deux bruits differents, un par oreille : la pluie est autour, pas devant.
  const tampon = ctx.createBuffer(2, n, ctx.sampleRate);
  for (const oreille of [0, 1]) {
    const s = bruit(n, ctx.sampleRate / 2);
    gouttes(s, SECONDES * 25, ctx.sampleRate);
    tampon.copyToChannel(s, oreille);
  }
  const source = new AudioBufferSourceNode(ctx, { buffer: tampon, loop: true });
  const sansGrave = new BiquadFilterNode(ctx, { type: "highpass", frequency: 250 });
  const sansAigu = new BiquadFilterNode(ctx, { type: "lowpass", frequency: 6500 });
  const volume = new GainNode(ctx, { gain: 0 });
  source.connect(sansGrave).connect(sansAigu).connect(volume).connect(ctx.destination);
  source.start();
  return { ctx, volume };
}

function pleuvoir(v: number) {
  if (!son && v <= 0) return;
  son ??= ouvrir();
  son.volume.gain.setTargetAtTime(gain(v), son.ctx.currentTime, 0.15);
  void (v > 0 ? son.ctx.resume() : son.ctx.suspend());
}

/** Il pleut tant que le volume n'est pas a zero, et que l'onglet est devant. */
export function usePluie(v: number) {
  useEffect(() => {
    const jouer = () => {
      // Avant un premier geste du joueur, le navigateur refuse le son : on attend.
      if (!son && navigator.userActivation?.hasBeenActive === false) return;
      pleuvoir(document.hidden ? 0 : v);
    };
    jouer();
    window.addEventListener("click", jouer);
    window.addEventListener("keydown", jouer);
    document.addEventListener("visibilitychange", jouer);
    return () => {
      window.removeEventListener("click", jouer);
      window.removeEventListener("keydown", jouer);
      document.removeEventListener("visibilitychange", jouer);
    };
  }, [v]);
}
