"use client";
/**
 * L'ecran de l'enquete : il assemble la vue que rend le serveur (usePartie), ce que le joueur range
 * (useTableau), et la fenetre ouverte. Il ne sait rien de la solution.
 */
import dynamic from "next/dynamic";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import type { Accusation as Choix } from "../moteur/partie";
import { Accusation, type Brouillon } from "./Accusation";
import { lieuServi } from "./api";
import { Bureau } from "./Bureau";
import { Carnet } from "./Carnet";
import { ChoixFil } from "./ChoixFil";
import { Cigarettes } from "./Cigarettes";
import commun from "./commun.module.css";
import { Contexte, type ContexteTableau } from "./contexte";
import { DECORS, estOuvert, type LieuServi } from "./decors";
import { Defi } from "./Defi";
import { commencee, visagesFin } from "./depart";
import { Dialogue } from "./Dialogue";
import { Finale, type Acte } from "./Finale";
import { Images } from "./images";
import { Lecture } from "./Lecture";
import { Lettre } from "./Lettre";
import { memoire } from "./memoire";
import { messageErreur } from "./messages";
import { Nuit } from "./Nuit";
import { Panneau } from "./Panneau";
import { Pile } from "./Pile";
import { usePluie } from "./pluie";
import { Promenade } from "./Promenade";
import { useReglages } from "./reglages";
import { aDuNouveau, sujets } from "./replique";
import { TEXTES } from "./textes";
import { Trouvaille } from "./Trouvaille";
import { usePartie } from "./usePartie";
import { useTableau } from "./useTableau";
import styles from "./enquete.module.css";

// Le tableau porte React Flow, le plus gros morceau du jeu : il arrive a part, pendant qu'on est encore au bureau.
const chargerTableau = () => import("./Tableau");
const Tableau = dynamic(() => chargerTableau().then((m) => m.Tableau), {
  ssr: false,
  // Sa place est tenue : sinon la pile s'affiche tout en haut, puis saute en bas.
  loading: () => <div className={styles.place} />,
});

/** Ce qui s'ouvre par-dessus l'enquete ou le bureau, une chose a la fois. */
type Ouvert = "lettre" | "carnet" | "nuit" | "reglages" | "defi" | "accusation";

