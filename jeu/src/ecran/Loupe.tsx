"use client";
/** Le bouton de la loupe. Un appui long l'ouvre le temps de l'appui ; un appui court la laisse ouverte. */
import { useRef } from "react";
import styles from "./promenade.module.css";
import type { Textes } from "./textes";

interface Props {
  ouverte: boolean;
  t: Textes;
  onChange: (ouverte: boolean) => void;
}

/** En millisecondes. Au-dela, on la tenait : elle se ferme quand on lache. */
const LONG = 350;

export function Loupe({ ouverte, t, onChange }: Props) {
  const appui = useRef<{ quand: number; avant: boolean } | null>(null);
  return (
    <button
      className={styles.loupe}
      aria-pressed={ouverte}
      aria-label={t.promenade.loupe}
      title={t.promenade.loupeAide}
      onPointerDown={(e) => {
        // Le doigt peut glisser hors du bouton : on veut quand meme savoir quand il se leve.
        e.currentTarget.setPointerCapture(e.pointerId);
        appui.current = { quand: e.timeStamp, avant: ouverte };
        onChange(true);
      }}
      onPointerUp={(e) => {
        const a = appui.current;
        appui.current = null;
        if (a) onChange(e.timeStamp - a.quand < LONG && !a.avant);
      }}
      onPointerCancel={() => {
        appui.current = null;
        onChange(false);
      }}
      onContextMenu={(e) => e.preventDefault()}
      // Au clavier, ou avec un lecteur d'ecran : il n'y a pas d'appui.
      onClick={(e) => e.detail === 0 && onChange(!ouverte)}
    >
      {/* Une loupe en pixels, de la couleur du texte. */}
      <svg viewBox="0 0 14 14" aria-hidden="true" shapeRendering="crispEdges">
        <path
          d="M4 1h4v1h2v2h1v4h-1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-1v-1h-1v1H4v-1H2V8H1V4h1V2h2zM4 3v1H3v4h1v1h4V8h1V4H8V3z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </svg>
      <span>{t.promenade.loupe}</span>
    </button>
  );
}
