"use client";
/**
 * Le generique, apres la derniere affaire. D'un cote le film : les rues et les gens des trois affaires. De l'autre les noms,
 * qui montent tout seuls. C'est une vraie page : on peut la remonter, l'arreter du doigt, ou la lire a son rythme.
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Langue } from "../moteur/langues";
import type { VuePartie } from "../moteur/vue";
import { appeler, ouvrirTiroir } from "./api";
import { AUTEUR, OUTILS, POLICES, PORTRAIT } from "./auteur";
import { Camera } from "./Camera";
import { Cinema, type Plan } from "./Cinema";
import { DECORS } from "./decors";
import type { Prise } from "./film";
import styles from "./generique.module.css";
import { memoire } from "./memoire";
import { CHEZ_LUI, filmerFin, LARGE, RANG, RETOUR, type Cadre } from "./plans";
import { rejouer, resolu } from "./quarts";
import { useReglages } from "./reglages";
import { jouer } from "./son";
import type { Textes } from "./textes";
import { useViser } from "./useViser";

/** La vitesse des noms, en hauteurs d'ecran par seconde. */
const VITESSE = 0.085;
/** Le joueur a touche a la page : elle attend ce temps-la avant de repartir, en ms. */
const REPRISE = 2500;

/** Il traverse la ruelle, et il revient : c'est tout ce qu'il a a faire ce soir. */
const { image, largeur, fuite, plein, sol, lueurs, pluie } = DECORS.ruelle;
const IL_MARCHE: Prise = {
  ...{ image, largeur, fuite, plein, sol, lueurs, pluie },
  acteurs: (t) => {
    const tour = (t * 15) % 520;
    const va = tour < 260;
    return [{ qui: "inspecteur", ou: [va ? 62 + tour : 582 - tour, 196], sens: va ? 1 : -1, pas: Math.floor(t * 9) % 8 }];
  },
};

/** Les affaires closes, dans l'ordre. Celles d'avant se relisent avec leur propre sauvegarde. */
function useDossiers(vue: VuePartie, langue: Langue): VuePartie[] {
  const [avant, setAvant] = useState<VuePartie[]>([]);
  const { numero } = vue;
  useEffect(() => {
    let parti = false;
    const numeros = Array.from({ length: numero - 1 }, (_, i) => i + 1);
    void Promise.all(
      numeros.map(async (affaire) => {
        const sauvegarde = memoire.sauvegarde(affaire);
        const r = sauvegarde ? await appeler(langue, { affaire, sauvegarde }) : null;
        return r?.ok ? [r.vue] : [];
      }),
    ).then((vues) => parti || setAvant(vues.flat()));
    return () => {
      parti = true;
    };
  }, [numero, langue]);
  return [...avant, vue];
}

/** Ce qui se passe une fois la salle vide, pour qui a ouvert le tiroir et remis en ordre ce qu'il y avait dedans. Les mots viennent du serveur. */
function useApres(langue: Langue): readonly string[] {
  const [phrases, setPhrases] = useState<readonly string[]>([]);
  useEffect(() => {
    const garde = memoire.tiroir();
    if (!garde || !resolu(rejouer(garde.coups))) return;
    let parti = false;
    void ouvrirTiroir(langue, garde.code).then((r) => {
      if (!parti && r && r !== "reseau") setPhrases(r.apres);
    });
    return () => {
      parti = true;
    };
  }, [langue]);
  return phrases;
}

function Ligne({ quoi, children }: { quoi: string; children: ReactNode }) {
  return (
    <div>
      <dt>{quoi}</dt>
      <dd>{children}</dd>
    </div>
  );
}

interface Props {
  vue: VuePartie;
  langue: Langue;
  t: Textes;
  onFin: () => void;
}

