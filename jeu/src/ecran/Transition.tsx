"use client";
/**
 * Entre deux affaires : l'inspecteur, quelques semaines plus tard, et ce qui vient le chercher. Pour la deuxieme, le telephone ; pour la troisieme, trois coups a la porte.
 * Les mots viennent du serveur, et la premiere phrase se souvient de la fin d'avant.
 */
import { useMemo } from "react";
import { Camera } from "./Camera";
import { Cinema, type Plan } from "./Cinema";
import cinema from "./cinema.module.css";
import { Frappe } from "./Frappe";
import { CHEZ_LUI, ELLE_ENTRE, IL_SORT } from "./plans";
import { Portrait } from "./Portrait";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import type { Textes } from "./textes";
import styles from "./transition.module.css";

/** Un telephone de bureau, en bakelite. Il sonne : le combine saute sur son berceau. */
function Telephone({ dossier }: { dossier: string }) {
  return (
    <div className={`${cinema.table} ${styles.table}`}>
      <div className={styles.dossier} aria-hidden="true">
        <span>{dossier}</span>
      </div>
      <svg className={styles.telephone} viewBox="0 0 420 330" aria-hidden="true">
        <ellipse cx="214" cy="292" rx="176" ry="30" fill="#050406" opacity="0.7" />
        {/* Le socle, qui s'evase. */}
        <path d="M78 286C84 226 128 208 148 148H272C292 208 336 226 342 286Z" fill="#0c0b10" />
        <path d="M78 286C84 226 128 208 148 148H168C150 214 112 226 104 286Z" fill="#3b3844" />
        <path d="M66 284H354V302H66Z" fill="#1f1d27" />
        <path d="M66 284H354V289H66Z" fill="#9d978f" />
        {/* Le cadran. */}
        <circle cx="210" cy="232" r="46" fill="#9d978f" />
        <circle cx="210" cy="232" r="41" fill="#f6efdc" />
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i * 30 - 225) * (Math.PI / 180);
          return <circle key={i} cx={210 + 29 * Math.cos(a)} cy={232 + 29 * Math.sin(a)} r="6.5" fill="#1f1d27" />;
        })}
        <circle cx="210" cy="232" r="14" fill="#e0142a" />
        {/* Le berceau. */}
        <path d="M136 150V116H154V138H266V116H284V150Z" fill="#3b3844" />
        <g className={styles.combine}>
          <path
            d="M52 92C44 58 76 40 108 52C150 66 270 66 312 52C344 40 376 58 368 92C364 124 316 128 304 104C298 92 290 90 276 90H144C130 90 122 92 116 104C104 128 56 124 52 92Z"
            fill="#0c0b10"
          />
          <path d="M62 74C70 54 92 54 110 62C152 76 268 76 310 62" fill="none" stroke="#9d978f" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M54 100C62 118 100 120 112 102M308 102C320 120 358 118 366 100"
            fill="none"
            stroke="#3b3844"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
        <g className={styles.sonne}>
          <path d="M40 44L14 22M28 78L-6 74M380 44L406 22M392 78L426 74M210 24V-8" stroke="#f6efdc" strokeWidth="7" strokeLinecap="round" />
        </g>
        <path d="M342 292C392 296 372 324 424 318" fill="none" stroke="#1f1d27" strokeWidth="9" />
      </svg>
    </div>
  );
}

