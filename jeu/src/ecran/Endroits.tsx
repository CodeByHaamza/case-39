"use client";
/** L'endroit ou l'on est : le bureau de l'inspecteur, la carte, ou le tableau. Un seul a la fois, et les deux autres attendent. */
import dynamic from "next/dynamic";
import { Annonce } from "./Annonce";
import { Barre } from "./Barre";
import { Cabinet } from "./Cabinet";
import { aClasser } from "./Classeur";
import { Club } from "./Club";
import { commencee } from "./depart";
import { Fils } from "./Fils";
import { duelEnAttente } from "./Finale";
import { Pile } from "./Pile";
import type { EnqueteOuverte } from "./useEnquete";
import { ilNeige } from "./zones";
import styles from "./enquete.module.css";

// Le tableau porte React Flow, le plus gros morceau du jeu : il arrive a part, pendant qu'on est encore au bureau.
const Tableau = dynamic(() => import("./Tableau").then((m) => m.Tableau), {
  ssr: false,
  // Sa place est tenue : sinon la main s'affiche tout en haut, puis saute en bas.
  loading: () => <div className={styles.place} />,
});

export function Endroits({ enquete }: { enquete: EnqueteOuverte }) {
  const { langue, vue, t, message, setMessage, occupe, moment, regarder, depuis, entrer, parler, dits, titre, acte, setActe } = enquete;
  const { tableau, pile, visages, tendre, cliquerCarte, proposer, baissee, setBaissee, setLecture, verdict } = enquete;
  const { setOuvert, setBureau, setLabo, aRelever, couvert } = enquete;
  const { noeuds, tirage, attente } = tableau;
  const ailleurs = moment !== "cabinet";
  return (
    <>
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
        <section className={`${styles.moment} ${styles.club}`} data-actif={moment === "club"} inert={moment !== "club"} aria-label={t.club}>
          <h1 className={styles.titre}>{t.club}</h1>
          <Club vue={vue} dits={dits} t={t} occupe={occupe} actif={moment === "club"} onFouiller={entrer} onInterroger={parler} />
        </section>
        <section
          className={`${styles.moment} ${styles.reflexion}`}
          data-actif={moment === "tableau"}
          inert={moment !== "tableau"}
          aria-label={t.tableau}
        >
          <h1 className={styles.titre}>{t.tableau}</h1>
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
    </>
  );
}
