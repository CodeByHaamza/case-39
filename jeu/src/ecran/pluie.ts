"use client";
/** La pluie, fabriquee sur place : un bruit doux et des gouttes, sans un seul fichier a charger. */
import { useEffect } from "react";
import { contexte, jouer, reglerSon } from "./son";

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
/** Un orage au loin, de temps en temps : jamais deux de suite. En secondes. */
const ORAGE = [70, 160];
let averse: { volume: GainNode; filtre: BiquadFilterNode; rafales: GainNode } | null = null;
/** La pluie tambourine. Sous la neige, tout est etouffe : il ne reste que le vent, qui monte et qui retombe. */
const AIR = { pluie: { aigu: 6500, rafales: 0 }, neige: { aigu: 420, rafales: 260 } } as const;

function ouvrir(ctx: AudioContext) {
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
  // Un souffle toutes les douze secondes.
  const vent = new OscillatorNode(ctx, { frequency: 0.085 });
  const rafales = new GainNode(ctx, { gain: 0 });
  vent.connect(rafales).connect(sansAigu.frequency);
  vent.start();
  return { volume, filtre: sansAigu, rafales };
}

function pleuvoir(v: number, neige: boolean) {
  if (!averse && v <= 0) return;
  const ctx = contexte();
  if (!ctx) return;
  averse ??= ouvrir(ctx);
  const { aigu, rafales } = AIR[neige ? "neige" : "pluie"];
  // Ce que le filtre enleve, on le rend un peu en volume.
  averse.volume.gain.setTargetAtTime(gain(v) * (neige ? 1.6 : 1), ctx.currentTime, 0.15);
  averse.filtre.frequency.setTargetAtTime(aigu, ctx.currentTime, 0.4);
  averse.rafales.gain.setTargetAtTime(rafales, ctx.currentTime, 0.4);
}

/** Le son du jeu : la pluie et les bruits, chacun son volume. `musique` ne sert qu'a ne pas couper la machine (Musique.tsx). Tout se tait quand l'onglet est derriere. */
export function useSon(pluie: number, sons: number, musique: number, neige = false) {
  useEffect(() => {
    const regler = () => {
      // Avant un premier geste du joueur, le navigateur refuse le son : on attend.
      if (navigator.userActivation?.hasBeenActive === false) return;
      reglerSon(sons, !document.hidden && (pluie > 0 || sons > 0 || musique > 0));
      pleuvoir(document.hidden ? 0 : pluie, neige);
    };
    regler();
    window.addEventListener("pointerdown", regler);
    window.addEventListener("keydown", regler);
    document.addEventListener("visibilitychange", regler);
    return () => {
      window.removeEventListener("pointerdown", regler);
      window.removeEventListener("keydown", regler);
      document.removeEventListener("visibilitychange", regler);
    };
  }, [pluie, sons, musique, neige]);

  useEffect(() => {
    // Pas d'orage sous la neige.
    if (pluie <= 0 || neige) return;
    let id: ReturnType<typeof setTimeout>;
    const attendre = () => {
      const [court, long] = ORAGE;
      id = setTimeout(
        () => {
          jouer("tonnerre", { force: 0.3, vite: 0.6 + 0.2 * Math.random(), cote: Math.random() * 1.6 - 0.8 });
          attendre();
        },
        1000 * (court + (long - court) * Math.random()),
      );
    };
    attendre();
    return () => clearTimeout(id);
  }, [pluie, neige]);
}
