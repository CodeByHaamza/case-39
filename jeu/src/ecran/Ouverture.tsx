"use client";
/** Le film du debut, la premiere fois : la ville, la cigarette, deux coups a la porte, et une enveloppe. */
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { Camera } from "./Camera";
import { Cinema, type Plan } from "./Cinema";
import styles from "./cinema.module.css";
import { CABINET } from "./decors";
import type { Prise } from "./film";
import { Portrait } from "./Portrait";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import { jouer } from "./son";
import type { Textes } from "./textes";

const { image, largeur, fuite, plein, sol, lueurs, poussiere } = CABINET;
const PIECE = { image, largeur, fuite, plein, sol, lueurs, vitre: CABINET.vitre } as const;

/** Il est derriere son bureau : le meuble, devant lui, cache ses jambes. */
const BUREAU: Prise = {
  ...PIECE,
  poussiere,
  devant: CABINET.devant!.image,
  acteurs: () => [{ qui: "inspecteur", ou: [262, 176], sens: -1 }],
};

/** Derriere le carreau depoli : une casquette, deux epaules, et deja plus personne. */
const PORTE: Prise = {
  ...PIECE,
  acteurs: () => [],
  dessus(g, t) {
    const part = Math.max(0, Math.min(1, (t - 2.6) / 1.2));
    if (part === 1) return;
    const x = Math.round(71 - part * 16);
    g.save();
    g.beginPath();
    g.rect(57, 91, 28, 33);
    g.clip();
    g.globalAlpha = 0.72 * (1 - part);
    g.fillStyle = "#0c0b10";
    for (const [dx, y, l, h] of [
      [-6, 97, 12, 3],
      [-8, 100, 16, 2],
      [-5, 102, 10, 8],
      [-3, 110, 6, 2],
      [-9, 112, 18, 3],
      [-11, 115, 22, 12],
    ])
      g.fillRect(x + dx, y, l, h);
    g.restore();
  },
};

function Fume() {
  const { calme } = useReglages();
  return (
    <div className={styles.portrait}>
      <span className={styles.lames} aria-hidden="true" />
      <Portrait qui="inspecteur" humeur="a" parle={false} calme={calme} className={styles.visage} />
      <svg className={styles.volutes} viewBox="0 0 200 400" aria-hidden="true">
        {["M100 400C60 330 150 300 104 230S150 130 96 70S120 20 108 0", "M100 400C130 320 70 290 112 220S70 120 118 60S92 20 104 0"].map(
          (d, i) => (
            <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * -2.6}s` }} />
          ),
        )}
      </svg>
    </div>
  );
}

/** Sur la table : le cendrier, et l'enveloppe qu'une main pousse jusqu'a nous. */
function Enveloppe({ t }: { t: Textes }) {
  return (
    <div className={styles.table}>
      <svg className={styles.cendrier} viewBox="0 0 200 160" aria-hidden="true">
        <ellipse cx="100" cy="92" rx="92" ry="54" fill="#0c0b10" />
        <ellipse cx="100" cy="84" rx="88" ry="50" fill="#66616a" />
        <ellipse cx="100" cy="86" rx="66" ry="35" fill="#1f1d27" />
        <path d="M70 96l20-9 6 8-22 9zM106 104l24 3-1 9-25-3z" fill="#d3cbb9" />
        <g transform="rotate(-24 120 74)">
          <path d="M92 68h86v12H92z" fill="#f6efdc" />
          <path d="M92 68h12v12H92z" fill="#e0142a" />
          <path d="M104 68h7v12h-7z" fill="#9d978f" />
        </g>
      </svg>
      <div className={styles.glisse}>
        {/* Un clic dessus remonte au film, comme partout a l'ecran. Le vrai bouton est en bas. */}
        <div className={styles.enveloppe} aria-hidden="true">
          <span className={styles.feuille} />
          <span className={styles.dos} />
          <span className={styles.rabat} />
          <span className={styles.cachet}>{t.enveloppe.cachet}</span>
        </div>
        <svg className={styles.gant} viewBox="0 0 300 200" aria-hidden="true">
          <path
            d="M300 40L170 52C130 40 84 44 60 62C40 70 30 84 46 92C30 98 26 112 44 116C34 124 34 138 54 138C50 150 62 158 84 154L190 148L300 176Z"
            fill="#0c0b10"
          />
          <path d="M212 50L300 34V184L206 148C198 112 200 78 212 50Z" fill="#3b3844" />
          <path
            d="M60 64C84 58 110 60 132 70M46 92C74 86 100 88 126 94M46 116C74 112 96 112 120 116M56 138C80 134 96 134 112 136"
            stroke="#66616a"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

interface Props {
  t: Textes;
  onFin: () => void;
}

export function Ouverture({ t, onFin }: Props) {
  const [ouverte, setOuverte] = useState(false);
  const { calme } = useReglages();
  const finir = useEffectEvent(onFin);

  // Elle se dechire, puis la lettre prend toute la place.
  useEffect(() => {
    if (!ouverte) return;
    jouer("dechire");
    const id = setTimeout(() => finir(), calme ? 0 : 900);
    return () => clearTimeout(id);
  }, [ouverte, calme]);

  const plans = useMemo<Plan[]>(() => {
    const [ville, bureau, clope, porte, table] = t.ouverture;
    return [
      { texte: ville, image: <div className={styles.ville} />, eclair: 1.6, bruits: [[1.9, "tonnerre", 0.9]] },
      {
        texte: bureau,
        image: <Camera prise={BUREAU} de={{ x: 130, y: 108, zoom: 1.12 }} vers={{ x: 256, y: 122, zoom: 1.9 }} duree={8} />,
        bruits: [[0.4, "theme", 0.55]],
      },
      {
        texte: clope,
        image: <Fume />,
        bruits: [
          [0.2, "briquet", 0.8],
          [1.7, "souffle", 0.8],
          [5.1, "toc", 1],
        ],
      },
      {
        texte: porte,
        image: <Camera prise={PORTE} de={{ x: 84, y: 112, zoom: 2.6 }} vers={{ x: 72, y: 110, zoom: 4.2 }} duree={5} />,
        bruits: [
          [0.5, "toc", 1],
          [2.5, "pasBois", 0.7],
          [2.95, "pasBois", 0.5],
          [3.4, "pasBois", 0.32],
          [3.85, "pasBois", 0.18],
        ],
      },
      { texte: table, image: <Enveloppe t={t} />, bruits: [[0.3, "papier", 1, 0.7]], attend: t.enveloppe.ouvrir },
    ];
  }, [t]);

  return (
    <Scene titre={t.enveloppe.film} onFermer={onFin}>
      <div className={styles.tout} data-ouverte={ouverte}>
        <Cinema plans={plans} t={t} onFin={() => setOuverte(true)} onPasser={onFin} />
      </div>
    </Scene>
  );
}
