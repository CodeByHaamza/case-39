"use client";
/**
 * L'ecran de l'enquete. Il ne sait rien de la solution : il montre la vue que rend le serveur
 * (usePartie), et range le tableau et les notes du joueur dans le navigateur.
 */
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import type { Edge, NodeChangeset } from "@xyflow/react";
import type { Raison } from "../moteur/affaire";
import type { Accusation as Choix, Fil } from "../moteur/partie";
import { Accusation, type Brouillon } from "./Accusation";
import { Bureau } from "./Bureau";
import { Carnet } from "./Carnet";
import { ChoixFil } from "./ChoixFil";
import { Cigarettes } from "./Cigarettes";
import { Contexte, type ContexteTableau, type NoeudCarte } from "./contexte";
import { Defi } from "./Defi";
import { attenteDepart, commencee, LARGEUR_CARTE, noeud, noeudsDepart, placeLibre, visagesFin } from "./depart";
import { Dialogue } from "./Dialogue";
import { Finale, type Acte } from "./Finale";
import { Images } from "./images";
import { Lecture } from "./Lecture";
import { Lettre } from "./Lettre";
import { cleFil, memoire, type Notes } from "./memoire";
import { Nuit } from "./Nuit";
import { Panneau } from "./Panneau";
import { Pile } from "./Pile";
import { usePluie } from "./pluie";
import { useReglages } from "./reglages";
import { sujets } from "./replique";
import { Tableau, type NoeudTableau, type PriseTableau } from "./Tableau";
import { TEXTES } from "./textes";
import { Trouvaille } from "./Trouvaille";
import { usePartie } from "./usePartie";
import styles from "./enquete.module.css";

/** Ce qui s'ouvre par-dessus l'enquete ou le bureau, une chose a la fois. */
type Ouvert = "lettre" | "carnet" | "nuit" | "reglages" | "defi" | "accusation";

