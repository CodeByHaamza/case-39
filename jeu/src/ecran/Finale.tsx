"use client";
/** La fin : on pose ses pieces une par une, il degaine si c'est lui, puis la derniere scene, l'epilogue, et le rapport avec toute la verite. */
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import type { Cible } from "../moteur/affaire";
import type { VueFin } from "../moteur/fin";
import type { Langue } from "../moteur/langues";
import type { VuePartie } from "../moteur/vue";
import { ailleurs, Boite, Decoupe } from "./Boite";
import { Camera } from "./Camera";
import { Cinema, type Plan } from "./Cinema";
import { CorpsACorps } from "./CorpsACorps";
import { Duel } from "./Duel";
import styles from "./fin.module.css";
import { Generique } from "./Generique";
import { filmerFin } from "./plans";
import { Portrait } from "./Portrait";
import { Poursuite } from "./Poursuite";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import scene from "./scene.module.css";
import { useBruit } from "./son";
import type { Textes } from "./textes";
import { useRepliques } from "./useRepliques";
import { useViser } from "./useViser";

export type Acte = "scene" | "duel" | "film" | "epilogue" | "generique" | "rapport";

/** Le face-a-face avec le bon accuse n'a encore jamais ete joue. Tant qu'il attend, il n'y a ni derniere scene, ni rapport. */
export const duelEnAttente = (f: VueFin) => f.duel !== undefined && f.duel.cible === undefined;

interface Props {
  vue: VuePartie & { fin: VueFin };
  langue: Langue;
  t: Textes;
  depart: Acte;
  /** Ou en est la fin : la musique s'y regle. */
  onActe: (a: Acte) => void;
  message: string;
  onTirer: (c: Cible) => Promise<boolean>;
  onFermer: () => void;
  onRecommencer: () => void;
  /** Ouvrir l'affaire d'apres. Absent si c'etait la derniere. */
  onAffaire?: () => void;
}

export function Finale({ vue, langue, t, depart, onActe, message, onTirer, onFermer, onRecommencer, onAffaire }: Props) {
  const [acte, setActe] = useState<Acte>(depart);
  const { duel } = vue.fin;
  // La derniere affaire a son generique. Les autres appellent la suivante.
  const derniere = vue.numero > 1 && !onAffaire;
  const dire = useEffectEvent(onActe);
  useEffect(() => dire(acte), [acte]);
  return (
    <Scene titre={t.laFin} onFermer={onFermer}>
      {acte === "scene" && <Confrontation vue={vue} t={t} onSuite={() => setActe(duel ? "duel" : "film")} />}
      {acte === "duel" && duel?.genre === "duel" && (
        <Duel fin={{ ...vue.fin, duel }} t={t} message={message} onTirer={onTirer} onSuite={() => setActe("film")} />
      )}
      {acte === "duel" && duel?.genre === "poursuite" && (
        <Poursuite
          fin={{ ...vue.fin, duel }}
          numero={vue.numero}
          t={t}
          message={message}
          onTirer={onTirer}
          onSuite={() => setActe("film")}
        />
      )}
      {acte === "duel" && duel?.genre === "combat" && (
        <CorpsACorps
          fin={{ ...vue.fin, duel }}
          numero={vue.numero}
          t={t}
          message={message}
          onTirer={onTirer}
          onSuite={() => setActe("film")}
        />
      )}
      {acte === "film" && <Film fin={vue.fin} t={t} onSuite={() => setActe("epilogue")} />}
      {acte === "epilogue" && (
        <Epilogue
          vue={vue}
          t={t}
          onSuite={() => setActe(derniere ? "generique" : "rapport")}
          suite={derniere ? t.film.suite : t.leRapport}
        />
      )}
      {acte === "generique" && <Generique vue={vue} langue={langue} t={t} onFin={() => setActe("rapport")} />}
      {acte === "rapport" && (
        <Rapport
          vue={vue}
          t={t}
          onFermer={onFermer}
          onRevoir={() => setActe("scene")}
          onGenerique={derniere ? () => setActe("generique") : undefined}
          onRecommencer={onRecommencer}
          onAffaire={onAffaire}
        />
      )}
    </Scene>
  );
}

function Confrontation({ vue, t, onSuite }: { vue: Props["vue"]; t: Textes; onSuite: () => void }) {
  const { calme, ms } = useReglages();
  const { accuse, scene: lignes } = vue.fin;
  // Ici, c'est le joueur qui tourne la page.
  const r = useRepliques(lignes, null);
  const { ligne } = r;
  const moi = ligne.qui === "moi";
  const nom = vue.personnages.find((p) => p.id === accuse)!.nom;
  const posees = lignes.slice(0, r.rang + 1).flatMap((l) => (l.piece ? [vue.cartes.find((c) => c.id === l.piece)!] : []));
  // Pendant que l'inspecteur parle, l'autre garde le visage de sa derniere replique.
  const sienne = moi ? lignes.slice(0, r.rang).findLast((l) => l.qui === "lui") : ligne;
  const suite = r.termine ? onSuite : r.suite;

  return (
    <div className={scene.plateau} data-parle={ligne.qui} data-attend="true" onClick={ailleurs(suite)}>
      <div className={scene.fond} aria-hidden="true" />
      <Portrait qui={accuse} humeur={sienne?.humeur ?? "a"} parle={!moi && !r.fini} calme={calme} className={scene.lui} />
      <Portrait qui="inspecteur" humeur={ligne.piece ? "d" : "a"} parle={moi && !r.fini} calme={calme} className={scene.moi} />
      <ul className={styles.table}>
        {posees.map((c) => (
          <li key={c.id} data-genre={c.genre}>
            <strong>{c.titre}</strong>
          </li>
        ))}
      </ul>
      <div className={scene.texte}>
        <Boite
          nom={moi ? t.inspecteur : nom}
          texte={ligne.texte}
          cle={r.cle}
          cote={ligne.qui}
          qui={accuse}
          ms={ms}
          attente={250}
          fini={r.fini}
          page
          onFini={r.finir}
          onSuite={suite}
        />
      </div>
    </div>
  );
}

