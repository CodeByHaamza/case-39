"use client";
/**
 * Un decor ou l'on marche, et la ligne du bas. On clique le sol pour y aller, un objet pour aller le voir,
 * et le panneau de gauche pour sortir. Ce qu'il y a a faire une fois arrive, c'est a qui le monte de le dire.
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { HAUTEUR, type Decor, type Objet, type Rectangle } from "./decors";
import { Loupe } from "./Loupe";
import { useReglages } from "./reglages";
import { jouer } from "./son";
import { Sortie } from "./Sortie";
import type { Textes } from "./textes";
import { useMarche } from "./useMarche";
import styles from "./plateau.module.css";

/** Ce que dit l'inspecteur : une phrase, ou ce que le serveur vient de repondre. */
export type Dit = { phrase: string } | "echec" | null;

interface Props {
  decor: Decor;
  nom: string;
  texte: string;
  t: Textes;
  /** Les rangs des indices a ramasser, et les suspects d'ici qui ont a dire. */
  restes?: readonly number[];
  aDire?: readonly string[];
  /** Le nom du bouton de chaque objet, et ce qu'on en sait deja. */
  geste: (o: Objet) => string;
  etat?: (o: Objet) => string;
  /** La phrase du bas quand on ne vise rien. */
  aide: string;
  fini?: boolean;
  message?: string;
  /** L'objet ou il se tient deja en arrivant. */
  depuis?: string;
  /** Sans rien a trouver, pas de loupe. */
  loupable?: boolean;
  /** A droite de la phrase : ou l'on en est. */
  compte?: ReactNode;
  /** Un petit papier pose sur un objet. */
  papiers?: Readonly<Record<string, string>>;
  /** Il est arrive devant. Si c'est une porte qui s'ouvre, `passer` en joue le bruit et attend le noir. */
  onArrive: (o: Objet, passer: () => Promise<void>) => Dit | Promise<Dit>;
  onSortir: () => void;
}

const enPourcent = (n: number, total: number) => `${(n / total) * 100}%`;

/** Les boutons sont poses sur le decor, en % : ils le suivent quand il grandit. */
const place = ([x, y, l, h]: Rectangle, largeur: number): CSSProperties => ({
  left: enPourcent(x, largeur),
  top: enPourcent(y, HAUTEUR),
  width: enPourcent(l, largeur),
  height: enPourcent(h, HAUTEUR),
});

/** S'il est loin de la sortie, l'image coupe en chemin. Puis elle passe au noir. */
const COUPE = 1100;
const NOIR = 320;

