/** Le panneau lumineux de la sortie. Toujours en haut a gauche : c'est par la qu'on recule d'un endroit. */
import styles from "./sortie.module.css";

interface Props {
  children: string;
  onClick: () => void;
  onVise?: (oui: boolean) => void;
}

export function Sortie({ children, onClick, onVise }: Props) {
  return (
    <button
      type="button"
      className={styles.sortie}
      onClick={onClick}
      onPointerEnter={() => onVise?.(true)}
      onPointerLeave={() => onVise?.(false)}
      onFocus={() => onVise?.(true)}
      onBlur={() => onVise?.(false)}
    >
      {/* Une fleche en pixels, comme le reste du decor. */}
      <svg viewBox="0 0 11 9" aria-hidden="true" shapeRendering="crispEdges">
        <path d="M4 0h1v3h6v3H5v3H4V8H3V7H2V6H1V5H0V4h1V3h1V2h1V1h1z" />
      </svg>
      {children}
    </button>
  );
}
