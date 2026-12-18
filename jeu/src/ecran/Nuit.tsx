"use client";
/** La nuit, minute par minute : une feuille quadrillee que le joueur remplit. Le jeu ne dit jamais si elle est juste. */
import { useEffect, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { VuePartie } from "../moteur/vue";
import { Fenetre } from "./Fenetre";
import { cleCase, grillePropre, noter, peindre, type Case, type Grille } from "./grille";
import { memoire } from "./memoire";
import styles from "./nuit.module.css";
import type { Textes } from "./textes";

const PAS: Record<string, [ligne: number, colonne: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** Le crayon de papier, ou le stylo a plume, couche sur la feuille. */
function Outil({ encre }: { encre: boolean }) {
  return (
    <svg viewBox="0 0 120 16" aria-hidden="true">
      {encre ? (
        <>
          <path d="M24 2h58q4 0 4 6t-4 6H24z" fill="#17181f" />
          <path d="M86 4h22q10 0 10 4t-10 4H86z" fill="#17181f" />
          <path d="M84 2h4v12h-4zM24 2h3v12h-3z" fill="#c9a45c" />
          <path d="M60 4h46v1.6H60z" fill="#c9a45c" />
          <path d="M24 3.5 6 7.4v1.2L24 12.5z" fill="#d9c08a" />
          <path d="M6 8h11" stroke="#17181f" />
        </>
      ) : (
        <>
          <path d="M22 2h78v12H22z" fill="#b3122a" />
          <path d="M22 6h78v4H22z" fill="#d8142b" />
          <path d="M22 2 4 8l18 6z" fill="#e6c79a" />
          <path d="M10 6 4 8l6 2z" fill="#3b3844" />
          <path d="M100 2h7v12h-7z" fill="#9d978f" />
          <path d="M107 2h6q5 0 5 6t-5 6h-6z" fill="#c98a86" />
        </>
      )}
    </svg>
  );
}

export function Nuit({ vue, t, onFermer }: { vue: VuePartie; t: Textes; onFermer: () => void }) {
  const { heures, consigne } = vue.soiree;
  // La victime d'abord, comme sur le papier.
  // Le couloir n'est pas un lieu qu'on fouille, mais on peut y etre.
  const endroits = [...vue.lieux.map((l) => [l.id, l.court] as const), ["couloir", t.couloir] as const];
  const gens = [...vue.personnages].sort((a, b) => Number(b.victime) - Number(a.victime));
  const [grille, setGrille] = useState<Grille>(() =>
    grillePropre(memoire.nuit(), { qui: gens.map((p) => p.id), heures: heures.length, lieux: endroits.map(([id]) => id) }),
  );
  const [lieu, setLieu] = useState<string | null>(vue.lieux[0].id);
  const [sur, setSur] = useState(false);
  const [ici, setIci] = useState<[number, number]>([0, 0]);
  const quoi: Case | null = lieu ? { lieu, sur } : null;

  useEffect(() => memoire.garderNuit(grille), [grille]);

  /** La souris enfoncee peint les cases qu'elle traverse, celle du depart comprise. */
  const traverser = (cle: string) => (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.buttons === 1) setGrille((g) => peindre(g, [cle], quoi));
  };

  function aller(e: KeyboardEvent<HTMLTableElement>) {
    const pas = PAS[e.key];
    if (!pas) return;
    e.preventDefault();
    const borne = (n: number, max: number) => Math.min(max - 1, Math.max(0, n));
    const la: [number, number] = [borne(ici[0] + pas[0], heures.length), borne(ici[1] + pas[1], gens.length)];
    setIci(la);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-case="${la.join("-")}"]`)?.focus();
  }

  return (
    <Fenetre titre={t.laNuit} onFermer={onFermer} className={styles.feuille} pied={<button onClick={onFermer}>{t.fermer}</button>}>
      <h2>{t.laNuit}</h2>
      <p>{consigne}</p>
      <div className={styles.outils}>
        <div role="radiogroup" aria-label={t.lieux} className={styles.lieux}>
          {[...endroits, [null, t.gomme] as const].map(([cle, nom]) => (
            <label key={nom}>
              <input type="radio" name="nuit-lieu" checked={lieu === cle} onChange={() => setLieu(cle)} />
              <span>{nom}</span>
            </label>
          ))}
        </div>
        <div role="radiogroup" aria-label={t.laNuit} className={styles.plumier}>
          {([false, true] as const).map((encre) => (
            <label key={String(encre)} data-encre={encre}>
              <input type="radio" name="nuit-encre" checked={sur === encre} onChange={() => setSur(encre)} />
              <Outil encre={encre} />
              <span>{encre ? t.encre : t.crayon}</span>
            </label>
          ))}
        </div>
      </div>
      <div className={styles.defile}>
        <table onKeyDown={aller}>
          <thead>
            <tr>
              <td />
              {gens.map((p) => (
                <th key={p.id} scope="col">
                  {p.nom.split(" ")[0]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {heures.map((h, i) => (
              <tr key={h}>
                <th scope="row">{h}</th>
                {gens.map((p, j) => {
                  const cle = cleCase(p.id, i);
                  const c = grille[cle];
                  const nom = endroits.find(([id]) => id === c?.lieu)?.[1];
                  return (
                    <td key={p.id}>
                      <button
                        data-case={`${i}-${j}`}
                        data-encre={c?.sur}
                        tabIndex={ici[0] === i && ici[1] === j ? 0 : -1}
                        aria-label={`${p.nom}, ${h} : ${nom ? `${nom}. ${c.sur ? t.encre : t.crayon}` : t.caseVide}`}
                        onFocus={() => setIci([i, j])}
                        onClick={() => setGrille((g) => noter(g, cle, quoi))}
                        onPointerEnter={traverser(cle)}
                        onPointerLeave={traverser(cle)}
                      >
                        {nom}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Fenetre>
  );
}
