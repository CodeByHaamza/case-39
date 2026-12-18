"use client";
/**
 * La conversation avec le serveur : la vue qu'il rend, la sauvegarde signee, et ses messages.
 * Ici, rien de ce que le joueur range ou ecrit : ca, c'est l'affaire de l'ecran.
 */
import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";
import { langueParmi, type Langue } from "../moteur/langues";
import type { Action } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import { appeler, type Demande, type Reponse } from "./api";
import { memoire } from "./memoire";
import { messageErreur, messageRetour, partieIrrecuperable } from "./messages";
import { TEXTES } from "./textes";

type Bonne = Extract<Reponse, { ok: true }>;

interface Suites {
  /** Au chargement : la partie du navigateur est reprise, ou une neuve l'attendait. */
  onReprise: (v: VuePartie) => void;
  /** Une autre partie vient de remplacer celle qui etait a l'ecran. `film` : ce qu'on dit avant une affaire qu'on ouvre pour la premiere fois. */
  onNeuve: (v: VuePartie, film?: string[]) => void;
}

/** De quoi reprendre une affaire ou on l'a laissee, ou l'ouvrir si celle d'avant est close. */
const reprise = (n = memoire.affaire()): Demande => ({
  affaire: n,
  sauvegarde: memoire.sauvegarde(n),
  ...(n > 1 && { avant: memoire.sauvegarde(n - 1) }),
});

export function usePartie({ onReprise, onNeuve }: Suites) {
  const [langue, setLangue] = useState<Langue>("en");
  const [vue, setVue] = useState<VuePartie | null>(null);
  const [sauvegarde, setSauvegarde] = useState<string | null>(null);
  // Le numero change a chaque message, meme si le texte est le meme : il se reaffiche.
  const [message, setMessage] = useReducer(({ n }: { n: number }, texte: string) => ({ n: n + 1, texte }), { n: 0, texte: "" });
  const [occupe, setOccupe] = useState(false);

  // Une seule requete a la fois, et toujours avec la derniere sauvegarde : sinon une reponse
  // en retard (un changement de langue, par exemple) ecraserait celle d'une fouille.
  const verrou = useRef(false);
  const derniere = useRef<string | null>(null);

  async function demander(l: Langue, d: Demande, action?: Action): Promise<Reponse | null> {
    if (verrou.current) return null;
    verrou.current = true;
    setOccupe(true);
    try {
      return await appeler(l, d, action);
    } finally {
      verrou.current = false;
      setOccupe(false);
    }
  }

  /** Prend une reponse du serveur. Rend faux si c'est une erreur. */
  function recevoir(r: Reponse, l: Langue): r is Bonne {
    if (!r.ok) {
      setMessage(messageErreur(r.erreur, TEXTES[l]));
      return false;
    }
    derniere.current = r.sauvegarde;
    setVue(r.vue);
    setSauvegarde(r.sauvegarde);
    memoire.garderSauvegarde(r.sauvegarde);
    return true;
  }

  // Au chargement : reprendre la partie du navigateur, ou en ouvrir une.
  const reprendre = useEffectEvent(onReprise);
  useEffect(() => {
    let annule = false;
    (async () => {
      const l = memoire.langue() ?? langueParmi(navigator.languages);
      let r = await appeler(l, reprise());
      let perdue = "";
      if (!r.ok && partieIrrecuperable(r.erreur)) {
        perdue = messageErreur(r.erreur, TEXTES[l]);
        memoire.effacer();
        r = await appeler(l, reprise());
        // Plus rien ne dit qu'il y a droit : retour a la premiere.
        if (!r.ok && memoire.affaire() > 1) {
          memoire.choisirAffaire(1);
          r = await appeler(l, reprise());
        }
      }
      if (annule) return;
      setLangue(l);
      if (!recevoir(r, l)) return;
      setMessage(perdue);
      reprendre(r.vue);
    })();
    return () => {
      annule = true;
    };
  }, []);

  /** Une partie neuve de la meme affaire. L'ancienne ne s'efface qu'une fois la nouvelle recue : une coupure ne coute rien. */
  async function repartir() {
    const r = await demander(langue, { affaire: memoire.affaire(), sauvegarde: null, avant: derniere.current });
    if (!r) return;
    if (r.ok) memoire.effacer();
    if (!recevoir(r, langue)) return;
    setMessage("");
    onNeuve(r.vue);
  }

  /** Ouvre une autre affaire, ou elle en etait. Celle d'avant reste dans son tiroir. */
  async function ouvrir(n: number) {
    const r = await demander(langue, reprise(n));
    if (!r) return;
    if (r.ok) memoire.choisirAffaire(n);
    if (!recevoir(r, langue)) return;
    setMessage("");
    onNeuve(r.vue, r.prologue);
  }

  /** Joue une action. Rend null si rien n'a change. */
  async function agir(action: Action): Promise<Bonne | null> {
    if (!vue) return null;
    const r = await demander(langue, { sauvegarde: derniere.current }, action);
    if (!r) return null;
    if (!r.ok && partieIrrecuperable(r.erreur)) {
      await repartir();
      setMessage(messageErreur(r.erreur, TEXTES[langue]));
      return null;
    }
    if (!recevoir(r, langue)) return null;
    if (r.retour) setMessage(messageRetour(r.retour, r.vue, TEXTES[langue]));
    return r;
  }

  async function changerLangue(l: Langue) {
    const r = await demander(l, { sauvegarde: derniere.current });
    if (!r || !recevoir(r, l)) return;
    memoire.garderLangue(l);
    setLangue(l);
    setMessage("");
  }

  return { langue, vue, sauvegarde, message, setMessage, occupe, agir, repartir, ouvrir, changerLangue };
}
