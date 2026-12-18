"use client";
/**
 * Une fuite en voiture, sans prevenir : avant, rien a l'ecran ne parle de conduire. Trois voies, des taxis, et de quoi
 * tourner le volant. Au troisieme choc, la voiture ne repart pas. Sans mouvements, la rue s'arrete avant chaque taxi.
 * Le serveur note comment ca finit, et dit ce qui suit. On ne la court qu'une fois.
 */
import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import type { Cible } from "../moteur/affaire";
import type { VueFin } from "../moteur/fin";
import { Camera } from "./Camera";
import cinema from "./cinema.module.css";
import { CHOCS, COURSE, DEPART, FIN, issue, jusqua, meneur, tourner, type Etat } from "./course";
import { HAUTEUR } from "./decors";
import { FACE, LARGE } from "./plans";
import styles from "./poursuite.module.css";
import { useReglages } from "./reglages";
import { dessinerRoute, MOI, VOIE, type Voiture } from "./route";
import { jouer, preparer, useBruit } from "./son";
import type { Textes } from "./textes";
import { useViser } from "./useViser";

interface Props {
  fin: VueFin & { duel: NonNullable<VueFin["duel"]> };
  numero: number;
  t: Textes;
  message: string;
  /** Envoie l'issue au serveur. Rend faux si la ligne est coupee. */
  onTirer: (c: Cible) => Promise<boolean>;
  onSuite: () => void;
}

/** La vitesse de la rue, en metres par seconde, et celle des taxis qui viennent sur nous. */
const VITESSE = 21;
const CROISE = { dos: 27, face: 42 } as const;
/** Combien de temps avant chaque vague la rue s'arrete, sans mouvements. */
const ARRET = 0.62;
/** Ce que dure la fin, une fois que c'est joue. */
const EPILOGUE = 2.6;

const enMetres = (voie: number) => (voie - 1) * VOIE;
/** Ceux d'en face roulent a gauche. Au milieu, ca depend. */
const modele = (n: number, voie: number) => (voie === 0 || (voie === 1 && n % 3 === 1) ? "face" : "dos");

/** Les taxis qu'on voit a la seconde `t`. Ceux qu'on a touches partent de cote. */
function taxis(t: number, touches: ReadonlySet<number>): Voiture[] {
  return COURSE.flatMap(({ quand, prises }, n) =>
    prises.map((voie): Voiture => {
      const quoi = modele(n, voie);
      const passe = t - quand;
      const derape = touches.has(n) && passe > -0.1 ? (voie === 1 ? (n % 2 ? -1 : 1) : voie - 1) * 9 * (passe + 0.1) : 0;
      return { modele: quoi, x: enMetres(voie) + derape, z: MOI + 2.2 - CROISE[quoi] * passe };
    }),
  ).filter(({ z }) => z > 3.2 && z < 100);
}

/** La voie de celui qu'on suit : il a de l'avance, il passe avant nous. */
function devant(t: number): number {
  const n = COURSE.findIndex(({ quand }) => quand > t + 0.75);
  return enMetres(n < 0 ? 1 : meneur(n));
}

