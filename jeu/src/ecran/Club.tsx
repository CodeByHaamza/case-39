"use client";
/** Le plan du club : on fouille en cliquant une piece, et la lumiere y reste allumee. */
import { useState } from "react";
import type { VueLieu } from "../moteur/vue";
import { boite, ORDRE, REPERES, ZONES } from "./zones";
import styles from "./club.module.css";
import type { Textes } from "./textes";

interface Props {
  lieux: VueLieu[];
  t: Textes;
  occupe: boolean;
  onFouiller: (lieu: string) => void;
}

export function Club({ lieux, t, occupe, onFouiller }: Props) {
  const [vise, setVise] = useState<string | null>(null);
  const parId = new Map(lieux.map((l) => [l.id, l]));
  const montre = vise ? parId.get(vise) : undefined;
  const etat = (l: VueLieu) => (l.etat === "ferme" ? t.ferme : l.etat === "fouille" ? t.fait : t.aFouiller);

  return (
    <div className={styles.club}>
      <div className={styles.cadre}>
        <div className={styles.plan} onPointerLeave={() => setVise(null)}>
          {/* Du pixel art de 480 par 270, agrandi sans lissage. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/club0.webp" alt="" />
          {ORDRE.map((id) => parId.get(id)).map(
            (l) =>
              l && (
                <button
                  key={l.id}
                  className={styles.zone}
                  style={boite(ZONES[l.id]).style}
                  data-etat={l.etat}
                  data-vise={vise === l.id}
                  aria-label={l.etat === "ouvert" ? t.fouiller(l.nom) : `${t.fouiller(l.nom)} (${etat(l)})`}
                  aria-disabled={l.etat === "ferme"}
                  disabled={occupe}
                  onPointerEnter={() => setVise(l.id)}
                  onFocus={() => setVise(l.id)}
                  onClick={() => {
                    setVise(l.id);
                    if (l.etat !== "ferme") onFouiller(l.id);
                  }}
                />
              ),
          )}
          {lieux.map((l) => (
            <span
              key={l.id}
              className={styles.repere}
              data-etat={l.etat}
              data-vise={vise === l.id}
              style={{ left: `${REPERES[l.id][0]}%`, top: `${REPERES[l.id][1]}%` }}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>
      <p className={styles.fiche}>
        {montre ? (
          <>
            <strong>{montre.nom}</strong> <em>{etat(montre)}</em>
            <br />
            {montre.texte}
          </>
        ) : (
          lieux.some((l) => l.etat !== "fouille") && t.choisirLieu
        )}
      </p>
    </div>
  );
}