export default function Enquete() {
  const { langue, vue, sauvegarde, message, setMessage, occupe, agir, repartir, changerLangue } = usePartie({
    onReprise(v) {
      tableau.reprendre(v);
      setDits(memoire.dits());
      void chargerTableau();
    },
    onNeuve() {
      tableau.vider();
      setDits([]);
      setFace(null);
      setPromenade(null);
      setLecture(null);
      setTrouvees([]);
      setBrouillon({});
      setActe(null);
      setBureau(null);
      setOuvert("lettre");
    },
  });
  const t = TEXTES[langue];
  const tableau = useTableau(vue, t, setMessage);
  const [lecture, setLecture] = useState<string | null>(null);
  const [dits, setDits] = useState<string[]>([]);
  const [face, setFace] = useState<string | null>(null);
  // Le lieu ou l'on marche, avec son decor et ses mots.
  const [promenade, setPromenade] = useState<(LieuServi & { id: string }) | null>(null);
  // Ce qu'on vient de trouver, montre piece par piece.
  const [trouvees, setTrouvees] = useState<string[]>([]);
  // Le jeu s'ouvre sur le bureau, et la pause y ramene.
  const [bureau, setBureau] = useState<"accueil" | "pause" | null>("accueil");
  const [ouvert, setOuvert] = useState<Ouvert | null>(null);
  const [brouillon, setBrouillon] = useState<Brouillon>({});
  const [acte, setActe] = useState<Acte | null>(null);
  const [onglet, setOnglet] = useState<"enquete" | "tableau">("enquete");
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
    if (tableau.tirage) tableau.setTirage(null);
    else setBureau("pause");
  });
  useEffect(() => {
    const ecouter = (e: KeyboardEvent) => echapper(e);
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
  const images = useMemo(() => ({ langue, sauvegarde: sauvegarde ?? "" }), [langue, sauvegarde]);

  const visages = useMemo(() => (vue ? visagesFin(vue, noeuds) : []), [vue, noeuds]);
  function cliquerCarte(id: string) {
    if (tirage && tirage !== id) tableau.relier(tirage, id);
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
    if (estOuvert(id)) return setPromenade({ id, decor: DECORS[id], mots: t.promenade.lieux[id] });
    const r = await lieuServi(langue, sauvegarde!, id);
    if ("erreur" in r) return setMessage(messageErreur(r.erreur, t));
    setMessage("");
    setPromenade({ id, ...r });
  }

  async function ramasser(lieu: string, rang: number) {
    const r = await agir({ type: "ramasser", lieu, rang });
    if (r?.retour?.type === "fouille") setTrouvees(r.retour.nouvelles);
    return r !== null;
  }

  async function proposer() {
    const r = await agir({ type: "proposer", fils: attente });
    if (r?.retour?.type !== "verdict" || !r.retour.tient) return;
    tableau.viderAttente();
    setTrouvees(r.retour.nouvelles);
    // Le defi attend son tour : la trouvaille d'abord.
    if (r.vue.fini) setOuvert("defi");
  }

  async function accuser(choix: Choix) {
    const r = await agir({ type: "accuser", ...choix });
    if (!r?.vue.fin) return;
    setOuvert(null);
    tableau.viderAttente();
    tableau.setTirage(null);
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
  const pile = vue.cartes.filter((c) => !tableau.surLeTableau(c.id));
  const enFace = face ? vue.personnages.find((p) => p.id === face) : undefined;
  const ici = vue.lieux.find((l) => l.id === promenade?.id);
  const lue = lecture ? cartes.get(lecture) : undefined;

  return (
    <Images value={images}>
      <Contexte value={contexte}>
        <div className={styles.ecran} data-onglet={onglet}>
          <div className={styles.bandeau} role="status" aria-live="polite">
            {tirage ? (
              <>
                {t.choisirCible} <button onClick={() => tableau.setTirage(null)}>{t.annuler}</button>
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
            notes={tableau.notes}
            dits={dits}
            titre={titre}
            onBureau={() => setBureau("pause")}
            onCarnet={() => setOuvert("carnet")}
            onNuit={() => setOuvert("nuit")}
            onFouiller={entrer}
            onInterroger={parler}
            onBoire={() => agir({ type: "boire", tendus: attente.map(({ de, vers }) => ({ de, vers })) })}
            onRetirerFil={tableau.retirerFil}
            onProposer={proposer}
            onRecommencer={recommencer}
            onAccuser={() => setOuvert("accusation")}
            onRapport={() => setActe("rapport")}
          />

          <main className={styles.centre}>
            <h2 className={commun.cache}>{t.tableau}</h2>
            <Tableau
              // A la sortie de la fin, un tableau neuf : il se cadre sur les deux visages et le trait.
              key={vue.fin && !acte ? "close" : "ouverte"}
              prise={tableau.prise}
              noeuds={noeuds}
              visages={visages}
              valides={vue.fils}
              attente={attente}
              t={t}
              onNoeuds={tableau.setNoeuds}
              onCarte={cliquerCarte}
              onRelier={tableau.relier}
              onRetirer={tableau.retirerFil}
            />
            <Pile cartes={pile} vide={vue.cartes.length === 0} t={t} onLire={setLecture} onPoser={tableau.deposer} />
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

        {ici && promenade && (
          <Promenade
            lieu={ici}
            decor={promenade.decor}
            mots={promenade.mots}
            noms={noms}
            // Jamais interroge, ou quelque chose a ajouter. Plus rien a entendre quand l'affaire est close.
            neufs={vue.personnages.filter((p) => !vue.fin && !p.victime && (!p.interroge || aDuNouveau(vue, p.id, dits))).map((p) => p.id)}
            t={t}
            message={message}
            onRamasser={(rang) => ramasser(ici.id, rang)}
            onParler={parler}
            onRelire={setLecture}
            onFermer={() => setPromenade(null)}
          />
        )}

        {lue && (
          <Lecture
            key={lue.id}
            carte={lue}
            t={t}
            noms={noms}
            surTableau={tableau.surLeTableau(lue.id)}
            autres={noeuds.filter((n) => n.id !== lue.id).map((n) => ({ id: n.id, titre: titre(n.id) }))}
            onRelier={(vers) => {
              setLecture(null);
              tableau.relier(lue.id, vers);
            }}
            detachable={!tableau.tenueParUnFil(lue.id)}
            onFermer={() => setLecture(null)}
            onPunaiser={() => {
              tableau.punaiser(lue.id);
              setLecture(null);
            }}
            onDepunaiser={() => {
              tableau.depunaiser(lue.id);
              setLecture(null);
            }}
            onTirer={() => {
              tableau.setTirage(lue.id);
              setLecture(null);
            }}
          />
        )}

        {tableau.choix && (
          <ChoixFil
            titres={[titre(tableau.choix.de), titre(tableau.choix.vers)]}
            t={t}
            onPoser={tableau.poserFil}
            onAnnuler={tableau.annulerChoix}
          />
        )}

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
        {ouvert === "carnet" && <Carnet t={t} fils={vue.fils} phrases={tableau.notes} titre={titre} onFermer={fermer} />}
        {ouvert === "nuit" && <Nuit vue={vue} t={t} onFermer={fermer} />}
        {ouvert === "reglages" && <Cigarettes t={t} occupe={occupe} onLangue={changerLangue} onFermer={fermer} />}
        {ouvert === "defi" && trouvees.length === 0 && vue.accusation.defi && (
          <Defi texte={vue.accusation.defi} t={t} onAccuser={() => setOuvert("accusation")} onFermer={fermer} />
        )}
      </Contexte>
    </Images>
  );
}
