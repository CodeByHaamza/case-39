"use client";
/** Face a un suspect : ce qu'il a declare, les questions, et de quoi le presser si on tient la bonne piece. */
import { useState } from "react";
import type { Carte, VuePersonnage } from "../moteur/vue";
import type { VueQuestion } from "../moteur/dialogue";
import { ailleurs, Boite } from "./Boite";
import { Fiche } from "./Fiche";
import { Portrait, visage } from "./Portrait";
import { useReglages } from "./reglages";
import { cleQuestion, clePresse } from "./replique";
import { Scene } from "./Scene";
import styles from "./scene.module.css";
import type { Textes } from "./textes";
import { useRepliques, type Ligne } from "./useRepliques";

interface Props {
  suspect: VuePersonnage;
  /** Ses declarations et ses aveux, deja en main. */
  sujets: Carte[];
  /** Ce que le joueur a deja entendu. */
  dits: readonly string[];
  onDit: (cle: string) => void;
  /** On l'a ecoute, et on tient de quoi le presser. */
  aPresser: boolean;
  t: Textes;
  onFermer: () => void;
}

export function Dialogue({ suspect, sujets, dits, onDit, aPresser, t, onFermer }: Props) {
  const { calme, ms } = useReglages();
  const { accueil, questions } = suspect.dialogue!;
  const r = useRepliques<Ligne>([{ qui: "lui", ...accueil }]);
  const { ligne } = r;
  const moi = ligne.qui === "moi";
  // Une declaration entendue pour la premiere fois : elle se note sur une fiche, une fois dite.
  const [notee, setNotee] = useState<Carte | null>(null);

  function raconter(c: Carte) {
    setNotee(dits.includes(c.id) ? null : c);
    onDit(c.id);
    r.dire([{ qui: "lui", texte: c.texte!, humeur: c.genre === "confrontation" ? "d" : accueil.humeur }]);
  }

  function demander(q: VueQuestion, cle: string) {
    setNotee(null);
    onDit(cle);
    r.dire([
      { qui: "moi", texte: q.question, humeur: q.presse ? "d" : "a", eclat: q.presse },
      { qui: "lui", ...q.reponse },
    ]);
  }

  const choix = (cle: string, texte: string, genre: string, action: () => void) => (
    <li key={cle}>
      <button className={styles.choix} data-genre={genre} data-dit={dits.includes(cle)} onClick={action}>
        {texte}
      </button>
    </li>
  );
  const presse = aPresser ? questions.find((q) => q.presse) : undefined;

  return (
    <Scene titre={suspect.nom} onFermer={onFermer}>
      <div className={styles.plateau} data-parle={ligne.qui} data-attend={!r.termine} onClick={ailleurs(r.suite)}>
        <div className={styles.fond} aria-hidden="true" />
        <Portrait
          qui={suspect.id}
          humeur={moi ? accueil.humeur : ligne.humeur}
          parle={!moi && !r.fini}
          calme={calme}
          className={styles.lui}
        />
        <Portrait qui="inspecteur" humeur={moi ? ligne.humeur : "a"} parle={moi && !r.fini} calme={calme} className={styles.moi} />
        {ligne.eclat && !calme && (
          <div key={r.cle} className={styles.eclat} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={visage("inspecteur", "d")} alt="" />
          </div>
        )}

        {notee && r.termine && (
          <div className={styles.note}>
            <Fiche carte={notee} t={t} origine={suspect.nom} humeur={notee.genre === "confrontation" ? "d" : accueil.humeur} petite />
          </div>
        )}

        <div className={styles.texte}>
          <Boite
            nom={moi ? t.inspecteur : suspect.nom}
            texte={ligne.texte}
            cle={r.cle}
            cote={ligne.qui}
            qui={suspect.id}
            ms={ms}
            attente={ligne.eclat ? 1100 : 150}
            fini={r.fini}
            onFini={r.finir}
            onSuite={r.suite}
          />
          {r.termine && (
            <div className={styles.menu}>
              {presse && (
                <ul aria-label={t.presser}>
                  {choix(clePresse(suspect.id), presse.question, "presse", () => demander(presse, clePresse(suspect.id)))}
                </ul>
              )}
              {sujets.length > 0 && (
                <>
                  <h2>{t.declarations}</h2>
                  <ul>{sujets.map((c) => choix(c.id, c.titre, c.genre, () => raconter(c)))}</ul>
                </>
              )}
              <h2>{t.questions}</h2>
              <ul>
                {questions.map(
                  (q, i) =>
                    !q.presse && choix(cleQuestion(suspect.id, i), q.question, "question", () => demander(q, cleQuestion(suspect.id, i))),
                )}
              </ul>
            </div>
          )}
        </div>
        <button className={styles.sortir} onClick={onFermer}>
          {t.partir}
        </button>
      </div>
    </Scene>
  );
}
