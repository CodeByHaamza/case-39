"use client";
/**
 * Un corps a corps, sans prevenir : avant, rien a l'ecran ne parle de se battre. On le voit armer son geste, on part de
 * l'autre cote, et on frappe pendant qu'il est ouvert. Trois coups portes, ou trois recus. Sans mouvements, il attend.
 * Le serveur note comment ca finit, et dit ce qui suit. La scene se rejoue : le dernier combat remplace celui d'avant.
 */
import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import type { Cible } from "../moteur/affaire";
import type { VueFin } from "../moteur/fin";
import { dessinerArene, type Vue } from "./arene";
import { Camera } from "./Camera";
import cinema from "./cinema.module.css";
import { abri, ASSAUTS, COUPS, DEBUT, esquiver, frapper, issue, jusqua, phase, prochain, type Etat } from "./combat";
import styles from "./corps-a-corps.module.css";
import { useImage } from "./images";
import { FACE, LARGE } from "./plans";
import { Fleche, Pret } from "./Poursuite";
import { useReglages } from "./reglages";
import { jouer, preparer } from "./son";
import type { Textes } from "./textes";
import { useToile } from "./toile";

interface Props {
  fin: VueFin & { duel: NonNullable<VueFin["duel"]> };
  numero: number;
  t: Textes;
  message: string;
  /** Envoie l'issue au serveur. Rend faux si la ligne est coupee. */
  onTirer: (c: Cible) => Promise<boolean>;
  onSuite: () => void;
}

/** Combien de temps dure l'entree, un coup qu'on donne ou qu'on prend, et la fin, en secondes. */
const ENTREE = 0.8;
const COUP = 0.42;
const EPILOGUE = 2.4;
/** De combien on s'ecarte, en pixels du jeu. */
const ECART = 56;
/** Les premiers assauts, la bonne fleche s'allume. Apres, c'est a toi de lire son bras. */
const MONTRES = 2;

const coteDe = (e: Etat) => ASSAUTS[e.n % ASSAUTS.length].cote;

/** Les planches n'arrivent qu'ici. Si la ligne a coupe, on les redemande. */
export function CorpsACorps(props: Props) {
  const [essai, setEssai] = useState(0);
  return <Ring key={essai} {...props} onRedemander={() => setEssai((n) => n + 1)} />;
}

