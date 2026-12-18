"use client";
/**
 * Le son du jeu : un seul AudioContext, ouvert au premier geste du joueur, et les bruits de bruits.ts.
 * Sans geste, sans volume ou l'onglet derriere, rien ne joue, et personne n'a a s'en soucier.
 */
import { useEffect } from "react";
import { BRUITS, type Bruit } from "./bruits";

/** La qualite des bruits. Moins que le systeme : ils sont prets deux fois plus vite, et l'epoque n'avait pas mieux. */
const HZ = 24000;

let ctx: AudioContext | null = null;
let sortie: GainNode | null = null;
let volume = 0;
const prets = new Map<Bruit, AudioBuffer>();

/** Du reglage (0 a 1) au volume : l'oreille entend en carre. */
export const gainSons = (v: number) => 0.9 * v * v;

/** L'AudioContext, ou null tant que le joueur n'a touche a rien : avant, le navigateur refuse le son. */
export function contexte(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof AudioContext === "undefined" || navigator.userActivation?.hasBeenActive === false) return null;
  ctx = new AudioContext();
  sortie = new GainNode(ctx, { gain: gainSons(volume) });
  // Un coup de feu sur un coup de tonnerre ne doit pas saturer.
  sortie.connect(new DynamicsCompressorNode(ctx, { threshold: -10, ratio: 6, release: 0.2 })).connect(ctx.destination);
  return ctx;
}

/** Le volume des bruits, et si quelque chose doit s'entendre : sinon, la machine dort. */
export function reglerSon(v: number, eveille: boolean) {
  volume = v;
  if (!eveille && !ctx) return;
  const c = contexte();
  if (!c) return;
  sortie!.gain.setTargetAtTime(gainSons(v), c.currentTime, 0.05);
  void (eveille ? c.resume() : c.suspend());
}

interface Options {
  /** De 0 a 1, sous le volume du joueur. */
  force?: number;
  /** 1 : tel quel. Plus, c'est plus aigu et plus court. */
  vite?: number;
  /** De -1 (a gauche) a 1 (a droite). */
  cote?: number;
  /** Dans combien de secondes. */
  dans?: number;
  boucle?: boolean;
}

function tamponDe(nom: Bruit, c: AudioContext): AudioBuffer {
  let tampon = prets.get(nom);
  if (!tampon) {
    const s = BRUITS[nom](HZ, Math.random);
    tampon = c.createBuffer(1, s.length, HZ);
    tampon.copyToChannel(s, 0);
    prets.set(nom, tampon);
  }
  return tampon;
}

/** Fabrique ces bruits d'avance, un par un, pour ne pas accrocher l'image au moment de les jouer. */
export function preparer(...noms: Bruit[]) {
  const c = volume > 0 ? contexte() : null;
  if (c) noms.forEach((nom, i) => setTimeout(() => tamponDe(nom, c), 40 * i));
}

/** Joue un bruit. Rend de quoi le couper, en douceur. */
export function jouer(nom: Bruit, { force = 1, vite = 1, cote = 0, dans = 0, boucle = false }: Options = {}): () => void {
  const c = volume > 0 && !document.hidden ? contexte() : null;
  if (!c) return () => {};
  const source = new AudioBufferSourceNode(c, { buffer: tamponDe(nom, c), playbackRate: vite, loop: boucle });
  const ici = new GainNode(c, { gain: force });
  source
    .connect(ici)
    .connect(new StereoPannerNode(c, { pan: cote }))
    .connect(sortie!);
  source.start(c.currentTime + dans);
  return () => {
    ici.gain.setTargetAtTime(0, c.currentTime, 0.12);
    source.stop(c.currentTime + 0.8);
  };
}

/** La voix de chacun : le meme petit son, plus ou moins haut. */
const VOIX: Record<string, number> = {
  inspecteur: 0.82,
  capitaine: 0.7,
  clara: 1.55,
  victor: 0.6,
  miles: 1.2,
  sam: 0.92,
  perrin: 1.05,
  nora: 1.42,
  otis: 0.66,
  jo: 1.28,
  finch: 1.08,
  diner: 1.34,
  rose: 1.46,
  ingrid: 1.18,
  gunnar: 0.62,
  nils: 0.98,
  cuisine: 1.25,
};
export const hauteurVoix = (qui: string) => VOIX[qui] ?? 1;

let derniere = 0;
/** Une lettre vient de s'ecrire : une syllabe de celui qui parle, ou une touche de la machine. Elles vont trop vite : on en saute. */
export function parler(qui: string, ms: number) {
  const t = performance.now();
  if (t - derniere < Math.max(62, ms * 2)) return;
  derniere = t;
  if (qui === "machine") jouer("clavier", { force: 0.3, vite: 0.92 + 0.16 * Math.random() });
  else jouer("voix", { force: 0.4, vite: hauteurVoix(qui) * (0.94 + 0.12 * Math.random()) });
}

/** Un bruit a l'arrivee d'un composant, puis chaque fois que `cle` change. Rien tant que `nom` est vide. */
export function useBruit(nom: Bruit | null | undefined, cle?: unknown, force = 1, dans = 0) {
  useEffect(() => {
    if (nom) jouer(nom, { force, dans });
  }, [nom, cle, force, dans]);
}