export function Generique({ vue, langue, t, onFin }: Props) {
  const m = t.generique;
  const { calme } = useReglages();
  const dossiers = useDossiers(vue, langue);
  const apres = useApres(langue);
  const rouleau = useRef<HTMLDivElement>(null);
  const bouton = useViser<HTMLButtonElement>();
  const [plan, setPlan] = useState("ville");
  const [fini, setFini] = useState(false);
  const [vide, setVide] = useState(false);

  // Les noms montent. Un geste du joueur les arrete un instant, et il les fait defiler comme il veut.
  useEffect(() => {
    const r = rouleau.current!;
    let id = 0;
    let avant = performance.now();
    let repos = avant + 1200;
    let y = r.scrollTop;
    const boucle = (ms: number) => {
      const dt = Math.min(0.1, (ms - avant) / 1000);
      avant = ms;
      if (ms < repos || document.hidden) y = r.scrollTop;
      else {
        y += dt * VITESSE * r.clientHeight;
        r.scrollTop = y;
      }
      id = requestAnimationFrame(boucle);
    };
    const toucher = () => (repos = performance.now() + REPRISE);
    const gestes = ["wheel", "pointerdown", "touchmove", "keydown"] as const;
    for (const g of gestes) r.addEventListener(g, toucher, { passive: true });
    if (!calme) id = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(id);
      for (const g of gestes) r.removeEventListener(g, toucher);
    };
  }, [calme]);

  // Le film suit ce qu'on lit.
  function suivre() {
    const r = rouleau.current!;
    const milieu = r.getBoundingClientRect().top + r.clientHeight * 0.55;
    const passees = [...r.querySelectorAll<HTMLElement>("[data-plan]")].filter((e) => e.getBoundingClientRect().top < milieu);
    setPlan(passees.at(-1)?.dataset.plan ?? "ville");
    setFini(r.scrollTop + r.clientHeight >= r.scrollHeight - 4);
  }

  const film = useMemo((): [Prise, Cadre, Cadre] => {
    if (plan.startsWith("affaire-"))
      return [RANG(Number(plan.slice(8)), null, false), { x: 192, y: 128, zoom: 1.5 }, { x: 192, y: 116, zoom: 1.12 }];
    if (plan === "outils") return [CHEZ_LUI(false), { x: 232, y: 124, zoom: 1.7 }, { x: 216, y: 114, zoom: 1.15 }];
    if (plan === "fin") {
      const { prise, de, vers } = filmerFin("pont", null, true);
      return [prise, de, vers];
    }
    return [IL_MARCHE, LARGE, LARGE];
  }, [plan]);

  const scene = useMemo<Plan[]>(
    () =>
      apres.map((texte, i) => {
        const { prise, de, vers, bruits } = RETOUR[Math.min(i, RETOUR.length - 1)];
        return { texte, bruits, image: <Camera prise={prise} de={de} vers={vers} duree={7} /> };
      }),
    [apres],
  );
  if (vide) return <Cinema plans={scene} t={t} onFin={onFin} />;

  const sortir = () => (fini && scene.length ? setVide(true) : onFin());
  return (
    <div className={styles.generique} data-testid="generique" data-plan={plan}>
      <div className={styles.film} aria-hidden="true">
        <Camera key={plan} prise={film[0]} de={film[1]} vers={film[2]} duree={9} />
      </div>
      <div ref={rouleau} className={styles.rouleau} tabIndex={0} role="region" aria-label={m.titre} onScroll={suivre}>
        <header data-plan="ville">
          <h2>CASE 39</h2>
          <p>{m.unJeuDe}</p>
          <p className={styles.nom}>{AUTEUR}</p>
        </header>
        <dl>
          {m.metiers.map((x) => (
            <Ligne key={x} quoi={x}>
              {AUTEUR}
            </Ligne>
          ))}
        </dl>
        {dossiers.map((d) => (
          <section key={d.numero} data-plan={`affaire-${d.numero}`}>
            <h3>{d.titre}</h3>
            <p className={styles.note}>{d.fin ? `${d.fin.grade}, ${m.note(d.fin.total, d.fin.max)}` : m.pasClose}</p>
            <p>{m.avec}</p>
            <ul>
              {d.personnages.map((p) => (
                <li key={p.id}>
                  {p.nom} {p.victime && <small>{t.victime}</small>}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <dl data-plan="outils">
          {m.autres.map(([qui, par]) => (
            <Ligne key={qui} quoi={qui}>
              {par}
            </Ligne>
          ))}
        </dl>
        <section>
          <h3>{m.outils}</h3>
          <p>{OUTILS.join("\u00a0· ")}</p>
          <h3>{m.polices}</h3>
          <ul>
            {POLICES.map(([police, de]) => (
              <li key={police}>
                {police} <small>{de}</small>
              </li>
            ))}
          </ul>
          <h3>{m.inspirations}</h3>
          <p>{m.inspirationsTexte}</p>
          <h3>{m.portrait}</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PORTRAIT} alt="" width={460} height={460} draggable={false} />
          <p>{m.portraitDe}</p>
        </section>
        <section data-plan="fin">
          {m.mentions.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </section>
        <footer>
          <p>{m.toi[0]}</p>
          <p className={styles.nom}>{m.toi[1]}</p>
          <h2>{m.fin}</h2>
        </footer>
      </div>
      <button
        ref={bouton}
        className={styles.sortir}
        data-fini={fini}
        onClick={() => {
          jouer("clic");
          sortir();
        }}
      >
        {fini ? t.film.suite : t.film.passer}
      </button>
    </div>
  );
}
