/** La tasse de cafe, en pixels et en coupe : on voit ce qu'il reste de gorgees. */

/** Pleine, elle tient trois gorgees : la regle est dans moteur/cafe.ts, que le navigateur ne charge pas. */
export const PLEINE = 3;

export function Tasse({ reste, className }: { reste: number; className?: string }) {
  const haut = (9 * reste) / PLEINE;
  return (
    <svg viewBox="0 0 24 22" className={className} shapeRendering="crispEdges" aria-hidden="true">
      {reste > 0 && <path d="M7 0h1v2H7zM6 2h1v2H6zM12 1h1v2h-1zM13 3h1v1h-1z" fill="#8a8175" />}
      <path d="M2 6h15v2h4v7h-4v2h-2v1H4v-1H2zM17 10v3h2v-3z" fill="#f0e7d3" fillRule="evenodd" />
      <path d="M4 7h11v9H4z" fill="#1a1512" />
      <rect x="4" y={16 - haut} width="11" height={haut} fill="#7a4a22" />
      {reste > 0 && <rect x="4" y={16 - haut} width="11" height="1" fill="#b97c3c" />}
      <path d="M0 19h20v1h-2v1H2v-1H0z" fill="#f0e7d3" />
    </svg>
  );
}