function Ring({ fin, numero, t, message, onTirer, onSuite, onRedemander }: Props & { onRedemander: () => void }) {
  const m = t.combat;
  const { calme } = useReglages();
  const planches = ["/img/lieu-table.webp", useImage("combat-lui"), useImage("combat-moi"), useImage("combat-assis")];
  const perdues = planches.includes(null);
  const [etat, setEtat] = useState<Etat>(DEBUT);
  /** Le meme, tout de suite : l'heure avance a chaque image, et React n'a besoin que des changements. */
  const vrai = useRef(etat);
  const [debout, setDebout] = useState(false);
  const [rate, setRate] = useState(false);
  const [posee, setPosee] = useState(false);
  const finie = issue(etat);
  const quoi = phase(etat);
  const cote = coteDe(etat);
  /** Ce qui suit ce combat-la. Quand on rejoue, le serveur a encore l'ancien : on attend qu'il note le nouveau. */
  const apres = finie && fin.duel.cible === finie ? fin.duel.apres : undefined;

  useEffect(() => preparer("tampon", "dechire", "souffle", "pasDur", "tension"), []);
  // La musique non plus ne previent pas.
  const dure = debout && !finie;
  useEffect(() => (dure ? jouer("tension", { force: 0.5, boucle: true, vite: 1.06 }) : undefined), [dure]);

  async function envoyer(comment: Cible) {
    setRate(false);
    setRate(!(await onTirer(comment)));
  }

  function changer(suite: Etat) {
    const avant = vrai.current;
    if (suite === avant) return;
    vrai.current = suite;
    if (suite.donnes > avant.donnes) jouer("tampon", { force: 0.9, vite: 1.35 });
    if (suite.recus > avant.recus) jouer("dechire", { force: 0.8, vite: 1.3, cote: 0.5 * coteDe(avant) });
    const vu = phase(suite);
    const neuf = suite.n !== avant.n || vu !== phase(avant);
    if (neuf && vu === "arme") jouer("pasDur", { force: 0.4, cote: 0.4 * coteDe(suite) });
    if (neuf && vu === "ouvert") jouer("souffle", { force: 0.9, vite: 3.2, cote: 0.6 * coteDe(suite) });
    if (neuf || suite.esquive !== avant.esquive || suite.engage !== avant.engage || suite.donnes !== avant.donnes) setEtat(suite);
    const comment = issue(suite);
    if (comment && !issue(avant)) void envoyer(comment);
  }

  /** Un geste : partir d'un cote (-1 ou 1), ou frapper (0). */
  function agir(geste: -1 | 0 | 1) {
    if (!debout || issue(vrai.current)) return;
    const suite = geste ? esquiver(vrai.current, geste) : frapper(vrai.current);
    if (suite === vrai.current) return;
    if (geste) jouer("pasDur", { force: 0.6, vite: 1.2, cote: 0.5 * geste });
    // Sans mouvements, chaque geste va au bout, et l'image attend le suivant.
    changer(calme ? prochain(suite) : suite);
  }
  function commencer() {
    if (calme) changer(prochain(DEBUT));
    setDebout(true);
  }

  const toucher = useEffectEvent((e: KeyboardEvent) => {
    const geste = ({ ArrowLeft: -1, q: -1, a: -1, ArrowRight: 1, d: 1, ArrowUp: 0, " ": 0, Enter: 0 } as const)[e.key];
    if (geste === undefined || !dure || e.repeat) return;
    // Un bouton qui a le focus repond deja a Entree et a Espace.
    if ((e.key === " " || e.key === "Enter") && (e.target as Element).closest?.("button")) return;
    e.preventDefault();
    agir(geste);
  });
  useEffect(() => {
    const ecouter = (e: KeyboardEvent) => toucher(e);
    window.addEventListener("keydown", ecouter);
    return () => window.removeEventListener("keydown", ecouter);
  }, []);

  const consigne = { garde: m.attends, arme: etat.engage ? m.tropTot : cote > 0 ? m.deDroite : m.deGauche, ouvert: m.frappe }[quoi];
  const montre = quoi === "arme" && !etat.esquive && !etat.engage && etat.n < MONTRES ? abri(ASSAUTS[etat.n]) : 0;
  return (
    <div
      className={styles.combat}
      data-testid="combat"
      data-etat={finie ?? (debout ? quoi : "attend")}
      data-assaut={etat.n}
      data-cote={cote}
    >
      <div className={cinema.ecran}>
        {debout ? (
          <Arene
            etat={etat}
            vrai={vrai}
            planches={planches}
            calme={calme}
            onTemps={(dt) => changer(jusqua(vrai.current, vrai.current.t + dt))}
            onPosee={() => setPosee(true)}
            onToucher={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              const x = (e.clientX - b.x) / b.width;
              agir(x < 0.34 ? -1 : x > 0.66 ? 1 : 0);
            }}
          />
        ) : (
          <Camera prise={FACE(numero, fin.accuse)} vers={LARGE} />
        )}
        {debout && (
          <div className={styles.marques}>
            <Marques combien={etat.recus} label={m.recus(etat.recus)} genre="recus" />
            <Marques combien={etat.donnes} label={m.donnes(etat.donnes)} genre="donnes" />
          </div>
        )}
        {etat.recus > 0 && !calme && <span key={etat.recus} className={styles.choc} aria-hidden="true" />}
      </div>
      <footer className={cinema.bas}>
        <p role="status" className={cinema.soustitre} data-vite={dure}>
          {!debout ? (perdues ? message : fin.duel.geste) : !finie ? consigne : posee || calme ? (apres ?? (rate ? message : "")) : ""}
        </p>
        {dure ? (
          <div className={styles.gestes}>
            <Bouton nom={m.gauche} bon={montre === -1} onGeste={() => agir(-1)}>
              <Fleche />
            </Bouton>
            <Bouton nom={m.frapper} bon={quoi === "ouvert"} onGeste={() => agir(0)}>
              {m.frapper}
            </Bouton>
            <Bouton nom={m.droite} bon={montre === 1} onGeste={() => agir(1)}>
              <Fleche />
            </Bouton>
            <span>{m.aide}</span>
          </div>
        ) : (
          <div className={cinema.commandes}>
            {!debout && !perdues && <Pret t={t} onPret={commencer} />}
            {!debout && perdues && <button onClick={onRedemander}>{t.reessayer}</button>}
            {apres && (posee || calme) && (
              <button autoFocus onClick={onSuite}>
                {t.film.suite}
              </button>
            )}
            {rate && !apres && <button onClick={() => finie && void envoyer(finie)}>{t.reessayer}</button>}
          </div>
        )}
      </footer>
    </div>
  );
}

/** Au doigt et a la souris, ca part des qu'on appuie ; au clavier, au clic. */
function Bouton({ nom, bon, onGeste, children }: { nom: string; bon: boolean; onGeste: () => void; children: React.ReactNode }) {
  return (
    <button aria-label={nom} data-bon={bon} onPointerDown={onGeste} onClick={(e) => e.detail === 0 && onGeste()}>
      {children}
    </button>
  );
}

