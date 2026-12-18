"use client";
/** La carte de l'affaire, vue de haut : le club sous la pluie, pour la premiere. On entre dans une piece en la cliquant ; les suspects attendent en bas, en rang. */
import { useState } from "react";
import type { VueLieu, VuePartie } from "../moteur/vue";
import { Averse } from "./Averse";
import styles from "./club.module.css";
import { ouEst } from "./decors";
import { aDuNouveau } from "./replique";
import type { Textes } from "./textes";
import { Vignette } from "./Vignette";
import { boite, CARTES } from "./zones";

interface Props {
  vue: VuePartie;
  /** Ce que le joueur a deja entendu dans les dialogues. */
  dits: readonly string[];
  t: Textes;
  occupe: boolean;
  /** Faux quand le club est cache : la pluie s'arrete. */
  actif: boolean;
  onFouiller: (lieu: string) => void;
  onInterroger: (qui: string) => void;
}

/** Ou il se tient. Le navigateur a les decors de la premiere affaire ; pour les autres, c'est le serveur qui le dit. */
const chez = (p: VuePartie["personnages"][number]) => p.lieu ?? ouEst(p.id);

export function Club({ vue, dits, t, occupe, actif, onFouiller, onInterroger }: Props) {
  const carte = CARTES[vue.numero];
  /** Ce qu'on vise : une piece ou quelqu'un. L'un eclaire l'autre. */
  const [vise, setVise] = useState<string | null>(null);
  const parId = new Map(vue.lieux.map((l) => [l.id, l]));
  const suspects = vue.personnages.filter((p) => !p.victime);
  const victime = vue.personnages.find((p) => p.victime);
  const suspect = suspects.find((s) => s.id === vise);
  const lieu = parId.get((suspect ? chez(suspect) : vise) ?? "");
  const etat = (l: VueLieu) => (l.etat === "ferme" ? t.ferme : l.etat === "fouille" ? t.fait : t.aFouiller);
  const compte = (l: VueLieu) => `${l.objets.filter(Boolean).length} / ${l.objets.length}`;
  const viser = (id: string) => ({ onPointerEnter: () => setVise(id), onFocus: () => setVise(id) });

  return (
    <div className={styles.club} onPointerLeave={() => setVise(null)}>
      <div className={styles.cadre}>
        <div className={styles.plan}>
          {/* Du pixel art de 480 par 270, agrandi sans lissage. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={carte.eteinte} alt="" draggable={false} />
          {carte.ordre
            .map((id) => parId.get(id))
            .map(
              (l) =>
                l && (
                  <button
                    key={l.id}
                    className={styles.zone}
                    style={{ ...boite(carte.zones[l.id]).style, backgroundImage: `url(${carte.allumee})` }}
                    data-etat={l.etat}
                    data-vise={lieu?.id === l.id}
                    aria-label={l.etat === "ouvert" ? t.fouiller(l.nom) : `${t.fouiller(l.nom)} (${etat(l)})`}
                    aria-disabled={l.etat === "ferme"}
                    disabled={occupe}
                    {...viser(l.id)}
                    onClick={() => {
                      setVise(l.id);
                      if (l.etat !== "ferme") onFouiller(l.id);
                    }}
                  />
                ),
            )}
          <Averse carte={carte} actif={actif} />
          {vue.lieux.map((l) => (
            <span
              key={l.id}
              className={styles.etiquette}
              data-etat={l.etat}
              data-vise={lieu?.id === l.id}
              style={{ left: `${carte.reperes[l.id][0]}%`, top: `${carte.reperes[l.id][1]}%` }}
              aria-hidden="true"
            >
              {l.nom}
              <small>{l.etat === "ferme" ? t.ferme : l.etat === "fouille" ? "✓" : compte(l)}</small>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.pied}>
        <div className={styles.fiche} data-testid="fiche">
          {suspect ? (
            <>
              <h2>{suspect.nom}</h2>
              <p>{suspect.ligne}</p>
              {lieu && <small>{t.estDans(lieu.nom)}</small>}
            </>
          ) : lieu ? (
            <>
              <h2>{lieu.nom}</h2>
              <p>{lieu.texte}</p>
              <small>{lieu.etat === "ferme" ? t.ferme : t.promenade.trouves(lieu.objets.filter(Boolean).length, lieu.objets.length)}</small>
            </>
          ) : (
            <>
              <h2>{vue.titre}</h2>
              <p>{t.choisirLieu}</p>
              <small>{vue.date}</small>
            </>
          )}
        </div>
        <ul className={styles.rang} aria-label={t.suspects}>
          {victime && (
            <li className={styles.victime}>
              <span className={styles.photo}>
                <Vignette qui={victime.id} />
              </span>
              <strong>{victime.nom}</strong>
              <small>{t.victime}</small>
            </li>
          )}
          {suspects.map((s) => {
            const neuf = aDuNouveau(vue, s.id, dits);
            return (
              <li key={s.id} data-vise={vise === s.id || (!suspect && lieu !== undefined && chez(s) === lieu.id)}>
                <button
                  className={styles.photo}
                  aria-label={`${t.interroger(s.nom)}${neuf ? ` (${t.nouveau})` : ""}`}
                  disabled={occupe}
                  {...viser(s.id)}
                  onClick={() => onInterroger(s.id)}
                >
                  <Vignette qui={s.id} humeur={s.interroge ? s.dialogue!.accueil.humeur : "a"} />
                  {neuf && <span className={styles.neuf} aria-hidden="true" />}
                </button>
                <strong>{s.nom}</strong>
                <small>{s.metier}</small>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
