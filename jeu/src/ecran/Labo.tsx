"use client";
/**
 * La mallette a empreintes, en deux temps. On passe la poudre sur l'objet, et la trace sort du metal. Puis on choisit une fiche :
 * elle couvre la moitie de la trace, et les lignes se suivent d'un bord a l'autre si c'est le bon pouce.
 * Le navigateur a la trace et les cinq fiches, jamais la reponse : c'est le serveur qui dit si c'est le bon nom.
 */
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Carte, VuePartie } from "../moteur/vue";
import { Decoupe } from "./Boite";
import type { Point } from "./decors";
import { Fenetre } from "./Fenetre";
import { useImage } from "./images";
import styles from "./labo.module.css";
import { Marque } from "./Marque";
import { Photo } from "./Photo";
import { ASSEZ, assez, COTE, coup, COUPS, part, passer, RAYON } from "./poudre";
import { useReglages } from "./reglages";
import { jouer, preparer } from "./son";
import type { Textes } from "./textes";
import { useViser } from "./useViser";

interface Props {
  objet: Carte;
  /** Tous les objets qui attendent la poudre, celui-ci compris. */
  objets: Carte[];
  onObjet: (id: string) => void;
  /** Tous ceux dont on a pris le pouce, la victime comprise. */
  gens: VuePartie["personnages"];
  t: Textes;
  occupe: boolean;
  /** Ce que le serveur a repondu au dernier nom. */
  message: string;
  /** Propose un nom. Rend null si la ligne est coupee. */
  onRelever: (qui: string) => Promise<boolean | null>;
  onFermer: () => void;
}

/** Le metal avant la poudre : la meme photo, si floue qu'on n'y voit qu'une buee. */
function couvrir(g: CanvasRenderingContext2D, photo: HTMLImageElement) {
  const petite = Object.assign(document.createElement("canvas"), { width: 9, height: 9 });
  petite.getContext("2d")!.drawImage(photo, 0, 0, 9, 9);
  g.globalCompositeOperation = "source-over";
  g.imageSmoothingQuality = "high";
  g.drawImage(petite, 0, 0, COTE, COTE);
  g.fillStyle = "#0c0b1066";
  g.fillRect(0, 0, COTE, COTE);
  // Des reflets de brosse, pour que ca reste du metal.
  for (let y = 0; y < COTE; y += 3) {
    g.fillStyle = `rgba(246, 239, 220, ${0.05 * Math.random()})`;
    g.fillRect(0, y, COTE, 2);
  }
}

/** La poudre accroche par grains : beaucoup au milieu du pinceau, peu sur les bords. */
function poudrer(g: CanvasRenderingContext2D, [x, y]: Point) {
  g.globalCompositeOperation = "destination-out";
  const halo = g.createRadialGradient(x, y, 0, x, y, RAYON);
  halo.addColorStop(0, "#000a");
  halo.addColorStop(1, "#0000");
  g.fillStyle = halo;
  g.fillRect(x - RAYON, y - RAYON, 2 * RAYON, 2 * RAYON);
  g.fillStyle = "#000";
  for (let i = 0; i < 26; i++) {
    const [a, r, d] = [Math.random() * 2 * Math.PI, RAYON * Math.random(), 1.5 + 4 * Math.random()];
    g.fillRect(x + r * Math.cos(a), y + r * Math.sin(a), d, d);
  }
}

