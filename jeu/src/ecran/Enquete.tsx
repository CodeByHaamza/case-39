"use client";
/**
 * L'ecran de l'enquete. Il branche ce qui se passe (useEnquete) sur ce qu'on voit : un endroit a la fois (Endroits),
 * et ce qui s'ouvre par-dessus (Fenetres). Il ne sait rien de la solution.
 */
import { useState } from "react";
import { Contexte } from "./contexte";
import { Endroits } from "./Endroits";
import { Fenetres } from "./Fenetres";
import { Images } from "./images";
import { Musique } from "./Musique";
import { Studio, useDejaVu } from "./Studio";
import { useEnquete } from "./useEnquete";
import { Verdict } from "./Verdict";
import styles from "./enquete.module.css";

export default function Enquete() {
  const enquete = useEnquete();
  const { vue, sauvegarde, message, t, verdict } = enquete;
  const dejaVu = useDejaVu();
  const [passe, setPasse] = useState(false);

  // Pendant le carton, la partie se charge derriere.
  if (!dejaVu && !passe) return <Studio onFin={() => setPasse(true)} />;

  if (!vue || !sauvegarde) {
    return (
      <main className={styles.attente}>
        <h1>Case 39</h1>
        <p role="status">{message.texte || t.chargement}</p>
        {message.texte && <button onClick={() => window.location.reload()}>{t.reessayer}</button>}
      </main>
    );
  }

  const ouverte = { ...enquete, vue, sauvegarde };
  return (
    <Images value={enquete.images}>
      <Musique morceau={enquete.joue === "generique" ? "generique" : `affaire-${vue.numero}`} place={enquete.place} />
      <Contexte value={enquete.contexte}>
        <div className={styles.ecran} data-moment={enquete.moment}>
          <Endroits enquete={ouverte} />
          {verdict && <Verdict {...verdict} t={t} onFin={() => enquete.setVerdict(null)} />}
        </div>
        <Fenetres enquete={ouverte} />
      </Contexte>
    </Images>
  );
}