export function Poursuite({ fin, numero, t, message, onTirer, onSuite }: Props) {
  const m = t.poursuite;
  const { calme } = useReglages();
  const [etat, setEtat] = useState<Etat>(DEPART);
  /** Le meme, tout de suite : deux images peuvent passer avant que React ait redessine. */
  const vrai = useRef(etat);
  const [roule, setRoule] = useState(false);
  const [rate, setRate] = useState(false);
  const finie = issue(etat);
  /** Le dernier plan de la course est passe : on lit la suite. */
  const [posee, setPosee] = useState(false);

  useEffect(() => preparer("moteur", "tole", "klaxon", "derape", "tension"), []);
  // La musique non plus ne previent pas.
  const court = roule && !finie;
  useEffect(() => {
    if (!court) return;
    const stops = [jouer("tension", { force: 0.55, boucle: true, vite: 1.12 }), jouer("moteur", { force: 0.5, boucle: true })];
    return () => stops.forEach((f) => f());
  }, [court]);
  useBruit(finie === "rattrape" ? "derape" : null, undefined, 0.9, 0.5);

  async function envoyer(comment: Cible) {
    setRate(false);
    setRate(!(await onTirer(comment)));
  }

  function changer(suite: Etat) {
    const avant = vrai.current;
    if (suite === avant) return;
    vrai.current = suite;
    if (suite.chocs > avant.chocs) jouer("tole", { force: 1 });
    else if (suite.n > avant.n && suite.n % 3 === 1)
      jouer("klaxon", { force: 0.5, vite: 1.1 - 0.05 * suite.n, cote: suite.voie ? -0.6 : 0.6 });
    setEtat(suite);
    const comment = issue(suite);
    if (comment) void envoyer(comment);
  }

  function braquer(sens: number) {
    if (!roule || issue(vrai.current)) return;
    if (sens) jouer("derape", { force: 0.22, vite: 1.5 });
    const suite = tourner(vrai.current, sens);
    // Sans mouvements, chaque choix fait passer la vague d'apres.
    changer(calme ? jusqua(suite, COURSE[suite.n].quand) : suite);
  }
  const toucher = useEffectEvent((e: KeyboardEvent) => {
    const sens = { ArrowLeft: -1, q: -1, a: -1, ArrowRight: 1, d: 1, ArrowUp: 0 }[e.key];
    if (sens === undefined || !roule || finie || e.repeat) return;
    e.preventDefault();
    if (sens || calme) braquer(sens);
  });
  useEffect(() => {
    const ecouter = (e: KeyboardEvent) => toucher(e);
    window.addEventListener("keydown", ecouter);
    return () => window.removeEventListener("keydown", ecouter);
  }, []);

  return (
    <div className={styles.poursuite} data-testid="poursuite" data-etat={finie ?? (roule ? "roule" : "attend")} data-vague={etat.n}>
      <div className={cinema.ecran}>
        {roule ? (
          <Route
            etat={etat}
            calme={calme}
            onSeconde={(s) => issue(vrai.current) || changer(jusqua(vrai.current, s))}
            onPosee={() => setPosee(true)}
            onCote={(e) => {
              const b = e.currentTarget.getBoundingClientRect();
              braquer(e.clientX < b.x + b.width / 2 ? -1 : 1);
            }}
          />
        ) : (
          <Camera prise={FACE(numero, fin.accuse)} vers={LARGE} />
        )}
        {roule && (
          <p className={styles.chocs} aria-label={m.chocs(etat.chocs)}>
            {Array.from({ length: CHOCS }, (_, i) => (
              <span key={i} data-casse={i < etat.chocs} aria-hidden="true" />
            ))}
          </p>
        )}
        {etat.chocs > 0 && !calme && <span key={etat.chocs} className={styles.choc} aria-hidden="true" />}
      </div>
      <footer className={cinema.bas}>
        <p key={finie ? 2 : Number(roule)} role="status" className={cinema.soustitre} data-vite={roule && !finie}>
          {!roule ? fin.duel.geste : !finie ? m.vite : posee || calme ? (fin.duel.apres ?? (rate ? message : "")) : ""}
        </p>
        {roule && !finie ? (
          <div className={styles.volant}>
            <button aria-label={m.gauche} onPointerDown={() => braquer(-1)} onClick={(e) => e.detail === 0 && braquer(-1)}>
              <Fleche />
            </button>
            {calme ? <button onClick={() => braquer(0)}>{m.droit}</button> : <span>{m.aide}</span>}
            <button aria-label={m.droite} onPointerDown={() => braquer(1)} onClick={(e) => e.detail === 0 && braquer(1)}>
              <Fleche />
            </button>
          </div>
        ) : (
          <div className={cinema.commandes}>
            {!roule && <Pret t={t} onPret={() => setRoule(true)} />}
            {fin.duel.apres && (posee || calme) && (
              <button autoFocus onClick={onSuite}>
                {t.film.suite}
              </button>
            )}
            {rate && !fin.duel.apres && <button onClick={() => finie && void envoyer(finie)}>{t.reessayer}</button>}
          </div>
        )}
      </footer>
    </div>
  );
}

function Pret({ t, onPret }: { t: Textes; onPret: () => void }) {
  const pret = useViser<HTMLButtonElement>();
  return (
    <button ref={pret} data-attend="true" onClick={onPret}>
      {t.film.suite}
    </button>
  );
}

const Fleche = () => (
  <svg viewBox="0 0 40 40" aria-hidden="true">
    <path d="M27 4L8 20l19 16v-10h7V14h-7z" />
  </svg>
);

interface PropsRoute {
  etat: Etat;
  calme: boolean;
  /** L'heure de la course, a chaque image. */
  onSeconde: (s: number) => void;
  onPosee: () => void;
  onCote: (e: PointerEvent<HTMLCanvasElement>) => void;
}

