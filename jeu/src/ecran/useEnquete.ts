"use client";
/**
 * Tout ce qui se passe pendant l'enquete : ou l'on est, ce qui est ouvert, ce qu'on vient de trouver, et ce que fait chaque geste.
 * L'ecran (Enquete.tsx) n'a plus qu'a le montrer. Rien ici ne sait quoi que ce soit de la solution.
 */
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { HTML } from "../moteur/langues";
import type { Accusation as Choix } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import type { Brouillon } from "./Accusation";
import { lieuServi } from "./api";
import type { Moment } from "./Barre";
import type { Bruit } from "./bruits";
import type { ContexteTableau } from "./contexte";
import { DECORS, estOuvert, type LieuServi } from "./decors";
import { commencee, visagesFin } from "./depart";
import type { Acte } from "./Finale";
import { cleFil, memoire } from "./memoire";
import { messageErreur } from "./messages";
import { useSon } from "./pluie";
import { useReglages } from "./reglages";
import { jouer, useBruit } from "./son";
import { avecMots, TEXTES } from "./textes";
import { usePartie } from "./usePartie";
import { useTableau } from "./useTableau";
import { ilNeige } from "./zones";

/** Ce qui s'ouvre par-dessus l'enquete ou le bureau, une chose a la fois. */
type Ouvert = "film" | "appel" | "classeur" | "lettre" | "carnet" | "nuit" | "cafe" | "reglages" | "accusation";
/** Et le bruit que ca fait. */
const OUVRIR: Partial<Record<Ouvert, Bruit>> = {
  lettre: "papier",
  carnet: "papier",
  nuit: "papier",
  cafe: "tasse",
  reglages: "briquet",
  accusation: "papier",
  classeur: "porte",
};

