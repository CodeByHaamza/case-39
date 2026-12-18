"use client";
/** Le tableau en liege : les cartes punaisees, et les fils rouges entre elles. */
import "@xyflow/react/dist/style.css";
import { useEffect, useRef, useState } from "react";
import { ConnectionMode, Controls, ReactFlow, useViewport, type Edge, type OnNodesChange } from "@xyflow/react";
import CarteNoeud from "./CarteNoeud";
import type { NoeudCarte, NoeudVisage } from "./contexte";
import styles from "./enquete.module.css";
import VisageNoeud from "./VisageNoeud";

/** React Flow 13 lit un nombre en pixels : la marge se dit en pour cent. */
const CADRAGE = { maxZoom: 1, padding: "6%" } as const;

const TYPES = { carte: CarteNoeud, visage: VisageNoeud };

/** Le grain du liege glisse avec les cartes : c'est le tableau qu'on pousse, pas elles. */
function Grain() {
  const { x, y } = useViewport();
  return <div className={styles.grain} style={{ backgroundPosition: `${x}px ${y}px` }} />;
}

export type NoeudTableau = NoeudCarte | NoeudVisage;

interface Props {
  noeuds: NoeudTableau[];
  aretes: Edge[];
  vide: string;
  onNoeuds: OnNodesChange<NoeudTableau>;
  onCarte: (id: string) => void;
  onRelier: (de: string, vers: string) => void;
  onArete: (id: string) => void;
}

export function Tableau({ noeuds, aretes, vide, onNoeuds, onCarte, onRelier, onArete }: Props) {
  // Cadrer une seule fois, et seulement si le tableau a deja des cartes au chargement :
  // sinon la vue sauterait a chaque carte punaisee.
  const [cadrer] = useState(noeuds.length > 0);
  // Sur un telephone, l'onglet du tableau est cache au chargement : cadrer dans un cadre de taille
  // nulle donnerait n'importe quoi. On attend donc de le voir une premiere fois.
  const cadre = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => {
      if (e.contentRect.width > 0 && e.contentRect.height > 0) setVisible(true);
    });
    o.observe(cadre.current!);
    return () => o.disconnect();
  }, []);

  return (
    <div ref={cadre} className={styles.liege} data-testid="tableau">
      {noeuds.length === 0 && <p className={styles.vide}>{vide}</p>}
      {visible && (
        <ReactFlow<NoeudTableau, Edge>
          nodes={noeuds}
          edges={aretes}
          nodeTypes={TYPES}
          onNodesChange={onNoeuds}
          onNodeClick={(_, n) => n.type === "carte" && onCarte(n.id)}
          onEdgeClick={(_, e) => onArete(e.id)}
          onConnect={(c) => onRelier(c.source, c.target)}
          isValidConnection={(c) => c.source !== c.target}
          connectionMode={ConnectionMode.Loose}
          deleteKeyCode={null}
          minZoom={0.2}
          maxZoom={2}
          defaultViewport={{ x: 0, y: 0, zoom: 0.85 }}
          fitView={cadrer}
          fitViewOptions={CADRAGE}
        >
          <Grain />
          <Controls showInteractive={false} fitViewOptions={CADRAGE} />
        </ReactFlow>
      )}
    </div>
  );
}
