/** Le pouce dessine sur tout ce qui porte une empreinte qu'on n'a pas encore relevee : une carte, la mallette. */
import papier from "./carte.module.css";

export function Pouce() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentcolor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M6 12C8 6 12 3 16 3s8 3 10 9M5 21c-.6-3 .4-8 3-11M27 21c.6-3-.4-8-3-11" />
      <path d="M9.5 26c-1.5-6-1.5-18 6.5-18s8 12 6.5 18" />
      <path d="M13.5 28.5c-1.5-6-2-16 2.5-16s4 10 2.5 16M16 17v12" />
    </svg>
  );
}

/** En coin de carte. Le lecteur d'ecran l'apprend par la mallette, qui les compte, et en lisant la carte. */
export const Marque = ({ dit }: { dit: string }) => (
  <span className={papier.marque} title={dit} aria-hidden="true">
    <Pouce />
  </span>
);