export function useEnquete() {
  const { langue, vue, sauvegarde, message, setMessage, occupe, agir, repartir, ouvrir, changerLangue } = usePartie({
    onReprise(v) {
      tableau.reprendre(v);
      setDits(memoire.dits());
      // Le tableau arrive a part : on va le chercher pendant qu'on est encore au bureau.
      void import("./Tableau");
    },
    onNeuve(v, film) {
      tableau.reprendre(v);
      setDits(memoire.dits());
      setFace(null);
      setPromenade(null);
      setLecture(null);
      setLabo(null);
      setTrouvees([]);
      setPortes([]);
      setBrouillon({});
      setActe(null);
      setVerdict(null);
      setDefi(false);
      setMoment("cabinet");
      setDepuis("table");
      setBureau(null);
      setAppel(film ?? []);
      setOuvert(film ? "appel" : commencee(v) ? null : "lettre");
    },
  });
  const t = useMemo(() => avecMots(TEXTES[langue], vue?.mots), [langue, vue?.mots]);
  const tableau = useTableau(vue, t);
  const [lecture, setLecture] = useState<string | null>(null);
  /** L'objet qu'on passe a la poudre, par-dessus sa lecture. */
  const [labo, setLabo] = useState<string | null>(null);
  const [dits, setDits] = useState<string[]>([]);
  const [face, setFace] = useState<string | null>(null);
  // Le lieu ou l'on marche, avec son decor et ses mots.
  const [promenade, setPromenade] = useState<(LieuServi & { id: string; depuis?: string }) | null>(null);
  // Ce qu'on vient de trouver, montre piece par piece.
  const [trouvees, setTrouvees] = useState<string[]>([]);
  /** Les portes qui viennent de s'ouvrir : on le dit une fois le reste montre. */
  const [portes, setPortes] = useState<string[]>([]);
  // Le jeu s'ouvre sur le bureau, et la pause y ramene.
  const [bureau, setBureau] = useState<"accueil" | "pause" | null>("accueil");
  const [ouvert, setOuvert] = useState<Ouvert | null>(null);
  /** Ce qui se dit avant une affaire qu'on ouvre pour la premiere fois. */
  const [appel, setAppel] = useState<string[]>([]);
  /** Il demande a tout reprendre : on lui fait confirmer, par-dessus les reglages ou le rapport. */
  const [feu, setFeu] = useState(false);
  const [brouillon, setBrouillon] = useState<Brouillon>({});
  /** Par ou l'on entre dans la fin, et ou elle en est. */
  const [acte, setActe] = useState<Acte | null>(null);
  const [joue, setJoue] = useState<Acte | null>(null);
  const [moment, setMoment] = useState<Moment>("cabinet");
  /** D'ou il revient quand il rentre chez lui : il se tient encore la. */
  const [depuis, setDepuis] = useState("table");
  const [baissee, setBaissee] = useState(false);
  /** La reponse a un trio, le temps qu'elle claque a l'ecran. Ce qu'elle rapporte attend derriere. */
  const [verdict, setVerdict] = useState<{ tient: boolean; n: number } | null>(null);
  /** Tout est trouve : le defi au lecteur attend que la place soit libre, sans jamais se perdre. */
  const [defi, setDefi] = useState(false);
  /** Le numero du dernier endroit ou l'on a voulu aller : une reponse en retard ne nous y ramene pas. */
  const voulu = useRef(0);
  const { calme, pluie, sons, musique } = useReglages();
  useSon(pluie, sons, musique, vue ? ilNeige(vue.numero) : false);
  useBruit(ouvert && OUVRIR[ouvert]);
  useBruit(lecture ? "papier" : null, lecture, 0.8);

  useEffect(() => {
    document.documentElement.lang = HTML[langue];
    document.documentElement.dataset.calme = String(calme);
  }, [langue, calme]);

  /** Changer d'endroit. On passe toujours par le bureau : la porte mene au club, et le tableau est a son mur. */
  function regarder(m: Moment) {
    if (m === moment) return;
    voulu.current++;
    if (m === "cabinet") setDepuis(moment === "tableau" ? "liege" : "porte");
    setMoment(m);
    tableau.setTirage(null);
    setMessage("");
  }

  // Echap lache le fil qu'on tient, ou recule d'un cran : le tableau, le bureau, puis la table.
  // Une fenetre ouverte passe avant : elle garde ses touches, et se ferme seule.
  const toucher = useEffectEvent((e: KeyboardEvent) => {
    if (!vue || e.key !== "Escape" || document.querySelector("dialog[open]")) return;
    // Sinon le navigateur finit son Echap sur le bureau qui vient de s'ouvrir, et le referme.
    e.preventDefault();
    if (tableau.tirage) tableau.setTirage(null);
    else if (moment !== "cabinet") regarder("cabinet");
    else setBureau("pause");
  });
  useEffect(() => {
    const ecouter = (e: KeyboardEvent) => toucher(e);
    window.addEventListener("keydown", ecouter);
    return () => window.removeEventListener("keydown", ecouter);
  }, []);

  const cartes = useMemo(() => new Map((vue?.cartes ?? []).map((c) => [c.id, c])), [vue]);
  const noms = useMemo(
    () =>
      new Map([...(vue?.personnages ?? []).map((p) => [p.id, p.nom] as const), ...(vue?.lieux ?? []).map((l) => [l.id, l.nom] as const)]),
    [vue],
  );
  const titre = (id: string) => cartes.get(id)?.titre ?? id;
  const { noeuds, tirage, attente } = tableau;
  const contexte = useMemo<ContexteTableau>(() => ({ cartes, noms, tirage, t, ouvrir: setLecture }), [cartes, noms, tirage, t]);
  const images = useMemo(() => ({ langue, numero: vue?.numero ?? 1, sauvegarde: sauvegarde ?? "" }), [langue, vue?.numero, sauvegarde]);

  const visages = useMemo(() => (vue ? visagesFin(vue, noeuds) : []), [vue, noeuds]);
  /** Tend un fil sur le tableau. Le bandeau dit ce qui l'en empeche. */
  const tendre = (de: string, vers: string) => setMessage(tableau.relier(de, vers) ?? "");
  function cliquerCarte(id: string) {
    if (tirage && tirage !== id) tendre(tirage, id);
    else if (tirage === id) tableau.setTirage(null);
    else setLecture(id);
  }

  /** S'asseoir en face d'un suspect. La premiere fois, ses declarations entrent dans les cartes. Rend faux s'il n'a pas pu repondre. */
  async function parler(qui: string) {
    const deja = vue?.personnages.find((p) => p.id === qui)?.interroge;
    if (!deja && !(await agir({ type: "interroger", qui }))) return false;
    setFace(qui);
    return true;
  }

  function entendre(cle: string) {
    if (dits.includes(cle)) return;
    const suite = [...dits, cle];
    setDits(suite);
    memoire.garderDits(suite);
  }

  /** Entrer dans un lieu. Le serveur garde le decor de ceux qui etaient fermes. */
  async function entrer(id: string) {
    const n = ++voulu.current;
    if (estOuvert(id)) return setPromenade({ id, decor: DECORS[id], mots: t.promenade.lieux[id] });
    const r = await lieuServi(langue, sauvegarde!, id);
    // Le temps de la reponse, on est peut-etre parti ailleurs.
    if (n !== voulu.current || document.querySelector("dialog[open]")) return;
    if ("erreur" in r) return setMessage(messageErreur(r.erreur, t));
    setMessage("");
    setPromenade({ id, ...r });
  }

  /** Passer dans la piece d'a cote, sans revenir a la carte. Rend faux si la ligne est coupee. */
  async function passer(id: string, depuis: string) {
    const n = ++voulu.current;
    const r = await lieuServi(langue, sauvegarde!, id);
    if (n !== voulu.current) return true;
    if ("erreur" in r) {
      setMessage(messageErreur(r.erreur, t));
      return false;
    }
    setMessage("");
    setPromenade({ id, depuis, ...r });
    return true;
  }

  /** Quitter le lieu ou l'on marche. Une reponse en retard ne nous y ramene pas. */
  function sortir() {
    voulu.current++;
    setPromenade(null);
  }

  async function ramasser(lieu: string, rang: number) {
    const r = await agir({ type: "ramasser", lieu, rang });
    if (r?.retour?.type === "fouille") setTrouvees(r.retour.nouvelles);
    return r !== null;
  }

  /** Donne un nom a l'empreinte d'un objet. Rend null si la ligne est coupee. */
  async function relever(objet: string, qui: string) {
    const r = (await agir({ type: "relever", objet, qui }))?.retour;
    if (r?.type !== "empreinte") return null;
    if (r.juste) {
      setLabo(null);
      setLecture(null);
      setTrouvees(r.nouvelles);
    }
    return r.juste;
  }

  async function proposer() {
    const r = await agir({ type: "proposer", fils: attente });
    // Ce fil-la ne servira plus : le bandeau dit lequel, et sa place se libere.
    if (r?.retour?.type === "conseil" && r.retour.quoi === "deja") tableau.retirerFil(cleFil(r.retour.fil.de, r.retour.fil.vers));
    if (r?.retour?.type !== "verdict") return;
    jouer(r.retour.tient ? "accord" : "casse", { dans: 0.15 });
    // Sans mouvements, le bandeau suffit : rien ne claque, et rien n'attend.
    if (!calme) setVerdict({ tient: r.retour.tient, n: attente.length });
    if (!r.retour.tient) return;
    tableau.viderAttente();
    setTrouvees(r.retour.nouvelles);
    setPortes(r.retour.lieux);
    if (r.vue.fini) setDefi(true);
  }

  async function accuser(choix: Choix) {
    const r = await agir({ type: "accuser", ...choix });
    if (!r?.vue.fin) return;
    jouer("tampon");
    setOuvert(null);
    tableau.viderAttente();
    tableau.setTirage(null);
    setActe("scene");
  }

  const fermer = () => setOuvert(null);
  const recommencer = () => {
    setFeu(false);
    // Les reglages, le bureau et le rapport cachent le bandeau : on les ferme, pour lire le message si la ligne est coupee.
    setOuvert(null);
    setBureau(null);
    setActe(null);
    void repartir();
  };
  // La derniere trouvee d'abord : c'est elle qu'on cherche des yeux.
  const pile = (vue?.cartes ?? []).filter((c) => !tableau.surLeTableau(c.id)).reverse();
  const enFace = face ? vue?.personnages.find((p) => p.id === face) : undefined;
  const ici = vue?.lieux.find((l) => l.id === promenade?.id);
  const lue = lecture ? cartes.get(lecture) : undefined;
  const poudree = labo ? cartes.get(labo) : undefined;
  const aRelever = !vue || vue.fin ? [] : vue.cartes.filter((c) => c.empreinte);
  const trouvaille = trouvees.length > 0 && !verdict;
  const porte = trouvees.length || verdict ? undefined : vue?.lieux.find((l) => l.id === portes[0] && l.annonce);
  /** Une fenetre cache l'ecran de l'enquete. */
  const couvert = !!(bureau || ouvert || promenade || lue || labo || tableau.choix || enFace || acte || trouvaille || porte);

  /** Ce qu'on laisse a la musique : les films et la confrontation ont leurs propres sons, et on parle par-dessus. */
  const place = ouvert === "film" || ouvert === "appel" || (acte && joue !== "rapport" && joue !== "generique") ? 0 : enFace ? 0.5 : 1;

  return {
    // La partie, et ses mots.
    ...{ langue, vue, sauvegarde, message, setMessage, occupe, agir, ouvrir, changerLangue, recommencer, t, calme, place },
    ...{ contexte, images, cartes, noms, titre, tableau, pile, visages, tendre, cliquerCarte },
    // Ou l'on est.
    ...{ moment, regarder, depuis, promenade, ici, entrer, passer, sortir, baissee, setBaissee },
    // Ce qui est ouvert.
    ...{ ouvert, setOuvert, fermer, bureau, setBureau, lue, setLecture, poudree, setLabo, aRelever, enFace, setFace, couvert },
    ...{ appel, feu, setFeu, brouillon, setBrouillon, acte, setActe, joue, setJoue, verdict, setVerdict, defi, setDefi },
    ...{ trouvees, setTrouvees, trouvaille, portes, setPortes, porte },
    // Ce qu'on fait.
    ...{ dits, entendre, parler, ramasser, relever, proposer, accuser },
  };
}

type EtatEnquete = ReturnType<typeof useEnquete>;
/** L'enquete, une fois que le serveur a rendu une partie. */
export type EnqueteOuverte = EtatEnquete & { vue: VuePartie; sauvegarde: string };
