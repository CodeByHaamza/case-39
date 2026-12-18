"use client";
/**
 * Une fuite en voiture, sans prevenir : avant, rien a l'ecran ne parle de conduire. Trois voies, des taxis, et de quoi
 * tourner le volant. Au troisieme choc, la voiture ne repart pas. Sans mouvements, la rue s'arrete avant chaque taxi.
 * Le serveur note comment ca finit, et dit ce qui suit. La scene se rejoue : la derniere course remplace celle d'avant.
 */
import { useEffect, useEffectEvent, useMemo, useRef, useState, type PointerEvent } from "react";
import type { Cible } from "../moteur/affaire";
import type { VueFin } from "../moteur/fin";
import { Camera } from "./Camera";
import { Cinema, type Plan } from "./Cinema";
import cinema from "./cinema.module.css";
import { AVANCE, CHOCS, COURSE, DEPART, enMetres, FIN, fuite, issue, jusqua, suivre, taxis, tourner, type Etat } from "./course";
import { HAUTEUR } from "./decors";
import { COURIR, FACE, LARGE, type Note } from "./plans";
import styles from "./poursuite.module.css";
import { useReglages } from "./reglages";
import { dessinerRoute, MOI, type Voiture } from "./route";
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

/** La vitesse de la rue, en metres par seconde. */
const VITESSE = 21;
/** Combien de temps avant chaque vague la rue s'arrete, sans mouvements. */
const ARRET = 0.62;
/** Ce que dure la fin, une fois que c'est joue. */
const EPILOGUE = 2.6;
/** Ce que dure chaque image avant la route, en ms : on court, on ne s'attarde pas. */
const ELAN = 3800;

export function Poursuite({ fin, numero, t, message, onTirer, onSuite }: Props) {
  const m = t.poursuite;
  const { calme } = useReglages();
  const [etat, setEtat] = useState<Etat>(DEPART);
  /** Le meme, tout de suite : deux images peuvent passer avant que React ait redessine. */
  const vrai = useRef(etat);
  /** On se fait face, on court jusqu'a une voiture, puis on roule. */
  const [temps, setTemps] = useState<"attend" | "court" | "roule">("attend");
  const roule = temps === "roule";
  const [rate, setRate] = useState(false);
  const finie = issue(etat);
  /** Le dernier plan de la course est passe : on lit la suite. */
  const [posee, setPosee] = useState(false);
  /** Ce qui suit cette course-la. Quand on rejoue, le serveur a encore l'ancienne : on attend qu'il note la nouvelle. */
  const apres = finie && fin.duel.cible === finie ? fin.duel.apres : undefined;
  const { course } = fin.duel;
  const elan = useMemo<Plan[]>(() => {
    const [cours, voiture] = course ?? [];
    return [
      {
        texte: cours ?? "",
        duree: ELAN,
        image: (
          <Camera prise={COURIR(numero, fin.accuse)} de={{ x: 200, y: 134, zoom: 1.45 }} vers={{ x: 300, y: 136, zoom: 1.7 }} duree={2.4} />
        ),
        bruits: Array.from({ length: 11 }, (_, i): Note => [0.35 + i * 0.25, "pasMouille", 0.5 + 0.04 * i, 1.15 + (i % 2) * 0.1]),
      },
      {
        texte: voiture ?? "",
        duree: ELAN,
        image: <Demarrage />,
        bruits: [
          [0, "porte", 0.8, 1.3],
          [0.5, "moteur", 0.7, 0.8],
          [1.1, "derape", 0.35, 1.2],
        ],
      },
    ];
  }, [course, numero, fin.accuse]);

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

  if (temps === "court")
    return (
      <div className={styles.elan} data-testid="poursuite" data-etat="court">
        <Cinema plans={elan} t={t} onFin={() => setTemps("roule")} />
      </div>
    );
  return (
    <div className={styles.poursuite} data-testid="poursuite" data-etat={finie ?? temps} data-vague={etat.n}>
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
          {!roule ? fin.duel.geste : !finie ? m.vite : posee || calme ? (apres ?? (rate ? message : "")) : ""}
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
            {!roule && <Pret t={t} onPret={() => setTemps(course ? "court" : "roule")} />}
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

/** Une toile qui prend la largeur de l'ecran, et qu'on redessine a chaque image. `dt` et `t` en secondes. */
function useToile(dessin: (g: CanvasRenderingContext2D, planche: HTMLImageElement, dt: number, t: number) => void) {
  const toile = useRef<HTMLCanvasElement>(null);
  const image = useEffectEvent(dessin);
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
  return toile;
}

/** Il tourne la cle : l'autre est deja loin, et la rue se met a defiler. */
function Demarrage() {
  const { calme } = useReglages();
  const film = useRef({ s: 0, fait: 0 });
  const toile = useToile((g, planche, dt, t) => {
    const f = film.current;
    f.s = calme ? 2 : Math.min(8, f.s + dt);
    // Une seconde a l'arret, puis le pied au plancher.
    f.fait += VITESSE * Math.min(1, Math.max(0, f.s - 1) / 2) ** 1.5 * (calme ? 0 : dt);
    const z = Math.min(AVANCE, 10.5 + 7 * Math.min(f.s, 1.2) + 4.5 * Math.max(0, f.s - 1.2));
    const voitures: Voiture[] = [
      { modele: "moi", x: 0, z: MOI },
      // Il quitte le trottoir, et se range devant nous.
      { modele: "fuyard", x: 0.95 * Math.min(1, (AVANCE - z) / (AVANCE - 10.5)), z },
    ];
    dessinerRoute(g, g.canvas.width, { fait: f.fait, t: calme ? 1 : t, oeil: 0, voitures }, planche);
  });
  return <canvas ref={toile} className={styles.route} aria-hidden="true" />;
}

/** La route, qui suit l'etat. */
function Route({ etat, calme, onSeconde, onPosee, onCote }: PropsRoute) {
  /** Ce qui bouge entre deux etats : l'heure, la place de la voiture, les metres faits. */
  const film = useRef({ s: 0, x: 0, lui: 0, fait: 0, choc: 0, depuis: 0, chocs: 0, touches: new Set<number>(), posee: false });

  const toile = useToile((g, planche, dt, t) => {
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
    if (finie === "rattrape") {
      const x = f.lui + (1.5 - f.lui) * la;
      voitures.push({ modele: la > 0.45 ? "travers" : "fuyard", x, z: AVANCE - 13.5 * la });
    } else {
      const z = fuite(finie ? f.depuis : 0);
      // Sans mouvements, il est deja dans sa voie.
      f.lui = suivre(f.lui, f.s, z, calme ? 10 : dt);
      voitures.push({ modele: "fuyard", x: f.lui, z });
    }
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

  return <canvas ref={toile} className={styles.route} data-testid="route" onPointerDown={onCote} aria-hidden="true" />;
}
