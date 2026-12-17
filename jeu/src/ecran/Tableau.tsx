"use client";
/** Le tableau en liege : les cartes punaisees, et les fils rouges entre elles. */
import "@xyflow/react/dist/style.css";
import { useState } from "react";
import { Background, ConnectionMode, Controls, ReactFlow, type Edge, type OnNodesChange } from "@xyflow/react";
import CarteNoeud from "./CarteNoeud";
import type { NoeudCarte } from "./contexte";
import styles from "./enquete.module.css";

const TYPES = { carte: CarteNoeud };

interface Props {
  noeuds: NoeudCarte[];
  aretes: Edge[];
  vide: string;
  onNoeuds: OnNodesChange<NoeudCarte>;
  onCarte: (id: string) => void;
  onRelier: (de: string, vers: string) => void;
  onArete: (id: string) => void;
}

export function Tableau({ noeuds, aretes, vide, onNoeuds, onCarte, onRelier, onArete }: Props) {
  // Cadrer une seule fois, et seulement si le tableau a deja des cartes au chargement :
  // sinon la vue sauterait a chaque carte punaisee.
  const [cadrer] = useState(noeuds.length > 0);
  return (
    <div className={styles.liege} data-testid="tableau">
      {noeuds.length === 0 && <p className={styles.vide}>{vide}</p>}
      <ReactFlow<NoeudCarte, Edge>
        nodes={noeuds}
        edges={aretes}
        nodeTypes={TYPES}
        onNodesChange={onNoeuds}
        onNodeClick={(_, n) => onCarte(n.id)}
        onEdgeClick={(_, e) => onArete(e.id)}
        onConnect={(c) => onRelier(c.source, c.target)}
        isValidConnection={(c) => c.source !== c.target}
        connectionMode={ConnectionMode.Loose}
        deleteKeyCode={null}
        minZoom={0.3}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.85 }}
        fitView={cadrer}
        fitViewOptions={{ maxZoom: 1, padding: 0.15 }}
      >
        <Background color="#4a3520" gap={22} size={2} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
