"use client";
/** Une porte vient de s'ouvrir : la carte vue de haut, la piece dans le noir, puis sa lampe. On peut y aller tout de suite, ou plus tard. */
import { useMemo, type CSSProperties } from "react";
import type { VueLieu } from "../moteur/vue";
import { Averse } from "./Averse";
import { Decoupe } from "./Boite";
import cinema from "./cinema.module.css";
import { Cinema, type Plan } from "./Cinema";
import { HAUTEUR } from "./decors";
import { cadrer, LARGEUR } from "./plans";
import styles from "./porte.module.css";
import { Scene } from "./Scene";
import type { Textes } from "./textes";
import { boite, CARTES } from "./zones";

interface PropsPiece {
  lieu: VueLieu;
  numero: number;
  allumee?: boolean;
}

/** La carte, et la camera qui descend vers la piece. */
function Piece({ lieu, numero, allumee }: PropsPiece) {
  const carte = CARTES[numero];
  const [x, y] = carte.reperes[lieu.id];
  const vers = (zoom: number) => cadrer({ x: (x / 100) * LARGEUR, y: (y / 100) * HAUTEUR, zoom });
  const [de, a] = allumee ? [2.5, 2.9] : [1, 2.5];
  return (
    <div className={cinema.vue}>
      <div className={cinema.cadre}>
        <div className={styles.plan} style={{ "--de": vers(de), "--vers": vers(a) } as CSSProperties}>
          {/* Du pixel art, agrandi sans lissage. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={carte.eteinte} alt="" draggable={false} />
          {allumee && (
            <span className={styles.piece} style={{ ...boite(carte.zones[lieu.id]).style, backgroundImage: `url(${carte.allumee})` }} />
          )}
          <Averse carte={carte} actif />
        </div>
      </div>
      {allumee && (
        <p className={styles.nom}>
          <Decoupe>{lieu.nom.toUpperCase()}</Decoupe>
          <span className={styles.lu}>{lieu.nom}</span>
        </p>
      )}
    </div>
  );
}

interface Props {
  lieu: VueLieu;
  numero: number;
  t: Textes;
  onEntrer: () => void;
  onFermer: () => void;
}

export function Porte({ lieu, numero, t, onEntrer, onFermer }: Props) {
  const plans = useMemo<Plan[]>(() => {
    const [cle, lampe] = lieu.annonce!;
    return [
      {
        texte: cle,
        image: <Piece lieu={lieu} numero={numero} />,
        bruits: [
          [0.5, "arme", 0.35, 0.8],
          [1.5, "porte", 0.9, 0.8],
        ],
      },
      {
        texte: lampe,
        image: <Piece lieu={lieu} numero={numero} allumee />,
        bruits: [[0.6, "clic", 0.9, 0.55]],
        attend: t.porte.entrer,
        sinon: t.porte.plusTard,
      },
    ];
  }, [lieu, numero, t]);
  return (
    <Scene titre={t.porte.titre} onFermer={onFermer}>
      <Cinema plans={plans} t={t} onFin={onEntrer} onPasser={onFermer} />
    </Scene>
  );
}
