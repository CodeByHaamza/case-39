"use client";
/**
 * La conversation avec le serveur : la vue qu'il rend, la sauvegarde signee, et ses messages.
 * Ici, rien de ce que le joueur range ou ecrit : ca, c'est l'affaire de l'ecran.
 */
import { useEffect, useEffectEvent, useReducer, useRef, useState } from "react";
import type { Action } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import { appeler, type Reponse } from "./api";
import { memoire } from "./memoire";
import { messageErreur, messageRetour, partieIrrecuperable } from "./messages";
import { TEXTES, type Langue } from "./textes";

const langueDuNavigateur = (): Langue => (navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en");

type Bonne = Extract<Reponse, { ok: true }>;

interface Suites {
  /** Au chargement : la partie du navigateur est reprise, ou une neuve l'attendait. */
  onReprise: (v: VuePartie) => void;
  /** Une enquete neuve vient de remplacer celle qui etait a l'ecran. */
  onNeuve: () => void;
}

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

  async function demander(l: Langue, s: string | null, action?: Action): Promise<Reponse | null> {
    if (verrou.current) return null;
    verrou.current = true;
    setOccupe(true);
    try {
      return await appeler(l, s, action);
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
      const l = memoire.langue() ?? langueDuNavigateur();
      let r = await appeler(l, memoire.sauvegarde());
      let perdue = "";
      if (!r.ok && partieIrrecuperable(r.erreur)) {
        perdue = messageErreur(r.erreur, TEXTES[l]);
        memoire.effacer();
        r = await appeler(l, null);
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

  /** Une partie neuve. L'ancienne ne s'efface qu'une fois la nouvelle recue : une coupure ne coute rien. */
  async function repartir() {
    const r = await demander(langue, null);
    if (!r) return;
    if (r.ok) memoire.effacer();
    if (!recevoir(r, langue)) return;
    setMessage("");
    onNeuve();
  }

  /** Joue une action. Rend null si rien n'a change. */
  async function agir(action: Action): Promise<Bonne | null> {
    if (!vue) return null;
    const r = await demander(langue, derniere.current, action);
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

  async function changerLangue() {
    const l: Langue = langue === "en" ? "fr" : "en";
    const r = await demander(l, derniere.current);
    if (!r || !recevoir(r, l)) return;
    memoire.garderLangue(l);
    setLangue(l);
    setMessage("");
  }

  return { langue, vue, sauvegarde, message, setMessage, occupe, agir, repartir, changerLangue };
}