export default function Enquete() {
  const { langue, vue, sauvegarde, message, setMessage, occupe, agir, repartir, changerLangue } = usePartie({
    onReprise(v) {
      setNoeuds(noeudsDepart(v, memoire.positions()));
      setNotes(memoire.notes());
      setAttente(attenteDepart(v, memoire.attente()));
      setDits(memoire.dits());
    },
    onNeuve() {
      setNoeuds([]);
      setAttente([]);
      setNotes({});
      setDits([]);
      setFace(null);
      setTirage(null);
      setLecture(null);
      setTrouvees([]);
      setBrouillon({});
      setActe(null);
      setBureau(null);
      setOuvert("lettre");
    },
  });
  const [noeuds, setNoeuds] = useState<NoeudCarte[]>([]);
  const [notes, setNotes] = useState<Notes>({});
  const [attente, setAttente] = useState<Fil[]>([]);
  const [lecture, setLecture] = useState<string | null>(null);
  const [tirage, setTirage] = useState<string | null>(null);
  const [choix, setChoix] = useState<{ de: string; vers: string } | null>(null);
  const [dits, setDits] = useState<string[]>([]);
  const [face, setFace] = useState<string | null>(null);
  // Ce qu'on vient de trouver, montre piece par piece.
  const [trouvees, setTrouvees] = useState<string[]>([]);
  const tableau = useRef<PriseTableau>(null);
  // Le jeu s'ouvre sur le bureau, et la pause y ramene.
  const [bureau, setBureau] = useState<"accueil" | "pause" | null>("accueil");
  const [ouvert, setOuvert] = useState<Ouvert | null>(null);
  const [brouillon, setBrouillon] = useState<Brouillon>({});
  const [acte, setActe] = useState<Acte | null>(null);
  const [onglet, setOnglet] = useState<"enquete" | "tableau">("enquete");
  const t = TEXTES[langue];
  const { calme, pluie } = useReglages();
  usePluie(pluie);

  useEffect(() => {
    document.documentElement.lang = langue;
    document.documentElement.dataset.calme = String(calme);
  }, [langue, calme]);

  // Echap lache le fil qu'on tient, ou recule jusqu'au bureau. Une fenetre ouverte passe avant : elle se ferme seule.
  const echapper = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== "Escape" || !vue || document.querySelector("dialog[open]")) return;
    // Sinon le navigateur finit son Echap sur le bureau qui vient de s'ouvrir, et le referme.
    e.preventDefault();
    if (tirage) setTirage(null);
    else setBureau("pause");
  });
  useEffect(() => {
    const ecouter = (e: KeyboardEvent) => echapper(e);
    window.addEventListener("keydown", ecouter);
    return () => window.removeEventListener("keydown", ecouter);
  }, []);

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

  const images = useMemo(() => ({ langue, sauvegarde: sauvegarde ?? "" }), [langue, sauvegarde]);

  const visages = useMemo(() => (vue ? visagesFin(vue, noeuds) : []), [vue, noeuds]);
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
    const fils = [...(vue?.fils ?? []).map((f) => arete(f, true)), ...attente.map((f) => arete(f, false))];
    const tenus = fils.filter((e) => sur.has(e.source) && sur.has(e.target));
    if (visages.length < 2) return tenus;
    const [source, target] = visages.map((v) => v.id);
    return [...tenus, { id: "fin", source, sourceHandle: "s", target, targetHandle: "c", type: "straight", className: styles.traitRouge }];
  }, [noeuds, visages, vue, attente, t]);

  function punaiser(id: string, ou?: { x: number; y: number }) {
    setNoeuds((n) => (n.some((x) => x.id === id) ? n : [...n, noeud(id, ou ?? placeLibre(n))]));
  }

  /** Une carte lachee : sur le tableau elle se punaise la, ailleurs elle retourne dans la pile. */
  function deposer(id: string, x: number, y: number) {
    const ou = tableau.current?.sous(x, y);
    // La punaise arrive sous le doigt, au milieu du haut de la carte.
    if (ou) punaiser(id, { x: ou.x - LARGEUR_CARTE / 2, y: ou.y - 12 });
  }

  const tenueParUnFil = (id: string) => [...(vue?.fils ?? []), ...attente].some((f) => f.de === id || f.vers === id);

  function relier(de: string, vers: string) {
    setTirage(null);
    if (!vue || de === vers) return;
    const cle = cleFil(de, vers);
    if (vue.fils.some((f) => cleFil(f.de, f.vers) === cle)) return setMessage(t.dejaValide);
    if (attente.some((f) => cleFil(f.de, f.vers) === cle)) return setMessage(t.enDouble);
    // Tout est prouve, ou l'affaire est close : il n'y a plus de fil a poser.
    if (vue.tailleTrio === 0) return setMessage(vue.fin ? t.affaireClose : t.fini);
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

  async function fouiller(lieu: string) {
    const r = await agir({ type: "fouiller", lieu });
    if (r?.retour?.type === "fouille") setTrouvees(r.retour.nouvelles);
  }

  async function proposer() {
    const r = await agir({ type: "proposer", fils: attente });
    if (r?.retour?.type !== "verdict" || !r.retour.tient) return;
    setAttente([]);
    setTrouvees(r.retour.nouvelles);
    // Le defi attend son tour : la trouvaille d'abord.
    if (r.vue.fini) setOuvert("defi");
  }

  async function accuser(choix: Choix) {
    const r = await agir({ type: "accuser", ...choix });
    if (!r?.vue.fin) return;
    setOuvert(null);
    setAttente([]);
    setTirage(null);
    setActe("scene");
  }

  if (!vue || !sauvegarde) {
    return (
      <main className={styles.attente}>
        <h1>Case 39</h1>
        <p role="status">{message || t.chargement}</p>
        {message && <button onClick={() => window.location.reload()}>{t.reessayer}</button>}
      </main>
    );
  }

  const fermer = () => setOuvert(null);
  const recommencer = () => {
    if (!window.confirm(t.confirmerRecommencer)) return;
    // Le bureau et le rapport cachent le bandeau : on les ferme, pour lire le message si la ligne est coupee.
    setBureau(null);
    setActe(null);
    void repartir();
  };
  const pile = vue.cartes.filter((c) => !noeuds.some((n) => n.id === c.id));
  const enFace = face ? vue.personnages.find((p) => p.id === face) : undefined;
  const lue = lecture ? cartes.get(lecture) : undefined;

  return (
    <Images value={images}>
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
            onBureau={() => setBureau("pause")}
            onCarnet={() => setOuvert("carnet")}
            onNuit={() => setOuvert("nuit")}
            onFouiller={fouiller}
            onInterroger={parler}
            onBoire={() => agir({ type: "boire" })}
            onRetirerFil={(cle) => setAttente((a) => a.filter((f) => cleFil(f.de, f.vers) !== cle))}
            onProposer={proposer}
            onRecommencer={recommencer}
            onAccuser={() => setOuvert("accusation")}
            onRapport={() => setActe("rapport")}
          />

          <main className={styles.centre}>
            <h2 className={styles.cache}>{t.tableau}</h2>
            <Tableau
              // A la sortie de la fin, un tableau neuf : il se cadre sur les deux visages et le trait.
              key={vue.fin && !acte ? "close" : "ouverte"}
              ref={tableau}
              noeuds={[...noeuds, ...visages]}
              aretes={aretes}
              vide={t.tableauVide}
              onNoeuds={(changes: NodeChangeset<NoeudTableau>) =>
                // Les visages de la fin ne bougent pas : seules les cartes se rangent.
                setNoeuds((n) => changes.applyTo(n).filter((x): x is NoeudCarte => x.type === "carte"))
              }
              onCarte={cliquerCarte}
              onRelier={relier}
              onArete={(id) => id.startsWith("a:") && setAttente((a) => a.filter((f) => `a:${cleFil(f.de, f.vers)}` !== id))}
            />
            <Pile cartes={pile} vide={vue.cartes.length === 0} t={t} onLire={setLecture} onPoser={deposer} />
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

        {ouvert === "accusation" && !vue.fin && (
          <Accusation
            vue={vue}
            t={t}
            occupe={occupe}
            brouillon={brouillon}
            onBrouillon={setBrouillon}
            onAccuser={accuser}
            onFermer={fermer}
          />
        )}

        {acte && vue.fin && (
          <Finale
            key={acte}
            vue={{ ...vue, fin: vue.fin }}
            t={t}
            depart={acte}
            onFermer={() => {
              setActe(null);
              setOnglet("tableau");
            }}
            onRecommencer={recommencer}
          />
        )}

        {bureau && (
          <Bureau
            t={t}
            calme={calme}
            accueil={bureau === "accueil"}
            commencee={commencee(vue)}
            onEntrer={() => {
              setBureau(null);
              if (bureau === "accueil" && !commencee(vue)) setOuvert("lettre");
            }}
            onObjet={(o) => {
              if (o === "cafe") recommencer();
              else setOuvert(({ plan: "nuit", carnet: "carnet", telephone: "lettre", clope: "reglages" } as const)[o]);
            }}
          />
        )}

        {trouvees.length > 0 && (
          <Trouvaille
            key={trouvees.join()}
            cartes={trouvees.flatMap((id) => cartes.get(id) ?? [])}
            t={t}
            noms={noms}
            onFin={() => setTrouvees([])}
          />
        )}

        {/* Apres le bureau dans la page, pour s'ouvrir par-dessus. */}
        {ouvert === "lettre" && <Lettre briefing={vue.briefing} t={t} onFermer={fermer} />}
        {ouvert === "carnet" && <Carnet t={t} fils={vue.fils} phrases={notes} titre={titre} onFermer={fermer} />}
        {ouvert === "nuit" && <Nuit vue={vue} t={t} onFermer={fermer} />}
        {ouvert === "reglages" && <Cigarettes t={t} occupe={occupe} onLangue={changerLangue} onFermer={fermer} />}
        {ouvert === "defi" && trouvees.length === 0 && vue.accusation.defi && (
          <Defi texte={vue.accusation.defi} t={t} onAccuser={() => setOuvert("accusation")} onFermer={fermer} />
        )}
      </Contexte>
    </Images>
  );
}