/** Celle qui appelle : la lumiere du comptoir, la neige derriere elle, et le combine contre l'oreille. */
function AuBout({ qui }: { qui: string }) {
  const { calme } = useReglages();
  return (
    <div className={`${cinema.portrait} ${styles.bout}`}>
      <span className={styles.vitres} aria-hidden="true">
        {Array.from({ length: 26 }, (_, i) => (
          <i
            key={i}
            style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-((i * 0.61) % 5)}s`, animationDuration: `${4 + (i % 4)}s` }}
          />
        ))}
      </span>
      <Portrait qui={qui} humeur="b" parle calme={calme} className={cinema.visage} />
      <svg className={styles.ecouteur} viewBox="0 0 120 300" aria-hidden="true">
        <path
          d="M64 18C96 18 108 52 98 82L88 122C84 138 84 150 88 166L98 206C108 238 92 270 62 268C40 266 34 240 46 226L60 208C64 200 62 190 60 180V110C62 98 64 90 58 82L44 62C34 46 42 20 64 18Z"
          fill="#0c0b10"
        />
        <path
          d="M70 30C86 34 92 56 86 78L76 120C72 138 72 152 76 168L86 208"
          fill="none"
          stroke="#66616a"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

/** Elle, de pres, avec l'ombre du store. Elle releve la tete a la fin. */
function EnFace({ qui }: { qui: string }) {
  const { calme } = useReglages();
  return (
    <div className={cinema.portrait}>
      <span className={cinema.lames} aria-hidden="true" />
      <Portrait qui={qui} humeur="a" parle calme={calme} className={cinema.visage} />
    </div>
  );
}

/** Les phrases qui se souviennent de la fin d'avant : il est chez lui, et il neige. */
const chezLui = (texte: string): Plan => ({
  texte,
  image: <Camera prise={CHEZ_LUI(true)} de={{ x: 250, y: 100, zoom: 2.1 }} vers={{ x: 244, y: 118, zoom: 1.35 }} duree={8} />,
  bruits: [[0.4, "theme", 0.55]],
});

const FILMS: Readonly<Record<number, (lignes: string[], t: Textes) => Plan[]>> = {
  2(lignes, t) {
    const [sonne, voix, dehors] = lignes.slice(-3);
    return [
      ...lignes.slice(0, -3).map(chezLui),
      {
        texte: sonne,
        image: <Telephone dossier={t.tamponJuste} />,
        bruits: [
          [0.3, "telephone", 0.8],
          [3, "telephone", 0.8],
          [5.7, "telephone", 0.8],
        ],
        attend: t.appel.decrocher,
      },
      { texte: voix, image: <AuBout qui="diner" />, bruits: [[0.05, "clic", 0.9, 0.7]] },
      {
        texte: dehors,
        image: <Camera prise={IL_SORT(true)} de={{ x: 190, y: 120, zoom: 1.5 }} vers={{ x: 96, y: 122, zoom: 2 }} duree={5.6} />,
        bruits: [
          ...Array.from({ length: 8 }, (_, i) => [0.9 + i * 0.56, "pasBois", 0.75, 0.95 + (i % 2) * 0.08] as const),
          [5.3, "porte", 0.9],
        ],
      },
    ];
  },
  3(lignes, t) {
    const [coups, entre, parle] = lignes.slice(-3);
    const frappe = (debut: number) => [0, 0.3, 0.62].map((d) => [debut + d, "toc", 0.9, 0.62] as const);
    return [
      ...lignes.slice(0, -3).map(chezLui),
      {
        texte: coups,
        image: <Frappe titre={t.inspecteur} />,
        bruits: [...frappe(0.85), ...frappe(3.45)],
        attend: t.appel.ouvrir,
      },
      {
        texte: entre,
        image: (
          <Camera prise={ELLE_ENTRE(true, "rose")} de={{ x: 130, y: 122, zoom: 1.9 }} vers={{ x: 176, y: 116, zoom: 1.35 }} duree={7} />
        ),
        bruits: [
          [0.05, "porte", 0.9],
          ...Array.from({ length: 4 }, (_, i) => [0.5 + i * 0.5, "pasBois", 0.45, 1.25 + (i % 2) * 0.08] as const),
        ],
        duree: 11000,
      },
      { texte: parle, image: <EnFace qui="rose" />, duree: 11000 },
    ];
  },
};

interface Props {
  numero: number;
  lignes: string[];
  t: Textes;
  onFin: () => void;
}

export function Transition({ numero, lignes, t, onFin }: Props) {
  const plans = useMemo(() => FILMS[numero](lignes, t), [numero, lignes, t]);
  return (
    <Scene titre={t.appel.titre} onFermer={onFin}>
      <Cinema plans={plans} t={t} onFin={onFin} />
    </Scene>
  );
}
