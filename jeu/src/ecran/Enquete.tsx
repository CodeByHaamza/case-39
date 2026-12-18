"use client";
/**
 * L'ecran de l'enquete. Il ne sait rien de la solution : il montre la vue que rend le serveur,
 * garde la sauvegarde signee, et range le tableau dans le navigateur.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { Edge, NodeChangeset } from "@xyflow/react";
import type { Raison } from "../moteur/affaire";
import type { Action, Fil } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import { appeler, type Reponse } from "./api";
import { ChoixFil } from "./ChoixFil";
import { Contexte, type ContexteTableau, type NoeudCarte } from "./contexte";
import { attenteDepart, noeud, noeudsDepart, placeLibre } from "./depart";
import { Dialogue } from "./Dialogue";
import { Fenetre } from "./Fenetre";
import { Lecture } from "./Lecture";
import { cleFil, memoire, type Notes } from "./memoire";
import { messageErreur, messageRetour, partieIrrecuperable } from "./messages";
import { Panneau } from "./Panneau";
import { sujets } from "./replique";
import { Tableau } from "./Tableau";
import { TEXTES, type Langue } from "./textes";
import styles from "./enquete.module.css";

const langueDuNavigateur = (): Langue => (navigator.language.toLowerCase().startsWith("fr") ? "fr" : "en");

export default function Enquete() {
  const [langue, setLangue] = useState<Langue>("en");
  const [vue, setVue] = useState<VuePartie | null>(null);
  const [sauvegarde, setSauvegarde] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [occupe, setOccupe] = useState(false);
  const [noeuds, setNoeuds] = useState<NoeudCarte[]>([]);
  const [notes, setNotes] = useState<Notes>({});
  const [attente, setAttente] = useState<Fil[]>([]);
  const [lecture, setLecture] = useState<string | null>(null);
  const [lettre, setLettre] = useState(false);
  const [tirage, setTirage] = useState<string | null>(null);
  const [choix, setChoix] = useState<{ de: string; vers: string } | null>(null);
  const [dits, setDits] = useState<string[]>([]);
  const [face, setFace] = useState<string | null>(null);
  const [onglet, setOnglet] = useState<"enquete" | "tableau">("enquete");
  const t = TEXTES[langue];

  // Une seule requete a la fois, et toujours avec la derniere sauvegarde : sinon une reponse
  // en retard (un changement de langue, par exemple) ecraserait celle d'une fouille.
  const verrou = useRef(false);
  const derniere = useRef<string | null>(null);

  async function demander(l: Langue, action?: Action): Promise<Reponse | null> {
    if (verrou.current) return null;
    verrou.current = true;
    setOccupe(true);
    try {
      return await appeler(l, derniere.current, action);
    } finally {
      verrou.current = false;
      setOccupe(false);
    }
  }

  /** Prend une reponse du serveur. Rend faux si c'est une erreur. */
  function recevoir(r: Reponse, l: Langue): r is Extract<Reponse, { ok: true }> {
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
  useEffect(() => {
    let annule = false;
    (async () => {
      const l = memoire.langue() ?? langueDuNavigateur();
      let s = memoire.sauvegarde();
      let r = await appeler(l, s);
      let perdue = "";
      if (!r.ok && partieIrrecuperable(r.erreur)) {
        perdue = messageErreur(r.erreur, TEXTES[l]);
        memoire.effacer();
        s = null;
        r = await appeler(l, null);
      }
      if (annule) return;
      setLangue(l);
      if (!recevoir(r, l)) return;
      setMessage(perdue);
      setNoeuds(noeudsDepart(r.vue, memoire.positions()));
      setNotes(memoire.notes());
      setAttente(attenteDepart(r.vue, memoire.attente()));
      setDits(memoire.dits());
      setLettre(s === null);
    })();
    return () => {
      annule = true;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = langue;
  }, [langue]);

  // Le tableau se range dans le navigateur, une fois la carte posee.
  useEffect(() => {
    if (vue && !noeuds.some((n) => n.dragging)) memoire.garderPositions(Object.fromEntries(noeuds.map((n) => [n.id, n.position])));
  }, [noeuds, vue]);

  useEffect(() => {
    if (vue) memoire.garderAttente(attente);
  }, [attente, vue]);

  const cartes = useMemo(() => new Map((vue?.cartes ?? []).map((c) => [c.id, c])), [vue]);
  const noms = useMemo(
    () =>
      new Map([...(vue?.personnages ?? []).map((p) => [p.id, p.nom] as const), ...(vue?.lieux ?? []).map((l) => [l.id, l.nom] as const)]),
    [vue],
  );
  const titre = (id: string) => cartes.get(id)?.titre ?? id;
  const contexte = useMemo<ContexteTableau>(() => ({ cartes, noms, tirage, t, ouvrir: setLecture }), [cartes, noms, tirage, t]);

  const aretes = useMemo<Edge[]>(() => {
    const sur = new Set(noeuds.map((n) => n.id));
    const arete = (f: Fil, valide: boolean): Edge => ({
      id: `${valide ? "v" : "a"}:${cleFil(f.de, f.vers)}`,
      source: f.de,
      sourceHandle: "s",
      target: f.vers,
      targetHandle: "c",
      type: "straight",
      label: t.raisons[f.raison],
      className: valide ? styles.filValide : styles.filAttente,
    });
    return [...(vue?.fils ?? []).map((f) => arete(f, true)), ...attente.map((f) => arete(f, false))].filter(
      (e) => sur.has(e.source) && sur.has(e.target),
    );
  }, [noeuds, vue, attente, t]);

  async function agir(action: Action) {
    if (!vue) return null;
    const r = await demander(langue, action);
    if (!r) return null;
    if (!r.ok && partieIrrecuperable(r.erreur)) {
      const perdue = messageErreur(r.erreur, t);
      await repartir();
      setMessage(perdue);
      return null;
    }
    if (!recevoir(r, langue)) return null;
    if (r.retour) setMessage(messageRetour(r.retour, r.vue, t));
    return r;
  }

  /** Une partie neuve : la sauvegarde, le tableau et les notes s'en vont. */
  async function repartir() {
    memoire.effacer();
    setNoeuds([]);
    setAttente([]);
    setNotes({});
    setDits([]);
    setFace(null);
    setTirage(null);
    setLecture(null);
    setMessage("");
    derniere.current = null;
    const r = await demander(langue);
    if (r && recevoir(r, langue)) setLettre(true);
  }

  async function changerLangue() {
    const l: Langue = langue === "en" ? "fr" : "en";
    const r = await demander(l);
    if (!r || !recevoir(r, l)) return;
    memoire.garderLangue(l);
    setLangue(l);
    setMessage("");
  }

  function punaiser(id: string) {
    setNoeuds((n) => (n.some((x) => x.id === id) ? n : [...n, noeud(id, placeLibre(n))]));
  }

  const tenueParUnFil = (id: string) => [...(vue?.fils ?? []), ...attente].some((f) => f.de === id || f.vers === id);

  function relier(de: string, vers: string) {
    setTirage(null);
    if (!vue || de === vers) return;
    const cle = cleFil(de, vers);
    if (vue.fils.some((f) => cleFil(f.de, f.vers) === cle)) return setMessage(t.dejaValide);
    if (attente.some((f) => cleFil(f.de, f.vers) === cle)) return setMessage(t.enDouble);
    if (attente.length >= vue.tailleTrio) return setMessage(t.tropDeFils);
    setChoix({ de, vers });
  }

  function poserFil(raison: Raison, note: string) {
    if (!choix) return;
    setAttente((a) => [...a, { ...choix, raison }]);
    const cle = cleFil(choix.de, choix.vers);
    const suite = { ...notes };
    if (note) suite[cle] = note;
    else delete suite[cle];
    setNotes(suite);
    memoire.garderNotes(suite);
    setChoix(null);
    setMessage("");
  }

  function cliquerCarte(id: string) {
    if (tirage && tirage !== id) relier(tirage, id);
    else if (tirage === id) setTirage(null);
    else setLecture(id);
  }

  /** S'asseoir en face d'un suspect. La premiere fois, ses declarations entrent dans les cartes. */
  async function parler(qui: string) {
    const deja = vue?.personnages.find((p) => p.id === qui)?.interroge;
    if (deja || (await agir({ type: "interroger", qui }))) setFace(qui);
  }

  function entendre(cle: string) {
    if (dits.includes(cle)) return;
    const suite = [...dits, cle];
    setDits(suite);
    memoire.garderDits(suite);
  }

  async function proposer() {
    const r = await agir({ type: "proposer", fils: attente });
    if (r?.retour?.type === "verdict" && r.retour.tient) setAttente([]);
  }

  if (!vue || !sauvegarde) {
    return (
      <main className={styles.attente}>
        <h1>Case 39</h1>
        <p role="status">{message || t.chargement}</p>
      </main>
    );
  }

  const pile = vue.cartes.filter((c) => !noeuds.some((n) => n.id === c.id));
  const enFace = face ? vue.personnages.find((p) => p.id === face) : undefined;
  const lue = lecture ? cartes.get(lecture) : undefined;

  return (
    <Contexte value={contexte}>
      <div className={styles.ecran} data-onglet={onglet}>
        <div className={styles.bandeau} role="status" aria-live="polite">
          {tirage ? (
            <>
              {t.choisirCible} <button onClick={() => setTirage(null)}>{t.annuler}</button>
            </>
          ) : (
            message
          )}
        </div>
        <Panneau
          vue={vue}
          t={t}
          occupe={occupe}
          attente={attente}
          notes={notes}
          dits={dits}
          titre={titre}
          onLettre={() => setLettre(true)}
          onLangue={changerLangue}
          onFouiller={(lieu) => agir({ type: "fouiller", lieu })}
          onInterroger={parler}
          onBoire={() => agir({ type: "boire" })}
          onRetirerFil={(cle) => setAttente((a) => a.filter((f) => cleFil(f.de, f.vers) !== cle))}
          onProposer={proposer}
          onRecommencer={() => window.confirm(t.confirmerRecommencer) && repartir()}
        />

        <main className={styles.centre}>
          <h2 className={styles.cache}>{t.tableau}</h2>
          <Tableau
            noeuds={noeuds}
            aretes={aretes}
            vide={t.tableauVide}
            onNoeuds={(changes: NodeChangeset<NoeudCarte>) => setNoeuds((n) => changes.applyTo(n))}
            onCarte={cliquerCarte}
            onRelier={relier}
            onArete={(id) => id.startsWith("a:") && setAttente((a) => a.filter((f) => `a:${cleFil(f.de, f.vers)}` !== id))}
          />
          <section className={styles.pile} aria-label={t.pile}>
            <h2>{t.pile}</h2>
            {pile.length === 0 ? (
              <p className={styles.discret}>{vue.cartes.length ? "" : t.pileVide}</p>
            ) : (
              <ul>
                {pile.map((c) => (
                  <li key={c.id}>
                    <button className={`${styles.petite} ${styles[c.genre]}`} onClick={() => setLecture(c.id)}>
                      <span className={styles.genre}>{t.genres[c.genre]}</span>
                      {c.titre}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </main>

        {/* Sur un telephone, un onglet a la fois : l'enquete ou le tableau. */}
        <nav className={styles.onglets} aria-label={t.onglets}>
          <button aria-pressed={onglet === "enquete"} onClick={() => setOnglet("enquete")}>
            {t.ongletEnquete}
          </button>
          <button aria-pressed={onglet === "tableau"} onClick={() => setOnglet("tableau")}>
            {t.ongletTableau}
            {pile.length > 0 && <span className={styles.compte}> {pile.length}</span>}
          </button>
        </nav>
      </div>

      {lue && (
        <Lecture
          key={lue.id}
          carte={lue}
          langue={langue}
          sauvegarde={sauvegarde}
          t={t}
          noms={noms}
          surTableau={noeuds.some((n) => n.id === lue.id)}
          autres={noeuds.filter((n) => n.id !== lue.id).map((n) => ({ id: n.id, titre: titre(n.id) }))}
          onRelier={(vers) => {
            setLecture(null);
            relier(lue.id, vers);
          }}
          detachable={!tenueParUnFil(lue.id)}
          onFermer={() => setLecture(null)}
          onPunaiser={() => {
            punaiser(lue.id);
            setLecture(null);
          }}
          onDepunaiser={() => {
            setNoeuds((n) => n.filter((x) => x.id !== lue.id));
            setLecture(null);
          }}
          onTirer={() => {
            setTirage(lue.id);
            setLecture(null);
          }}
        />
      )}

      {choix && <ChoixFil titres={[titre(choix.de), titre(choix.vers)]} t={t} onPoser={poserFil} onAnnuler={() => setChoix(null)} />}

      {enFace && (
        <Dialogue
          key={enFace.id}
          suspect={enFace}
          sujets={sujets(vue, enFace.id)}
          dits={dits}
          onDit={entendre}
          t={t}
          onFermer={() => setFace(null)}
        />
      )}

      {lettre && (
        <Fenetre titre={t.lettre} onFermer={() => setLettre(false)}>
          <article className={styles.lettre}>
            <p className={styles.entete}>{vue.briefing.entete}</p>
            {vue.briefing.texte.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            <p className={styles.signature}>{vue.briefing.signature}</p>
          </article>
          <section aria-labelledby="regles">
            <h2 id="regles">{t.regleTitre}</h2>
            <ul className={styles.regles}>
              {t.regles.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </section>
          <div className={styles.boutons}>
            <button onClick={() => setLettre(false)}>{t.auTravail}</button>
          </div>
        </Fenetre>
      )}
    </Contexte>
  );
}
