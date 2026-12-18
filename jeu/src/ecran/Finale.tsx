"use client";
/** La fin : on pose ses pieces une par une, puis l'epilogue, puis le rapport et toute la verite. */
import { useState } from "react";
import type { VueFin } from "../moteur/fin";
import type { VuePartie } from "../moteur/vue";
import { Boite, Decoupe } from "./Boite";
import styles from "./fin.module.css";
import { Portrait } from "./Portrait";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import scene from "./scene.module.css";
import type { Textes } from "./textes";
import { useRepliques } from "./useRepliques";
import { useViser } from "./useViser";

export type Acte = "scene" | "epilogue" | "rapport";

interface Props {
  vue: VuePartie & { fin: VueFin };
  t: Textes;
  depart: Acte;
  onFermer: () => void;
  onRecommencer: () => void;
}

export function Finale({ vue, t, depart, onFermer, onRecommencer }: Props) {
  const [acte, setActe] = useState<Acte>(depart);
  return (
    <Scene titre={t.laFin} onFermer={onFermer}>
      {acte === "scene" && <Confrontation vue={vue} t={t} onSuite={() => setActe("epilogue")} />}
      {acte === "epilogue" && <Epilogue vue={vue} t={t} onSuite={() => setActe("rapport")} />}
      {acte === "rapport" && (
        <Rapport vue={vue} t={t} onFermer={onFermer} onRevoir={() => setActe("scene")} onRecommencer={onRecommencer} />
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

  return (
    <div className={scene.plateau} data-parle={ligne.qui}>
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
          ms={ms}
          attente={250}
          fini={r.fini}
          page
          onFini={r.finir}
          onSuite={r.termine ? onSuite : r.suite}
        />
      </div>
    </div>
  );
}

function Epilogue({ vue, t, onSuite }: { vue: Props["vue"]; t: Textes; onSuite: () => void }) {
  const suite = useViser<HTMLButtonElement>();
  return (
    <div className={styles.epilogue}>
      <div>
        {vue.fin.conclusion.map((p, i) => (
          <p key={i} style={{ animationDelay: `${i * 1.6}s` }}>
            {p}
          </p>
        ))}
        <button ref={suite} className={styles.grand} onClick={onSuite}>
          {t.leRapport}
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
  onRecommencer: () => void;
}

function Rapport({ vue, t, onFermer, onRevoir, onRecommencer }: PropsRapport) {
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
          <button onClick={onFermer}>{t.voirTableau}</button>
          <button onClick={onRevoir}>{t.revoirScene}</button>
          <button onClick={onRecommencer}>{t.recommencer}</button>
        </footer>
      </article>
    </div>
  );
}
