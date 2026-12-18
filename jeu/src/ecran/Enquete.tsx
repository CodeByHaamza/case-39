"use client";
/**
 * L'ecran de l'enquete, un endroit a la fois : le bureau de l'inspecteur, la carte, ou le tableau. Il assemble la vue que rend le serveur (usePartie), ce que le joueur range
 * (useTableau), et la fenetre ouverte. Il ne sait rien de la solution.
 */
import dynamic from "next/dynamic";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { HTML } from "../moteur/langues";
import type { Accusation as Choix } from "../moteur/partie";
import { Accusation, type Brouillon } from "./Accusation";
import { Allumettes } from "./Allumettes";
import { Annonce } from "./Annonce";
import { lieuServi } from "./api";
import { Barre, type Moment } from "./Barre";
import type { Bruit } from "./bruits";
import { Bureau } from "./Bureau";
import { Cabinet } from "./Cabinet";
import { Cafe } from "./Cafe";
import { Carnet } from "./Carnet";
import { ChoixFil } from "./ChoixFil";
import { Cigarettes } from "./Cigarettes";
import { aClasser, Classeur } from "./Classeur";
import { Club } from "./Club";
import { Contexte, type ContexteTableau } from "./contexte";
import { DECORS, estOuvert, type LieuServi } from "./decors";
import { Defi } from "./Defi";
import { commencee, visagesFin } from "./depart";
import { Dialogue } from "./Dialogue";
import { Fils } from "./Fils";
import { duelEnAttente, Finale, type Acte } from "./Finale";
import { Images } from "./images";
import { Labo } from "./Labo";
import { Lecture } from "./Lecture";
import { Lettre } from "./Lettre";
import { cleFil, memoire } from "./memoire";
import { messageErreur } from "./messages";
import { Nuit } from "./Nuit";
import { Musique } from "./Musique";
import { Ouverture } from "./Ouverture";
import { Pile } from "./Pile";
import { Porte } from "./Porte";
import { useSon } from "./pluie";
import { Promenade } from "./Promenade";
import { useReglages } from "./reglages";
import { aDuNouveau, peutPresser, sujets } from "./replique";
import { jouer, useBruit } from "./son";
import { avecMots, TEXTES } from "./textes";
import { Transition } from "./Transition";
import { Trouvaille } from "./Trouvaille";
import { usePartie } from "./usePartie";
import { useTableau } from "./useTableau";
import { Verdict } from "./Verdict";
import { ilNeige } from "./zones";
import styles from "./enquete.module.css";

// Le tableau porte React Flow, le plus gros morceau du jeu : il arrive a part, pendant qu'on est encore au bureau.
const chargerTableau = () => import("./Tableau");
const Tableau = dynamic(() => chargerTableau().then((m) => m.Tableau), {
  ssr: false,
  // Sa place est tenue : sinon la main s'affiche tout en haut, puis saute en bas.
  loading: () => <div className={styles.place} />,
});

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

