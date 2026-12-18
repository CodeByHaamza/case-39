"use client";
/** Un lieu ou l'on marche, plein ecran. On clique le sol pour y aller, un objet pour aller le voir. */
import { useEffect, useState, type CSSProperties } from "react";
import type { VueLieu } from "../moteur/vue";
import { HAUTEUR, LARGEUR, type CleRemarque, type Decor, type Objet } from "./decors";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import type { Textes } from "./textes";
import { useMarche } from "./useMarche";
import styles from "./promenade.module.css";

interface Props {
  lieu: VueLieu;
  decor: Decor;
  t: Textes;
  /** Ce que dit le serveur : montre ici si un objet n'a pas pu etre ramasse. */
  message: string;
  /** Rend faux si rien n'a ete ramasse. */
  onRamasser: (rang: number) => Promise<boolean>;
  onRelire: (carte: string) => void;
  onFermer: () => void;
}

const enPourcent = (n: number, total: number) => `${(n / total) * 100}%`;

/** Les boutons sont poses sur le decor, en % : ils le suivent quand il grandit. */
const place = ([x, y, l, h]: Objet["zone"]): CSSProperties => ({
  left: enPourcent(x, LARGEUR),
  top: enPourcent(y, HAUTEUR),
  width: enPourcent(l, LARGEUR),
  height: enPourcent(h, HAUTEUR),
});

export function Promenade({ lieu, decor, t, message, onRamasser, onRelire, onFermer }: Props) {
  const { calme } = useReglages();
  /** L'objet sous la souris, ou celui ou l'on est au clavier : la, le decor se deplace pour le montrer. */
  const [vise, setVise] = useState<{ objet: Objet; clavier: boolean } | null>(null);
  const [dit, setDit] = useState<CleRemarque | "echec" | "vide" | null>(null);
  const p = t.promenade;
  const tenue = (o: Objet) => (o.rang === undefined ? null : lieu.objets[o.rang]);
  const restes = decor.objets.filter((o) => o.rang !== undefined && !tenue(o));

  const { plan, toile, aller, appuyer, lacher } = useMarche({
    decor,
    calme,
    eclats: restes.flatMap((o) => (o.eclat ? [o.eclat] : [])),
    async onArrive(o) {
      if (o.rang === undefined) return setDit(o.cle);
      const carte = tenue(o);
      if (carte) onRelire(carte);
      else if (!(await onRamasser(o.rang))) setDit("echec");
      // Le dernier : il le dit, une fois la photo rangee.
      else if (restes.length === 1) setDit("vide");
    },
  });

  // Sans ca, la fenetre vise le premier objet, comme si on l'avait choisi.
  useEffect(() => plan.current?.focus(), [plan]);

  const trouves = lieu.objets.filter(Boolean).length;
  return (
    <Scene titre={lieu.nom} onFermer={onFermer} className={styles.scene}>
      <div
        className={styles.cadre}
        onKeyDown={(e) => {
          if (appuyer(e)) setDit(null);
        }}
        onKeyUp={lacher}
        onBlur={() => lacher()}
      >
        <div className={styles.vue}>
          <div
            ref={plan}
            className={styles.plan}
            data-testid="decor"
            tabIndex={-1}
            style={
              {
                "--x": decor.entree[0],
                "--y": decor.entree[1],
                ...(vise?.clavier && { "--regard": vise.objet.zone[0] + vise.objet.zone[2] / 2 }),
              } as CSSProperties
            }
            onClick={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              setDit(null);
              // Un double clic, et il y est.
              aller([((e.clientX - b.x) / b.width) * LARGEUR, ((e.clientY - b.y) / b.height) * HAUTEUR], null, e.detail > 1);
            }}
          >
            {/* Du pixel art de 384 par 216, agrandi sans lissage. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={decor.image} alt="" draggable={false} />
            <canvas ref={toile} width={LARGEUR} height={HAUTEUR} aria-hidden="true" />
            {decor.objets.map((o) => (
              <button
                key={o.cle}
                className={styles.objet}
                style={place(o.zone)}
                aria-label={`${p.regarder(p.objets[o.cle])}${tenue(o) ? ` (${t.fait})` : ""}`}
                onPointerEnter={() => setVise({ objet: o, clavier: false })}
                onPointerLeave={() => setVise(null)}
                onFocus={(e) => setVise({ objet: o, clavier: e.currentTarget.matches(":focus-visible") })}
                onBlur={() => setVise(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setDit(null);
                  aller(o.pied, o);
                }}
              />
            ))}
            <p className={styles.bulle} role="status">
              {dit && (dit === "echec" ? message : dit === "vide" ? p.vide : p.remarques[dit])}
            </p>
          </div>
        </div>
        <footer className={styles.barre}>
          <div className={styles.ici}>
            <h2>{lieu.nom}</h2>
            <p>{lieu.texte}</p>
          </div>
          <p className={styles.phrase}>{vise ? p.regarder(p.objets[vise.objet.cle]) : restes.length ? p.aide : p.vide}</p>
          <span className={styles.compte}>{p.trouves(trouves, lieu.objets.length)}</span>
          <button data-fini={restes.length === 0} onClick={onFermer}>
            {t.partir}
          </button>
        </footer>
      </div>
    </Scene>
  );
}