/** La derniere scene : la prison, ou la pluie sur deux tombes. Le serveur dit quels plans, et ce qu'on lit dessous. */
function Film({ fin, t, onSuite }: { fin: VueFin; t: Textes; onSuite: () => void }) {
  const plans = useMemo<Plan[]>(
    () =>
      fin.plans.map(({ decor, qui, texte }) => {
        const { prise, de, vers, ...reste } = filmerFin(decor, qui, fin.duel?.cible !== "tard");
        return { ...reste, texte, image: <Camera prise={prise} de={de} vers={vers} duree={7} /> };
      }),
    [fin],
  );
  return <Cinema plans={plans} t={t} onFin={onSuite} />;
}

function Epilogue({ vue, t, suite, onSuite }: { vue: Props["vue"]; t: Textes; suite: string; onSuite: () => void }) {
  const bouton = useViser<HTMLButtonElement>();
  // Le piano attend qu'on ait commence a lire.
  useBruit("theme", undefined, 0.6, 0.8);
  return (
    <div className={styles.epilogue}>
      <div>
        <h2>
          <Decoupe>{t.epilogue.toUpperCase()}</Decoupe>
        </h2>
        {vue.fin.conclusion.map((p, i) => (
          <p key={i} style={{ animationDelay: `${i * 1.6}s` }}>
            {p}
          </p>
        ))}
        <button ref={bouton} className={styles.grand} onClick={onSuite}>
          {suite}
        </button>
      </div>
    </div>
  );
}

interface PropsRapport {
  vue: Props["vue"];
  t: Textes;
  onFermer: () => void;
  onRevoir: () => void;
  /** Le generique, encore une fois. Seulement apres la derniere affaire. */
  onGenerique?: () => void;
  onRecommencer: () => void;
  onAffaire?: () => void;
}

function Rapport({ vue, t, onFermer, onRevoir, onGenerique, onRecommencer, onAffaire }: PropsRapport) {
  const f = vue.fin;
  const page = useViser<HTMLElement>();
  const coupable = vue.personnages.find((p) => p.id === f.verite.coupable)!;
  return (
    <div className={styles.rapport}>
      <article ref={page} tabIndex={-1}>
        <p className={styles.tampon} data-juste={f.juste}>
          {f.juste ? t.tamponJuste : t.tamponFaux}
        </p>
        <h2>
          {vue.titre} <span>{vue.date}</span>
        </h2>
        <table>
          <tbody>
            {f.postes.map((x) => (
              <tr key={x.titre} data-juste={x.juste}>
                <th scope="row">{x.titre}</th>
                <td>{x.attendu}</td>
                <td>
                  {x.points} / {x.max}
                </td>
              </tr>
            ))}
            <tr>
              <th scope="row">{t.penalitesTitre}</th>
              <td>{t.penalitesDetail}</td>
              <td>{f.penalites ? `−${f.penalites}` : "0"}</td>
            </tr>
          </tbody>
        </table>
        <p className={styles.grade}>
          <span>
            {f.total} / {f.max}
          </span>
          <Decoupe>{f.grade.toUpperCase()}</Decoupe>
        </p>

        <h3>{t.laVerite}</h3>
        <p>{f.verite.resume}</p>
        <h3>{t.laNuit}</h3>
        <ol>
          {f.verite.chronologie.map(([quand, quoi]) => (
            <li key={quand}>
              <strong>{quand}</strong> {quoi}
            </li>
          ))}
        </ol>
        <h3>{t.pourquoiPas}</h3>
        <dl>
          {f.verite.pourquoiPas.map(([qui, pourquoi]) => (
            <div key={qui} data-coupable={coupable.nom.startsWith(qui)}>
              <dt>{qui}</dt>
              <dd>{pourquoi}</dd>
            </div>
          ))}
        </dl>
        <footer>
          {onAffaire && <button onClick={onAffaire}>{t.classeur.suite}</button>}
          <button onClick={onFermer}>{t.voirTableau}</button>
          <button onClick={onRevoir}>{t.revoirScene}</button>
          {onGenerique && <button onClick={onGenerique}>{t.generique.revoir}</button>}
          <button onClick={onRecommencer}>{t.recommencer}</button>
        </footer>
      </article>
    </div>
  );
}