export default function Enquete() {
  const { langue, vue, sauvegarde, message, setMessage, occupe, agir, repartir, ouvrir, changerLangue } = usePartie({
    onReprise(v) {
      tableau.reprendre(v);
      setDits(memoire.dits());
      void chargerTableau();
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
  const [acte, setActe] = useState<Acte | null>(null);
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

  if (!vue || !sauvegarde) {
    return (
      <main className={styles.attente}>
        <h1>Case 39</h1>
        <p role="status">{message.texte || t.chargement}</p>
        {message.texte && <button onClick={() => window.location.reload()}>{t.reessayer}</button>}
      </main>
    );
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
  const pile = vue.cartes.filter((c) => !tableau.surLeTableau(c.id)).reverse();
  const enFace = face ? vue.personnages.find((p) => p.id === face) : undefined;
  const ici = vue.lieux.find((l) => l.id === promenade?.id);
  const lue = lecture ? cartes.get(lecture) : undefined;
  const poudree = labo ? cartes.get(labo) : undefined;
  const aRelever = vue.fin ? [] : vue.cartes.filter((c) => c.empreinte);
  const trouvaille = trouvees.length > 0 && !verdict;
  const porte = trouvees.length || verdict ? undefined : vue.lieux.find((l) => l.id === portes[0] && l.annonce);
  /** Une fenetre cache l'ecran de l'enquete. */
  const couvert = !!(bureau || ouvert || promenade || lue || labo || tableau.choix || enFace || acte || trouvaille || porte);

  /** Ce qu'on laisse a la musique : les films et la confrontation ont leurs propres sons, et on parle par-dessus. */
  const place = ouvert === "film" || ouvert === "appel" || (acte && acte !== "rapport") ? 0 : enFace ? 0.5 : 1;

  const ailleurs = moment !== "cabinet";
  return (
    <Images value={images}>
      <Musique morceau={`affaire-${vue.numero}`} place={place} />
      <Contexte value={contexte}>
        <div className={styles.ecran} data-moment={moment}>
          {!ailleurs && (
            <section className={styles.cabinet} aria-label={t.cabinet.nom}>
              <Cabinet
                key={depuis}
                langue={langue}
                t={t}
                enMain={vue.fin ? 0 : pile.length}
                cafe={vue.fin ? "froid" : commencee(vue) ? "chaud" : "trop tot"}
                depuis={depuis}
                neige={ilNeige(vue.numero)}
                onClasseur={aClasser(vue) ? () => setOuvert("classeur") : undefined}
                onSortir={() => regarder("club")}
                onTableau={() => regarder("tableau")}
                onTable={() => setBureau("pause")}
                onCafe={() => setOuvert("cafe")}
              />
            </section>
          )}
          {ailleurs && (
            <Barre
              moment={moment}
              cafe={vue.fin ? undefined : vue.cafe.reste}
              aRelever={aRelever.length}
              t={t}
              onReculer={() => regarder("cabinet")}
              onCarnet={() => setOuvert("carnet")}
              onNuit={() => setOuvert("nuit")}
              onCafe={() => setOuvert("cafe")}
              onMallette={() => setLabo(aRelever[0].id)}
            />
          )}
          <p role="status" aria-live="polite" className={styles.annonce}>
            {tirage ? (
              <span className={styles.consigne}>
                {t.choisirCible} <button onClick={() => tableau.setTirage(null)}>{t.annuler}</button>
              </span>
            ) : (
              message.texte && <Annonce key={message.n} texte={message.texte} couverte={couvert} onFin={() => setMessage("")} />
            )}
          </p>

          {/* `inert`, et pas seulement cache : React Flow force ses cartes a etre visibles, et elles prendraient les clics. */}
          <main className={styles.moments}>
            <section
              className={`${styles.moment} ${styles.club}`}
              data-actif={moment === "club"}
              inert={moment !== "club"}
              aria-label={t.club}
            >
              <Club vue={vue} dits={dits} t={t} occupe={occupe} actif={moment === "club"} onFouiller={entrer} onInterroger={parler} />
            </section>
            <section
              className={`${styles.moment} ${styles.reflexion}`}
              data-actif={moment === "tableau"}
              inert={moment !== "tableau"}
              aria-label={t.tableau}
            >
              <Tableau
                // A la sortie de la fin, un tableau neuf : il se cadre sur les deux visages et le trait.
                key={vue.fin && !acte ? "close" : "ouverte"}
                prise={tableau.prise}
                noeuds={noeuds}
                visages={visages}
                valides={vue.fils}
                attente={attente}
                verdict={verdict?.tient ?? null}
                t={t}
                onNoeuds={tableau.setNoeuds}
                onCarte={cliquerCarte}
                onRelier={tendre}
                onRetirer={tableau.retirerFil}
              />
              <div className={styles.tablette}>
                <Pile
                  cartes={pile}
                  vide={vue.cartes.length === 0}
                  baissee={baissee}
                  t={t}
                  onBaisser={() => setBaissee(!baissee)}
                  onLire={setLecture}
                  onPoser={tableau.deposer}
                />
                <Fils
                  vue={vue}
                  attente={attente}
                  notes={tableau.notes}
                  serre={baissee}
                  t={t}
                  occupe={occupe}
                  titre={titre}
                  onRetirer={tableau.retirerFil}
                  onProposer={proposer}
                  onAccuser={() => setOuvert("accusation")}
                  // Parti avant la fin du duel : c'est la qu'il revient.
                  onRapport={() => setActe(vue.fin && duelEnAttente(vue.fin) ? "scene" : "rapport")}
                />
              </div>
            </section>
          </main>
          {verdict && <Verdict {...verdict} t={t} onFin={() => setVerdict(null)} />}
        </div>

        {ici && promenade && (
          <Promenade
            key={promenade.id}
            lieu={ici}
            decor={promenade.decor}
            mots={promenade.mots}
            depuis={promenade.depuis}
            fermes={vue.lieux.filter((l) => l.etat === "ferme").map((l) => l.id)}
            noms={noms}
            // Jamais interroge, ou quelque chose a ajouter. Plus rien a entendre quand l'affaire est close.
            neufs={vue.personnages.filter((p) => !vue.fin && !p.victime && (!p.interroge || aDuNouveau(vue, p.id, dits))).map((p) => p.id)}
            t={t}
            message={message.texte}
            onRamasser={(rang) => ramasser(ici.id, rang)}
            onParler={parler}
            onRelire={setLecture}
            onPasser={(suivante) => passer(suivante, ici.id)}
            onFermer={() => {
              voulu.current++;
              setPromenade(null);
            }}
          />
        )}

        {lue && (
          <Lecture
            key={lue.id}
            carte={lue}
            t={t}
            noms={noms}
            surTableau={tableau.surLeTableau(lue.id)}
            autres={vue.cartes.filter((c) => c.id !== lue.id)}
            onRelier={(vers) => tableau.relier(lue.id, vers)}
            detachable={!tableau.tenueParUnFil(lue.id)}
            onFermer={() => setLecture(null)}
            onPunaiser={() => {
              jouer("punaise");
              tableau.punaiser(lue.id);
              setLecture(null);
            }}
            onDepunaiser={() => {
              tableau.depunaiser(lue.id);
              setLecture(null);
            }}
            onTirer={
              moment === "tableau"
                ? () => {
                    tableau.setTirage(lue.id);
                    setLecture(null);
                  }
                : undefined
            }
            onPoudrer={lue.empreinte && !vue.fin ? () => setLabo(lue.id) : undefined}
          />
        )}
        {poudree && (
          <Labo
            // Pas la cle de sa lecture, qui reste ouverte dessous.
            key={`labo-${poudree.id}`}
            objet={poudree}
            objets={aRelever}
            onObjet={setLabo}
            gens={vue.personnages}
            t={t}
            occupe={occupe}
            message={message.texte}
            onRelever={(qui) => relever(poudree.id, qui)}
            onFermer={() => setLabo(null)}
          />
        )}

        {tableau.choix && (
          <ChoixFil
            paire={[tableau.choix.de, tableau.choix.vers].flatMap((id) => cartes.get(id) ?? [])}
            t={t}
            onPoser={(raison, note) => {
              tableau.poserFil(raison, note);
              // Du club, on ne voit pas le fil : on dit combien sont prets.
              setMessage(moment === "tableau" ? "" : t.filsPrets(attente.length + 1, vue.tailleTrio));
              setLecture(null);
            }}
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
            aPresser={peutPresser(vue, enFace.id, dits)}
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
            message={message.texte}
            onTirer={async (cible) => (await agir({ type: "degainer", cible })) !== null}
            onFermer={() => {
              setActe(null);
              regarder("tableau");
            }}
            onRecommencer={() => setFeu(true)}
            onAffaire={vue.suite === undefined ? undefined : () => void ouvrir(vue.suite!)}
          />
        )}

        {bureau && (
          <Bureau
            t={t}
            calme={calme}
            accueil={bureau === "accueil"}
            commencee={commencee(vue)}
            close={vue.fin !== undefined}
            onEntrer={() => {
              setBureau(null);
              if (bureau === "accueil" && !commencee(vue)) setOuvert(memoire.ouverture() ? "lettre" : "film");
            }}
            onObjet={(o) =>
              setOuvert(({ plan: "nuit", carnet: "carnet", telephone: "lettre", clope: "reglages", cafe: "cafe" } as const)[o])
            }
          />
        )}

        {trouvaille && (
          <Trouvaille
            key={trouvees.join()}
            cartes={trouvees.flatMap((id) => cartes.get(id) ?? [])}
            t={t}
            noms={noms}
            numero={vue.numero}
            onFin={() => setTrouvees([])}
            onPoudrer={(id) => {
              setTrouvees([]);
              setLabo(id);
            }}
          />
        )}

        {porte && (
          <Porte
            key={porte.id}
            lieu={porte}
            numero={vue.numero}
            t={t}
            onEntrer={() => {
              setPortes([]);
              regarder("club");
              void entrer(porte.id);
            }}
            onFermer={() => setPortes(portes.slice(1))}
          />
        )}

        {/* Apres le bureau dans la page, pour s'ouvrir par-dessus. */}
        {ouvert === "film" && (
          <Ouverture
            t={t}
            onFin={() => {
              memoire.garderOuverture();
              setOuvert("lettre");
            }}
          />
        )}
        {ouvert === "appel" && <Transition numero={vue.numero} lignes={appel} t={t} onFin={() => setOuvert("lettre")} />}
        {ouvert === "classeur" && (
          <Classeur vue={vue} t={t} occupe={occupe} message={message.texte} onOuvrir={(n) => void ouvrir(n)} onFermer={fermer} />
        )}
        {ouvert === "lettre" && <Lettre vue={vue} t={t} onFermer={fermer} />}
        {ouvert === "carnet" && <Carnet t={t} fils={vue.fils} phrases={tableau.notes} titre={titre} onFermer={fermer} />}
        {ouvert === "nuit" && <Nuit vue={vue} t={t} onFermer={fermer} />}
        {ouvert === "cafe" && !vue.fin && (
          <Cafe
            vue={vue}
            t={t}
            occupe={occupe}
            message={message.texte}
            onBoire={async () => {
              const bue = (await agir({ type: "boire", tendus: attente.map(({ de, vers }) => ({ de, vers })) })) !== null;
              if (bue) jouer("tasse", { vite: 0.85 });
              return bue;
            }}
            onFermer={fermer}
          />
        )}
        {ouvert === "reglages" && (
          <Cigarettes
            t={t}
            occupe={occupe}
            langue={langue}
            onLangue={changerLangue}
            onRecommencer={commencee(vue) ? () => setFeu(true) : undefined}
            onFermer={fermer}
          />
        )}
        {feu && <Allumettes t={t} onBruler={recommencer} onGarder={() => setFeu(false)} />}
        {defi && !couvert && !verdict && !vue.fin && vue.accusation.defi && (
          <Defi
            texte={vue.accusation.defi}
            t={t}
            onAccuser={() => {
              setDefi(false);
              setOuvert("accusation");
            }}
            onFermer={() => setDefi(false)}
          />
        )}
      </Contexte>
    </Images>
  );
}
