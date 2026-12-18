"use client";
/** Les cartes en main, sur la tablette. Un clic les lit ; en les glissant, on les punaise ou l'on veut. */
import { useRef, useState, type PointerEvent } from "react";
import type { Carte, Genre } from "../moteur/vue";
import papier from "./carte.module.css";
import { GENRES } from "./contexte";
import styles from "./pile.module.css";
import { Marque } from "./Marque";
import { Photo } from "./Photo";
import type { Textes } from "./textes";

/** En deca, c'est un clic qui a tremble. */
const SEUIL = 8;

interface Props {
  /** La derniere trouvee d'abord. */
  cartes: Carte[];
  /** Vrai si le joueur n'a encore rien trouve. */
  vide: boolean;
  /** La main est baissee : il ne reste que son titre, et le tableau prend la place. */
  baissee: boolean;
  t: Textes;
  onBaisser: () => void;
  onLire: (id: string) => void;
  /** La carte est lachee en ce point de l'ecran. */
  onPoser: (id: string, x: number, y: number) => void;
}

export function Pile({ cartes, vide, baissee, t, onBaisser, onLire, onPoser }: Props) {
  const [tenue, setTenue] = useState<{ carte: Carte; x: number; y: number } | null>(null);
  const [tri, setTri] = useState<Genre | null>(null);
  const depart = useRef<{ x: number; y: number } | null>(null);
  const glissee = useRef(false);

  const combien = (g: Genre) => cartes.filter((c) => c.genre === g).length;
  // La derniere carte d'un genre vient d'etre punaisee : on revient a toutes.
  const genre = tri && combien(tri) > 0 ? tri : null;
  const montrees = genre ? cartes.filter((c) => c.genre === genre) : cartes;

  const prendre = (e: PointerEvent) => {
    if (e.button !== 0) return;
    // Des l'appui : une souris rapide quitte la carte avant d'avoir franchi le seuil.
    e.currentTarget.setPointerCapture(e.pointerId);
    depart.current = { x: e.clientX, y: e.clientY };
    glissee.current = false;
  };
  const bouger = (carte: Carte) => (e: PointerEvent) => {
    const d = depart.current;
    if (!d || (!glissee.current && Math.hypot(e.clientX - d.x, e.clientY - d.y) < SEUIL)) return;
    glissee.current = true;
    setTenue({ carte, x: e.clientX, y: e.clientY });
  };
  const lacher = (carte: Carte) => (e: PointerEvent) => {
    if (depart.current && glissee.current) onPoser(carte.id, e.clientX, e.clientY);
    depart.current = null;
    setTenue(null);
  };
  const abandonner = () => {
    depart.current = null;
    setTenue(null);
  };

  const onglet = (g: Genre | null, nom: string, n: number) => (
    <button key={nom} aria-pressed={genre === g} onClick={() => setTri(g)}>
      {nom} <span>{n}</span>
    </button>
  );

  return (
    <section className={styles.pile} aria-label={t.pile} data-tenue={tenue !== null}>
      <header>
        <button className={styles.titre} aria-expanded={!baissee} onClick={onBaisser}>
          {t.pile}
        </button>
        {!baissee && cartes.length > 0 && (
          <div className={styles.genres}>
            {onglet(null, t.toutes, cartes.length)}
            {GENRES.filter(combien).map((g) => onglet(g, t.genresPluriel[g], combien(g)))}
          </div>
        )}
      </header>
      {baissee ? null : cartes.length === 0 ? (
        <p className={styles.rien}>{vide && t.pileVide}</p>
      ) : (
        <ul
          key={genre}
          onDragStart={(e) => e.preventDefault()}
          // La molette fait defiler la main de cote : elle n'a rien d'autre a faire ici.
          onWheel={(e) => {
            if (!e.deltaX) e.currentTarget.scrollLeft += e.deltaY;
          }}
        >
          {montrees.map((c) => (
            <li key={c.id}>
              <button
                className={`${styles.petite} ${papier[c.genre]}`}
                data-prise={tenue?.carte.id === c.id}
                onPointerDown={prendre}
                onPointerMove={bouger(c)}
                onPointerUp={lacher(c)}
                onPointerCancel={abandonner}
                onClick={() => {
                  // Le clic qui suit un glisser n'en est pas un.
                  if (!glissee.current) onLire(c.id);
                  glissee.current = false;
                }}
              >
                <Photo carte={c} className={styles.mini} />
                {c.empreinte && <Marque dit={t.empreinte.marque} />}
                <span>{c.titre}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {tenue && (
        <div className={`${styles.tenue} ${papier[tenue.carte.genre]}`} style={{ left: tenue.x, top: tenue.y }} aria-hidden="true">
          <Photo carte={tenue.carte} className={styles.cliche} />
          {tenue.carte.titre}
        </div>
      )}
    </section>
  );
}