export function Labo({ objet, objets, onObjet, gens, t, occupe, message, onRelever, onFermer }: Props) {
  const m = t.empreinte;
  const { calme } = useReglages();
  const photo = useImage(`trace-${objet.id}`);
  const toile = useRef<HTMLCanvasElement>(null);
  const pinceau = useRef<HTMLSpanElement>(null);
  const faites = useRef<ReadonlySet<number>>(new Set());
  const dernier = useRef<Point | null>(null);
  const frotte = useRef(0);
  const [coups, setCoups] = useState(0);
  const [nette, setNette] = useState(false);
  const [choisie, setChoisie] = useState<string | null>(null);
  const [ecartees, setEcartees] = useState<string[]>([]);
  /** Ce que la poudre a decouvert, de 0 a 1, par petits pas. */
  const [fait, setFait] = useState(0);
  /** Ou se touchent les deux moities, en pour cent de la largeur. */
  const [couture, setCouture] = useState(50);
  const nom = (id: string) => gens.find((p) => p.id === id)!.nom;

  useEffect(() => preparer("brosse", "accord", "casse"), []);

  function bruit() {
    const ms = performance.now();
    if (ms - frotte.current < 150) return;
    frotte.current = ms;
    jouer("brosse", { force: 0.5, vite: 0.85 + 0.3 * Math.random() });
  }

  /** Le pinceau va la, en ligne droite depuis la ou il etait. */
  function brosser(vers: Point) {
    const g = toile.current?.getContext("2d");
    if (!g || nette) return;
    const de = dernier.current ?? vers;
    const pas = Math.max(1, Math.ceil(Math.hypot(vers[0] - de[0], vers[1] - de[1]) / 34));
    for (let i = 1; i <= pas; i++) {
      const ici: Point = [de[0] + ((vers[0] - de[0]) * i) / pas, de[1] + ((vers[1] - de[1]) * i) / pas];
      poudrer(g, ici);
      faites.current = passer(faites.current, ...ici);
    }
    dernier.current = vers;
    bruit();
    setFait(Math.floor(part(faites.current) * 20) / 20);
    if (assez(faites.current)) setNette(true);
  }

  function suivre(e: PointerEvent<HTMLCanvasElement>) {
    const b = e.currentTarget.getBoundingClientRect();
    const [x, y] = [(e.clientX - b.x) / b.width, (e.clientY - b.y) / b.height];
    pinceau.current!.style.translate = `${x * b.width}px ${y * b.height}px`;
    brosser([x * COTE, y * COTE]);
  }

  /** Un coup tout fait : pour le clavier, ou pour qui n'a pas envie de frotter. */
  function donnerCoup() {
    dernier.current = null;
    for (const p of coup(coups % COUPS)) brosser(p);
    dernier.current = null;
    setCoups(coups + 1);
  }

  /** On tire la fiche : la couture suit la souris ou le doigt. */
  function glisser(e: PointerEvent<HTMLDivElement>) {
    if (!choisie || !e.buttons) return;
    const b = e.currentTarget.getBoundingClientRect();
    setCouture(Math.round(Math.min(90, Math.max(10, ((e.clientX - b.x) / b.width) * 100))));
  }

  async function nommer(qui: string) {
    const juste = await onRelever(qui);
    if (juste === null) return;
    jouer(juste ? "accord" : "casse");
    if (juste) return;
    setEcartees([...ecartees, qui]);
    setChoisie(null);
  }

  return (
    <Fenetre
      titre={m.titre}
      onFermer={onFermer}
      className={styles.mallette}
      pied={
        <>
          {!nette ? (
            <button disabled={!photo} onClick={donnerCoup}>
              {m.coup}
            </button>
          ) : (
            choisie && (
              <button disabled={occupe} onClick={() => nommer(choisie)}>
                {m.meme(nom(choisie))}
              </button>
            )
          )}
          <button onClick={onFermer}>{t.fermer}</button>
        </>
      }
    >
      <h2>
        <Decoupe>{objet.titre}</Decoupe>
      </h2>
      {objets.length > 1 && (
        <div className={styles.objets} role="group" aria-label={m.titre}>
          {objets.map((o) => (
            <button key={o.id} aria-label={o.titre} title={o.titre} aria-pressed={o.id === objet.id} onClick={() => onObjet(o.id)}>
              <Photo carte={o} className={styles.mini} />
              <Marque dit={m.marque} />
            </button>
          ))}
        </div>
      )}
      <ol className={styles.etapes}>
        {m.etapes.map((e, i) => (
          <li key={e} aria-current={i === Number(nette) ? "step" : undefined} data-fait={i < Number(nette)}>
            <b>{i < Number(nette) ? "✓" : i + 1}</b> {e}
          </li>
        ))}
      </ol>
      <p role="status" className={styles.aide}>
        {photo === null ? t.hsServeur : !nette ? m.aidePoudre : choisie ? m.aideLignes : (ecartees.length > 0 && message) || m.aideFiches}
      </p>
      <div className={styles.paillasse} data-nette={nette}>
        <div className={styles.plaque} data-prise={choisie !== null} onPointerDown={glisser} onPointerMove={glisser}>
          <div className={styles.metal}>
            {photo && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- une image locale (blob:) */}
                <img
                  src={photo}
                  alt={nette ? m.trace : ""}
                  draggable={false}
                  onLoad={(e) => toile.current && couvrir(toile.current.getContext("2d")!, e.currentTarget)}
                />
                <canvas
                  ref={toile}
                  width={COTE}
                  height={COTE}
                  data-testid="metal"
                  data-calme={calme}
                  aria-hidden="true"
                  onPointerMove={suivre}
                  onPointerDown={suivre}
                  onPointerLeave={() => (dernier.current = null)}
                />
              </>
            )}
            {choisie && (
              <>
                <div className={styles.moitie} data-testid="moitie" style={{ clipPath: `inset(0px 0px 0px ${couture}%)` }}>
                  <Encre key={choisie} qui={choisie} alt={m.fiche(nom(choisie))} t={t} />
                </div>
                <span className={styles.couture} style={{ left: `${couture}%` }} aria-hidden="true" />
              </>
            )}
          </div>
          {!nette && photo && (
            <span ref={pinceau} className={styles.pinceau} aria-hidden="true">
              <svg viewBox="0 0 60 190">
                <path d="M24 4h12l3 96H21z" fill="#c9a36a" stroke="#0c0b10" strokeWidth="3" />
                <path d="M25 22h11M24 46h13M23 72h15" stroke="#7a5a30" strokeWidth="3" />
                <path d="M18 98h24l2 22H16z" fill="#9d978f" stroke="#0c0b10" strokeWidth="3" />
                <path d="M16 120h28c10 26 8 48-14 66C8 168 6 146 16 120z" fill="#f6efdc" stroke="#0c0b10" strokeWidth="3" />
                <path d="M22 128c-5 20-3 36 5 50M30 126v56M38 128c5 20 3 36-5 50" stroke="#9d978f" strokeWidth="2" fill="none" />
              </svg>
            </span>
          )}
        </div>
        {!nette ? (
          <span className={styles.jauge} aria-hidden="true">
            <i style={{ width: `${Math.min(100, (100 * fait) / ASSEZ)}%` }} />
          </span>
        ) : (
          <div className={styles.cote}>
            <ul className={styles.fiches} aria-label={m.fiches}>
              {gens.map((p, i) => (
                <li key={p.id}>
                  <Vignette
                    premier={i === 0}
                    qui={p.id}
                    nom={p.nom}
                    nomme={`${m.fiche(p.nom)}${ecartees.includes(p.id) ? ` (${m.non})` : ""}`}
                    choisie={choisie === p.id}
                    ecartee={ecartees.includes(p.id)}
                    onChoisir={() => {
                      jouer("papier", { force: 0.5 });
                      setChoisie(p.id);
                    }}
                  />
                </li>
              ))}
            </ul>
            <label className={styles.glissiere} data-prete={choisie !== null}>
              <span>{m.couture}</span>
              <input
                type="range"
                min={10}
                max={90}
                value={couture}
                disabled={!choisie}
                onChange={(e) => setCouture(Number(e.target.value))}
              />
            </label>
            <small>{m.prix}</small>
          </div>
        )}
      </div>
    </Fenetre>
  );
}