const Marques = ({ combien, label, genre }: { combien: number; label: string; genre: "recus" | "donnes" }) => (
  <p aria-label={label} data-genre={genre}>
    {Array.from({ length: COUPS }, (_, i) => (
      <span key={i} data-marque={i < combien} aria-hidden="true" />
    ))}
  </p>
);

interface PropsArene {
  etat: Etat;
  vrai: React.RefObject<Etat>;
  planches: (string | null | undefined)[];
  calme: boolean;
  /** Le temps qui passe, a chaque image. */
  onTemps: (dt: number) => void;
  onPosee: () => void;
  onToucher: (e: PointerEvent<HTMLCanvasElement>) => void;
}

/** La scene, qui suit l'etat. */
function Arene({ etat, vrai, planches, calme, onTemps, onPosee, onToucher }: PropsArene) {
  /** Ce qui bouge entre deux etats : l'entree, la place de l'inspecteur, les coups qui viennent de partir, et la fin. */
  const film = useRef({
    entre: 0,
    x: 0,
    donne: 0,
    recu: 0,
    dans: 0,
    main: 0,
    donnes: 0,
    recus: 0,
    engage: false,
    cote: 1,
    fin: 0,
    posee: false,
  });
  const toile = useToile(
    planches,
    (g, images, dt, t) => {
      const f = film.current;
      const finie = issue(etat);
      f.entre = calme ? ENTREE : Math.min(ENTREE, f.entre + dt);
      if (!calme && !finie && f.entre >= ENTREE) onTemps(dt);
      const e = vrai.current;
      const quoi = phase(e);
      // Les coups qui viennent de partir : on les montre un instant, l'assaut d'apres a deja commence.
      if (e.donnes > f.donnes) [f.donnes, f.donne, f.main] = [e.donnes, COUP, 1 - f.main];
      if (e.recus > f.recus) [f.recus, f.recu] = [e.recus, COUP];
      if (e.engage && !f.engage) [f.dans, f.main] = [COUP * 0.6, 1 - f.main];
      f.engage = e.engage;
      for (const k of ["donne", "recu", "dans"] as const) f[k] = calme ? 0 : Math.max(0, f[k] - dt);
      if (!f.recu) f.cote = coteDe(e);
      if (finie && !f.donne && !f.recu) f.fin = calme ? EPILOGUE : f.fin + dt;

      const but = finie === "blesse" ? -46 : f.donne || f.dans ? 0 : quoi !== "garde" ? e.esquive * ECART : 0;
      const ecart = but - f.x;
      f.x = calme ? but : f.x + Math.sign(ecart) * Math.min(Math.abs(ecart), 460 * dt);

      const danse = calme ? 0 : Math.sin(t * 2.3);
      const vue: Vue = {
        t: calme ? 0 : t,
        lui: { pose: "garde", x: danse * 9, y: Math.abs(danse) * 2 },
        moi: { pose: "garde", x: f.x, y: calme ? 0 : Math.abs(Math.sin(t * 2.9)) * 2 },
        choc: f.recu / COUP,
      };
      if (quoi === "arme") vue.lui = { pose: f.cote > 0 ? "armeD" : "armeG", x: 0, y: calme ? 0 : Math.sin(t * 22) };
      if (quoi === "ouvert" || f.recu) vue.lui = { pose: f.cote > 0 ? "passeD" : "passeG", x: 0, y: calme ? 0 : Math.sin(t * 9) * 2 };
      if (f.donne) vue.lui = { pose: "touche", x: -4 + 8 * f.main, y: -5 * Math.sin((Math.PI * f.donne) / COUP) };
      if (f.donne || f.dans) vue.moi.pose = f.main ? "droite" : "gauche";
      if (f.entre < ENTREE) {
        // Il se plante entre la porte et nous, et nos poings montent.
        const reste = (1 - f.entre / ENTREE) ** 2;
        vue.lui.x += 190 * reste;
        vue.moi.y = 110 * reste;
        vue.noir = reste;
      }
      if (f.fin) {
        if (finie === "blesse") {
          vue.lui = { pose: "regarde", x: 14, y: 0 };
          vue.moi = { pose: "recule", x: f.x, y: 4 };
        } else {
          // Un noir, et il est deja assis.
          vue.assis = f.fin > 0.45;
          vue.noir = Math.max(0, 1 - Math.abs(f.fin - 0.45) / 0.4);
          if (vue.assis) vue.moi = { pose: "baisse", x: Math.min(78, g.canvas.width / 2 - 50), y: 14 };
        }
      }
      dessinerArene(g, vue, images);
      if (f.fin >= EPILOGUE && !f.posee) {
        f.posee = true;
        onPosee();
      }
    },
    { etroit: 216, large: 1400, grandit: true },
  );
  return <canvas ref={toile} className={styles.arene} data-testid="arene" onPointerDown={onToucher} aria-hidden="true" />;
}