/** La toile : elle suit l'etat, une image a la fois, et prend la largeur de l'ecran. */
function Route({ etat, calme, onSeconde, onPosee, onCote }: PropsRoute) {
  const toile = useRef<HTMLCanvasElement>(null);
  /** Ce qui bouge entre deux etats : l'heure, la place de la voiture, les metres faits. */
  const film = useRef({ s: 0, x: 0, fait: 0, choc: 0, depuis: 0, chocs: 0, touches: new Set<number>(), posee: false });

  const image = useEffectEvent((g: CanvasRenderingContext2D, planche: HTMLImageElement, dt: number, t: number) => {
    const f = film.current;
    const finie = issue(etat);
    if (etat.chocs > f.chocs) {
      f.touches.add(etat.n - 1);
      f.choc = 1;
      f.chocs = etat.chocs;
    }
    if (calme) f.s = finie ? FIN : COURSE[etat.n].quand - ARRET;
    else f.s += dt;
    // Apres la derniere vague, la voiture ralentit ; au troisieme choc, elle s'arrete.
    if (finie) f.depuis = calme ? EPILOGUE : f.depuis + dt;
    const elan = finie ? Math.max(0, 1 - f.depuis / (finie === "perdu" ? 1.1 : 1.9)) : 1;
    f.fait = calme ? 40 + etat.n * 37 : f.fait + VITESSE * dt * elan;
    f.choc = calme ? 0 : Math.max(0, f.choc - dt * 2.2);
    const cible = finie === "rattrape" ? -1.7 : enMetres(etat.voie);
    const ecart = cible - f.x;
    f.x = calme ? cible : f.x + Math.sign(ecart) * Math.min(Math.abs(ecart), 15 * dt * elan);

    const la = finie ? (calme ? 1 : Math.min(1, f.depuis / 1.4)) : 0;
    const voitures: Voiture[] = [
      { modele: "moi", x: f.x, z: MOI, braque: calme ? 0 : Math.abs(ecart) > 0.3 ? Math.sign(ecart) : 0 },
      ...taxis(finie === "perdu" ? Math.min(f.s, COURSE[etat.n - 1].quand + f.depuis) : f.s, f.touches),
    ];
    if (finie === "rattrape") voitures.push({ modele: la > 0.45 ? "travers" : "fuyard", x: 0.9 + 0.6 * la, z: 27 - 13.5 * la });
    else voitures.push({ modele: "fuyard", x: lisse(f.s), z: finie === "perdu" ? 27 + 40 * la : 27 });
    dessinerRoute(
      g,
      g.canvas.width,
      {
        fait: f.fait,
        t: calme ? 1 : t,
        oeil: f.x * 0.55,
        voitures,
        choc: f.choc,
        ...(finie && { pont: { z: finie === "perdu" ? 74 - 22 * la : 60 - 26 * la, barriere: finie === "perdu" ? la : 0.15 } }),
        fumee: etat.chocs >= CHOCS,
      },
      planche,
    );
    if (finie && !f.posee && (calme || f.depuis > EPILOGUE)) {
      f.posee = true;
      onPosee();
    }
    if (!calme && !finie) onSeconde(f.s);
  });

  useEffect(() => {
    const c = toile.current!;
    const g = c.getContext("2d")!;
    const planche = Object.assign(new Image(), { src: "/img/voitures.png" });
    const tailler = () => {
      // Aussi large que l'ecran le veut, sans jamais etirer les pixels.
      c.width = Math.round(Math.max(190, Math.min(520, (HAUTEUR * c.clientWidth) / Math.max(1, c.clientHeight))));
      c.height = HAUTEUR;
    };
    const guetteur = new ResizeObserver(tailler);
    guetteur.observe(c);
    tailler();
    let avant = performance.now();
    let id = requestAnimationFrame(function boucle(ms) {
      // Un onglet qu'on a quitte ne rattrape pas son retard d'un coup.
      const dt = Math.min(0.05, Math.max(0, ms - avant) / 1000);
      avant = ms;
      if (planche.complete && planche.naturalWidth) image(g, planche, dt, ms / 1000);
      id = requestAnimationFrame(boucle);
    });
    return () => {
      cancelAnimationFrame(id);
      guetteur.disconnect();
    };
  }, []);

  return <canvas ref={toile} className={styles.route} data-testid="route" onPointerDown={onCote} aria-hidden="true" />;
}

/** Il change de voie en douceur. */
function lisse(t: number): number {
  const [de, a] = [devant(t - 0.35), devant(t)];
  if (de === a) return a;
  // Il a commence a tourner il y a moins d'un tiers de seconde : on cherche depuis quand.
  let depuis = 0;
  while (depuis < 0.35 && devant(t - depuis) === a) depuis += 0.02;
  const k = Math.min(1, depuis / 0.35);
  return de + (a - de) * k * k * (3 - 2 * k);
}
