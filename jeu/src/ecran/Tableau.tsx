"use client";
/** Le tableau en liege : les cartes punaisees, et les fils rouges par-dessus. */
import "@xyflow/react/dist/style.css";
import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { ConnectionMode, Controls, ReactFlow, useViewport, type Edge, type ReactFlowInstance } from "@xyflow/react";
import type { Fil } from "../moteur/partie";
import CarteNoeud from "./CarteNoeud";
import type { NoeudCarte, NoeudVisage } from "./contexte";
import FilRouge from "./FilRouge";
import { cleFil } from "./memoire";
import styles from "./tableau.module.css";
import type { Textes } from "./textes";
import VisageNoeud from "./VisageNoeud";

/** React Flow 13 lit un nombre en pixels : la marge se dit en pour cent. */
const CADRAGE = { maxZoom: 1, padding: "6%" } as const;

const TYPES = { carte: CarteNoeud, visage: VisageNoeud };
const FILS = { fil: FilRouge };
/** Devant toutes les cartes, meme celle qu'on tient : React Flow les leve a 1000. */
const DEVANT = 2000;

/** Le grain du liege glisse avec les cartes : c'est le tableau qu'on pousse, pas elles. */
function Grain() {
  const { x, y } = useViewport();
  return <div className={styles.grain} style={{ backgroundPosition: `${x}px ${y}px` }} />;
}

export type NoeudTableau = NoeudCarte | NoeudVisage;

/** Ce que le tableau dit a qui lache une carte dessus. */
export interface PriseTableau {
  /** Le point du liege sous ce point de l'ecran, ou null si c'est a cote. */
  sous: (x: number, y: number) => { x: number; y: number } | null;
}

/** Les fils en aretes. A la fin, le trait rouge relie les deux visages. */
function tendre(valides: Fil[], attente: Fil[], visages: NoeudVisage[], t: Textes, onRetirer: (cle: string) => void): Edge[] {
  const arete = (f: Fil, valide: boolean): Edge => {
    const cle = cleFil(f.de, f.vers);
    return {
      id: cle,
      source: f.de,
      sourceHandle: "s",
      target: f.vers,
      targetHandle: "c",
      type: "fil",
      zIndex: DEVANT,
      // Le fil ne prend pas les clics : la carte du dessous s'ouvre toujours.
      selectable: false,
      focusable: false,
      data: { raison: t.raisons[f.raison], ...(!valide && { onRetirer: () => onRetirer(cle) }) },
    };
  };
  const fils = [...valides.map((f) => arete(f, true)), ...attente.map((f) => arete(f, false))];
  if (visages.length < 2) return fils;
  const [source, target] = visages.map((v) => v.id);
  return [...fils, { id: "fin", source, sourceHandle: "s", target, targetHandle: "c", type: "straight", className: styles.traitRouge }];
}

interface Props {
  prise?: Ref<PriseTableau>;
  noeuds: NoeudCarte[];
  /** A la fin seulement : la victime et l'assassin. */
  visages: NoeudVisage[];
  /** Les fils prouves, et ceux que le joueur a tendus. */
  valides: Fil[];
  attente: Fil[];
  /** Ce que le serveur vient de repondre a un trio : les fils tremblent, ou se tendent. */
  verdict: boolean | null;
  t: Textes;
  onNoeuds: (suite: (avant: NoeudCarte[]) => NoeudCarte[]) => void;
  onCarte: (id: string) => void;
  onRelier: (de: string, vers: string) => void;
  onRetirer: (cle: string) => void;
}

export function Tableau({ prise, noeuds, visages, valides, attente, verdict, t, onNoeuds, onCarte, onRelier, onRetirer }: Props) {
  const tous = useMemo<NoeudTableau[]>(() => [...noeuds, ...visages], [noeuds, visages]);
  const aretes = useMemo(() => {
    const sur = new Set(tous.map((n) => n.id));
    return tendre(valides, attente, visages, t, onRetirer).filter((e) => sur.has(e.source) && sur.has(e.target));
  }, [tous, visages, valides, attente, t, onRetirer]);
  // Cadrer une seule fois, et seulement si le tableau a deja des cartes au chargement :
  // sinon la vue sauterait a chaque carte punaisee.
  const [cadrer] = useState(tous.length > 0);
  // Cadrer dans un cadre de taille nulle donnerait n'importe quoi : on attend donc qu'il ait sa place.
  const cadre = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const flux = useRef<ReactFlowInstance<NoeudTableau, Edge> | null>(null);
  useImperativeHandle(prise, () => ({
    sous(x, y) {
      const c = cadre.current!.getBoundingClientRect();
      const dedans = x >= c.left && x <= c.right && y >= c.top && y <= c.bottom;
      return dedans && flux.current ? flux.current.screenToFlowPosition({ x, y }) : null;
    },
  }));
  useEffect(() => {
    const o = new ResizeObserver(([e]) => {
      if (e.contentRect.width > 0 && e.contentRect.height > 0) setVisible(true);
    });
    o.observe(cadre.current!);
    return () => o.disconnect();
  }, []);

  return (
    <div ref={cadre} className={styles.liege} data-testid="tableau" data-verdict={verdict ?? undefined}>
      {tous.length === 0 && <p className={styles.vide}>{t.tableauVide}</p>}
      {visible && (
        <ReactFlow<NoeudTableau, Edge>
          nodes={tous}
          edges={aretes}
          nodeTypes={TYPES}
          edgeTypes={FILS}
          onInit={(f) => {
            flux.current = f;
          }}
          onNodesChange={(changes) =>
            // Les visages de la fin ne bougent pas : seules les cartes se rangent.
            onNoeuds((n) => changes.applyTo(n).filter((x): x is NoeudCarte => x.type === "carte"))
          }
          onNodeClick={(_, n) => n.type === "carte" && onCarte(n.id)}
          onConnect={(c) => onRelier(c.source, c.target)}
          isValidConnection={(c) => c.source !== c.target}
          connectionMode={ConnectionMode.Loose}
          deleteKeyCode={null}
          minZoom={0.1}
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