export function Plateau(props: Props) {
  const { decor, nom, texte, t, restes = [], aDire = [], geste, etat, aide, fini = false, message, depuis, loupable, compte } = props;
  const { papiers = {}, onArrive, onSortir } = props;
  const { calme } = useReglages();
  /** L'objet sous la souris. Le decor qui defile en fait passer dessous : elle ne deplace jamais la vue. */
  const [survole, setSurvole] = useState<Objet | null>(null);
  /** L'objet ou l'on est au clavier : le decor se deplace pour le montrer. */
  const [choisi, setChoisi] = useState<Objet | null>(null);
  const [viseSortie, setViseSortie] = useState(false);
  const vise = choisi ?? survole;
  const [dit, setDit] = useState<Dit>(null);
  const [loupe, setLoupe] = useState(false);
  const [noir, setNoir] = useState(false);
  /** Vrai tant que L est enfoncee : la loupe se ferme quand on la lache, ou quand une autre fenetre prend le clavier. */
  const toucheL = useRef(false);
  /** On attend deja une reponse du serveur : un deuxieme clic ne demande rien de plus. */
  const attend = useRef(false);
  const coupe = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [sortie] = useState<Objet>(() => ({ cle: "sortie", zone: [0, 0, 0, 0], pied: decor.sortie, sens: -1 }));

  useEffect(() => () => clearTimeout(coupe.current), []);

  function passer() {
    clearTimeout(coupe.current);
    jouer("porte", { force: 0.7 });
    if (calme) return onSortir();
    setNoir(true);
    coupe.current = setTimeout(onSortir, NOIR);
  }

  /** D'une piece a l'autre : le meme noir, sans quitter les lieux. */
  async function ouvrir() {
    jouer("porte", { force: 0.7 });
    if (calme) return;
    setNoir(true);
    await new Promise((suite) => setTimeout(suite, NOIR));
  }

  const devant = decor.objets.find((o) => o.cle === depuis);
  const { plan, toile, aller, appuyer, lacher } = useMarche({
    decor,
    calme,
    loupe,
    restes,
    neufs: aDire,
    // Il vient de passer une porte : il la laisse derriere lui.
    depuis: devant?.mene ? { ...devant, dos: undefined } : devant,
    async onArrive(o) {
      if (o === sortie || o.mene === true) return passer();
      if (attend.current) return;
      attend.current = true;
      const reponse = await onArrive(o, ouvrir);
      attend.current = false;
      setNoir(false);
      if (reponse) setDit(reponse);
    },
  });

  // Les fleches marchent tout de suite. Dans une fenetre, c'est useModale qui le vise (data-premier).
  useEffect(() => plan.current?.focus({ preventScroll: true }), [plan]);

  /** Il change d'avis : il se tait, et il ne sort plus. */
  function repartir() {
    clearTimeout(coupe.current);
    setDit(null);
  }

  function sortir() {
    repartir();
    aller(sortie.pied, sortie);
    if (!calme) coupe.current = setTimeout(passer, COUPE);
  }

  function lacherL() {
    if (toucheL.current) setLoupe(false);
    toucheL.current = false;
  }

  return (
    <div
      className={styles.cadre}
      data-noir={noir}
      inert={noir}
      style={{ "--largeur": decor.largeur } as CSSProperties}
      onKeyDown={(e) => {
        if (appuyer(e)) {
          repartir();
          // Il marche : c'est lui qu'on regarde.
          setChoisi(null);
        }
        if (loupable && e.key.toLowerCase() === "l" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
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
        <div className={styles.sortie}>
          <Sortie onClick={sortir} onVise={setViseSortie}>
            {t.sortie}
          </Sortie>
        </div>
        <div
          ref={plan}
          className={styles.plan}
          data-testid="decor"
          data-premier=""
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
            repartir();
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
              aria-label={geste(o) + (etat?.(o) ?? "")}
              onPointerEnter={() => setSurvole(o)}
              onPointerLeave={() => setSurvole(null)}
              onFocus={(e) => setChoisi(e.currentTarget.matches(":focus-visible") ? o : null)}
              onBlur={() => setChoisi(null)}
              onClick={(e) => {
                e.stopPropagation();
                repartir();
                aller(o.pied, o);
              }}
            />
          ))}
          {decor.objets.map(
            (o) =>
              papiers[o.cle] && (
                <span
                  key={o.cle}
                  className={styles.papier}
                  style={{ left: enPourcent(o.zone[0] + o.zone[2], decor.largeur), top: enPourcent(o.zone[1], HAUTEUR) }}
                  aria-hidden="true"
                >
                  {papiers[o.cle]}
                </span>
              ),
          )}
          <p className={styles.bulle} role="status">
            {dit && <span>{dit === "echec" ? message : dit.phrase}</span>}
          </p>
        </div>
      </div>
      <footer className={styles.barre}>
        <div className={styles.ici}>
          <h2>{nom}</h2>
          <p>{texte}</p>
        </div>
        <p className={styles.phrase} data-fini={fini}>
          {viseSortie ? t.versLaCarte : vise ? geste(vise) : aide}
        </p>
        {compte && <span className={styles.compte}>{compte}</span>}
        {loupable && <Loupe ouverte={loupe} t={t} onChange={setLoupe} />}
      </footer>
    </div>
  );
}
