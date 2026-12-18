"use client";
/** Les suspects reunis devant le rideau. On les regarde un par un, et on designe. */
import { useEffect, useState } from "react";
import { POSTES } from "../moteur/affaire";
import type { Accusation } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import { Frappe } from "./Boite";
import { Camera, surDecor } from "./Camera";
import cinema from "./cinema.module.css";
import styles from "./fin.module.css";
import { ALLUMAGE, LARGE, LIGNES, PIED, RANG } from "./plans";
import { useReglages } from "./reglages";
import { jouer } from "./son";
import type { Textes } from "./textes";

interface Props {
  vue: VuePartie;
  t: Textes;
  occupe: boolean;
  choix: Partial<Accusation>;
  onChoisir: (qui: string) => void;
  /** Rien tant qu'il manque une conclusion. */
  onAccuser?: () => void;
}

export function Rang({ vue, t, occupe, choix, onChoisir, onAccuser }: Props) {
  const { calme, ms } = useReglages();
  const [tue, setTue] = useState<string | null>(null);
  const ligne = LIGNES[vue.numero];
  const suspects = vue.personnages.filter((p) => !p.victime);
  const nomme = suspects.find((s) => s.id === choix.qui);

  // Les lampes s'allument l'une apres l'autre : on l'entend.
  useEffect(() => {
    if (calme) return;
    const stops = [0, 1, 2, 3].map((i) => jouer("clic", { force: 0.9, vite: 0.55, cote: -0.45 + i * 0.3, dans: 0.5 + i * ALLUMAGE }));
    return () => stops.forEach((f) => f());
  }, [calme]);

  return (
    <section className={styles.rang} aria-label={t.quiATue(vue.personnages.find((p) => p.victime)!.nom)}>
      <div className={styles.plateau}>
        <Camera prise={RANG(vue.numero, nomme?.id ?? null)} vers={nomme ? { x: ligne[nomme.id], y: 124, zoom: 1.22 } : LARGE} duree={0.8}>
          {suspects.map((s) => (
            <button
              key={s.id}
              className={`${cinema.pose} ${styles.suspect}`}
              style={surDecor([ligne[s.id] - 21, PIED - 88, 42, 92])}
              aria-pressed={choix.qui === s.id}
              aria-label={t.rang.regarder(s.nom)}
              onClick={() => onChoisir(s.id)}
            >
              <span aria-hidden="true">{s.nom}</span>
            </button>
          ))}
        </Camera>
      </div>
      <div className={styles.parole}>
        {nomme ? (
          <>
            <p className={styles.phrase} aria-live="polite">
              <strong>{nomme.nom}</strong>
              <span className={styles.lu}>{vue.accusation.rang[nomme.id]}</span>
              <span aria-hidden="true">
                <Frappe
                  key={nomme.id}
                  texte={vue.accusation.rang[nomme.id]}
                  ms={ms}
                  attente={200}
                  fini={tue === nomme.id}
                  voix={nomme.id}
                  onFini={() => setTue(nomme.id)}
                />
              </span>
            </p>
            {onAccuser && (
              <div className={styles.sentence}>
                <dl aria-label={t.rang.piecesPosees}>
                  {POSTES.map((e) => (
                    <div key={e}>
                      <dt>{t.etapes[e]}</dt>
                      <dd>{vue.cartes.find((c) => c.id === choix[e])?.titre}</dd>
                    </div>
                  ))}
                </dl>
                <p>{t.uneFois}</p>
                <button className={styles.grand} disabled={occupe} onClick={onAccuser}>
                  {t.accuserNom(nomme.nom)}
                </button>
              </div>
            )}
          </>
        ) : (
          <h2>
            {t.quiATue(vue.personnages.find((p) => p.victime)!.nom)} <small>{t.rang.aide}</small>
          </h2>
        )}
      </div>
    </section>
  );
}
