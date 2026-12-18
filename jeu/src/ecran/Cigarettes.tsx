"use client";
/** Les reglages. Chaque cigarette est un curseur : plus elle est longue, plus c'est fort. */
import { useId, type CSSProperties } from "react";
import { HTML, LANGUES, type Langue } from "../moteur/langues";
import { Frappe } from "./Boite";
import styles from "./bureau.module.css";
import { regler, useReglages } from "./reglages";
import { Scene } from "./Scene";
import { jouer } from "./son";
import { NOMS, type Textes } from "./textes";

function Cigarette({ nom, valeur, onValeur }: { nom: string; valeur: number; onValeur: (v: number) => void }) {
  return (
    <label className={styles.cigarette} style={{ "--v": valeur } as CSSProperties}>
      <span>{nom}</span>
      <span className={styles.tige}>
        <i className={styles.cendre} aria-hidden="true" />
        <i className={styles.braise} aria-hidden="true" />
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={Math.round(valeur * 100)}
          aria-valuetext={`${Math.round(valeur * 100)} %`}
          onChange={(e) => onValeur(Number(e.target.value) / 100)}
        />
      </span>
    </label>
  );
}

interface Props {
  t: Textes;
  langue: Langue;
  occupe: boolean;
  onLangue: (l: Langue) => void;
  /** Reprendre l'affaire a zero. Absent tant que rien n'est commence. */
  onRecommencer?: () => void;
  onFermer: () => void;
}

export function Cigarettes({ t, langue, occupe, onLangue, onRecommencer, onFermer }: Props) {
  const r = useReglages();
  const nom = useId();
  const choix = [
    ["systeme", null],
    ["oui", true],
    ["non", false],
  ] as const;
  return (
    <Scene titre={t.objets.clope[0]} onFermer={onFermer} className={styles.scene}>
      <div className={styles.reglages}>
        <div>
          <h2>{t.objets.clope[0]}</h2>
          <Cigarette nom={t.reglagesTexte} valeur={r.vitesse} onValeur={(vitesse) => regler({ vitesse })} />
          <p className={styles.essai}>
            <Frappe
              key={`${r.ms} ${r.sons}`}
              texte={t.reglagesEssai}
              ms={r.ms}
              attente={250}
              fini={r.ms === 0}
              voix="inspecteur"
              onFini={() => {}}
            />
          </p>
          <Cigarette nom={t.reglagesPluie} valeur={r.pluie} onValeur={(pluie) => regler({ pluie })} />
          <Cigarette nom={t.reglagesMusique} valeur={r.musique} onValeur={(musique) => regler({ musique })} />
          <Cigarette nom={t.reglagesSons} valeur={r.sons} onValeur={(sons) => regler({ sons })} />
          <fieldset>
            <legend>{t.reglagesMouvements}</legend>
            {choix.map(([cle, valeur]) => (
              <label key={cle}>
                <input type="radio" name={nom} checked={r.mouvements === valeur} onChange={() => regler({ mouvements: valeur })} />
                <span>{t.mouvements[cle]}</span>
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>{t.langue}</legend>
            {LANGUES.map((l) => (
              <label key={l}>
                <input type="radio" name={`${nom}-langue`} checked={l === langue} onChange={() => onLangue(l)} />
                <span lang={HTML[l]}>{NOMS[l]}</span>
              </label>
            ))}
          </fieldset>
          <div className={styles.sortie}>
            <button
              className={styles.ecraser}
              onClick={() => {
                jouer("ecrase");
                onFermer();
              }}
            >
              {t.ecraser}
            </button>
            {onRecommencer && (
              <button onClick={onRecommencer} disabled={occupe}>
                {t.recommencer}
              </button>
            )}
          </div>
        </div>
      </div>
    </Scene>
  );
}