/** Le pouce d'une fiche, en grand, a la taille de la trace. */
function Encre({ qui, alt, t }: { qui: string; alt: string; t: Textes }) {
  const url = useImage(`fiche-${qui}`);
  // eslint-disable-next-line @next/next/no-img-element -- une image locale (blob:)
  return url ? <img src={url} alt={alt} draggable={false} /> : <p>{url === undefined ? t.chargement : t.hsServeur}</p>;
}

interface PropsVignette {
  premier: boolean;
  qui: string;
  nom: string;
  nomme: string;
  choisie: boolean;
  ecartee: boolean;
  onChoisir: () => void;
}

function Vignette({ premier, qui, nom, nomme, choisie, ecartee, onChoisir }: PropsVignette) {
  const url = useImage(`fiche-${qui}`);
  const viser = useViser<HTMLButtonElement>();
  return (
    // La poudre a fini : le bouton du pinceau vient de partir, la premiere fiche prend le focus.
    <button ref={premier ? viser : undefined} aria-pressed={choisie} aria-label={nomme} disabled={ecartee} onClick={onChoisir}>
      {/* eslint-disable-next-line @next/next/no-img-element -- une image locale (blob:) */}
      {url && <img src={url} alt="" draggable={false} />}
      <span>{nom}</span>
    </button>
  );
}
