"use client";
/** Un lieu ou l'on marche, plein ecran. On clique le sol pour y aller, un objet pour aller le voir, quelqu'un pour lui parler. */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { VueLieu } from "../moteur/vue";
import { HAUTEUR, type Decor, type Mots, type Objet, type Rectangle } from "./decors";
import { Loupe } from "./Loupe";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import type { Textes } from "./textes";
import { useMarche } from "./useMarche";
import styles from "./promenade.module.css";

interface Props {
  lieu: VueLieu;
  decor: Decor;
  mots: Mots;
  /** Le nom de chaque suspect. */
  noms: ReadonlyMap<string, string>;
  /** Les suspects qui ont quelque chose a dire, ici ou ailleurs. */
  neufs: readonly string[];
  t: Textes;
  /** Ce que dit le serveur : montre ici si rien n'a pu se faire. */
  message: string;
  /** Rend faux si rien n'a ete ramasse. */
  onRamasser: (rang: number) => Promise<boolean>;
  /** Rend faux s'il n'a pas pu repondre. */
  onParler: (qui: string) => Promise<boolean>;
  onRelire: (carte: string) => void;
  onFermer: () => void;
}

const enPourcent = (n: number, total: number) => `${(n / total) * 100}%`;

/** Les boutons sont poses sur le decor, en % : ils le suivent quand il grandit. */
const place = ([x, y, l, h]: Rectangle, largeur: number): CSSProperties => ({
  left: enPourcent(x, largeur),
  top: enPourcent(y, HAUTEUR),
  width: enPourcent(l, largeur),
  height: enPourcent(h, HAUTEUR),
});

export function Promenade({ lieu, decor, mots, noms, neufs, t, message, onRamasser, onParler, onRelire, onFermer }: Props) {
  const { calme } = useReglages();
  /** L'objet sous la souris. Le decor qui defile en fait passer dessous : elle ne deplace jamais la vue. */
  const [survole, setSurvole] = useState<Objet | null>(null);
  /** L'objet ou l'on est au clavier : le decor se deplace pour le montrer. */
  const [choisi, setChoisi] = useState<Objet | null>(null);
  const vise = choisi ?? survole;
  /** Ce que dit l'inspecteur : une remarque toute faite, ou ce que le serveur vient de repondre. */
  const [dit, setDit] = useState<{ phrase: string } | "echec" | null>(null);
  const [loupe, setLoupe] = useState(false);
  /** Vrai tant que L est enfoncee : la loupe se ferme quand on la lache, ou quand une autre fenetre prend le clavier. */
  const toucheL = useRef(false);
  /** Il attend deja une reponse du serveur : un deuxieme clic ne demande rien de plus. */
  const attend = useRef(false);
  const p = t.promenade;
  const tenue = (o: Objet) => (o.rang === undefined ? null : lieu.objets[o.rang]);
  const restes = decor.objets.flatMap((o) => (o.rang === undefined || lieu.objets[o.rang] ? [] : [o.rang]));
  const aDire = decor.objets.flatMap((o) => (o.qui && neufs.includes(o.qui) ? [o.qui] : []));
  const fini = restes.length === 0 && aDire.length === 0;

  const { plan, toile, aller, appuyer, lacher } = useMarche({
    decor,
    calme,
    loupe,
    restes,
    neufs: aDire,
    async onArrive(o) {
      if (attend.current) return;
      if (!o.qui && o.rang === undefined) return setDit({ phrase: mots.remarques[o.cle] });
      const carte = tenue(o);
      if (carte) return onRelire(carte);
      attend.current = true;
      const fait = await (o.qui ? onParler(o.qui) : onRamasser(o.rang!));
      attend.current = false;
      if (!fait) setDit("echec");
      // Le dernier : il le dit, une fois la photo rangee.
      else if (!o.qui && restes.length === 1 && aDire.length === 0) setDit({ phrase: mots.vide });
    },
  });

  // Sans ca, la fenetre vise le premier objet, comme si on l'avait choisi.
  useEffect(() => plan.current?.focus(), [plan]);

  function lacherL() {
    if (toucheL.current) setLoupe(false);
    toucheL.current = false;
  }

  /** La phrase du bas : ce qu'on ferait en cliquant la. */
  const geste = (o: Objet) => (o.qui ? p.parler(noms.get(o.qui) ?? o.qui) : p.regarder(mots.objets[o.cle]));
  const etat = (o: Objet) => (tenue(o) ? ` (${t.fait})` : o.qui && aDire.includes(o.qui) ? ` (${t.nouveau})` : "");
  const trouves = lieu.objets.filter(Boolean).length;
  return (
    <Scene titre={lieu.nom} onFermer={onFermer} className={styles.scene}>
      <div
        className={styles.cadre}
        style={{ "--largeur": decor.largeur } as CSSProperties}
        onKeyDown={(e) => {
          if (appuyer(e)) {
            setDit(null);
            // Il marche : c'est lui qu'on regarde.
            setChoisi(null);
          }
          if (e.key.toLowerCase() === "l" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
            toucheL.current = true;
            setLoupe(true);
          }
        }}
        onKeyUp={(e) => {
          lacher(e);
          if (e.key.toLowerCase() === "l") lacherL();
        }}
        onBlur={(e) => {
          lacher();
          if (!e.currentTarget.contains(e.relatedTarget)) lacherL();
        }}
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
                ...(choisi && { "--regard": choisi.zone[0] + choisi.zone[2] / 2 }),
              } as CSSProperties
            }
            onClick={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              setDit(null);
              // Un double clic, et il y est.
              aller([((e.clientX - b.x) / b.width) * decor.largeur, ((e.clientY - b.y) / b.height) * HAUTEUR], null, e.detail > 1);
            }}
          >
            {/* Du pixel art de 216 de haut, agrandi sans lissage. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={decor.image} alt="" draggable={false} />
            <canvas ref={toile} width={decor.largeur} height={HAUTEUR} aria-hidden="true" />
            {decor.objets.map((o) => (
              <button
                key={o.cle}
                className={styles.objet}
                style={place(o.zone, decor.largeur)}
                aria-label={geste(o) + etat(o)}
                onPointerEnter={() => setSurvole(o)}
                onPointerLeave={() => setSurvole(null)}
                onFocus={(e) => setChoisi(e.currentTarget.matches(":focus-visible") ? o : null)}
                onBlur={() => setChoisi(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  setDit(null);
                  aller(o.pied, o);
                }}
              />
            ))}
            <p className={styles.bulle} role="status">
              {dit && <span>{dit === "echec" ? message : dit.phrase}</span>}
            </p>
          </div>
        </div>
        <footer className={styles.barre}>
          <div className={styles.ici}>
            <h2>{lieu.nom}</h2>
            <p>{lieu.texte}</p>
          </div>
          <p className={styles.phrase}>{vise ? geste(vise) : fini ? mots.vide : p.aide}</p>
          <span className={styles.compte}>{p.trouves(trouves, lieu.objets.length)}</span>
          <Loupe ouverte={loupe} t={t} onChange={setLoupe} />
          <button data-fini={fini} onClick={onFermer}>
            {t.partir}
          </button>
        </footer>
      </div>
    </Scene>
  );
}
