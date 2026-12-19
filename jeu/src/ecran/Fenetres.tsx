"use client";
/** Tout ce qui s'ouvre par-dessus l'enquete : un lieu, une piece, un visage, un film. L'ordre compte : la derniere de la liste passe devant. */
import { Accusation } from "./Accusation";
import { Allumettes } from "./Allumettes";
import { Bureau } from "./Bureau";
import { Cafe } from "./Cafe";
import { Carnet } from "./Carnet";
import { ChoixFil } from "./ChoixFil";
import { Cigarettes } from "./Cigarettes";
import { Classeur } from "./Classeur";
import { Defi } from "./Defi";
import { commencee } from "./depart";
import { Dialogue } from "./Dialogue";
import { Finale } from "./Finale";
import { Labo } from "./Labo";
import { Lecture } from "./Lecture";
import { Lettre } from "./Lettre";
import { memoire } from "./memoire";
import { Nuit } from "./Nuit";
import { Ouverture } from "./Ouverture";
import { Porte } from "./Porte";
import { Promenade } from "./Promenade";
import { aDuNouveau, peutPresser, sujets } from "./replique";
import { jouer } from "./son";
import { Transition } from "./Transition";
import { Trouvaille } from "./Trouvaille";
import type { EnqueteOuverte } from "./useEnquete";

export function Fenetres({ enquete }: { enquete: EnqueteOuverte }) {
  const { langue, vue, t, message, setMessage, occupe, agir, ouvrir, changerLangue, recommencer, calme } = enquete;
  const { cartes, noms, titre, tableau, moment, regarder, promenade, ici, entrer, passer, sortir } = enquete;
  const { ouvert, setOuvert, fermer, bureau, setBureau, lue, setLecture, poudree, setLabo, aRelever, enFace, setFace, couvert } = enquete;
  const { appel, feu, setFeu, brouillon, setBrouillon, acte, setActe, setJoue, verdict, defi, setDefi } = enquete;
  const { trouvees, setTrouvees, trouvaille, portes, setPortes, porte } = enquete;
  const { dits, entendre, parler, ramasser, relever, accuser } = enquete;
  const { attente } = tableau;
  return (
    <>
      {ici && promenade && (
        <Promenade
          key={promenade.id}
          lieu={ici}
          decor={promenade.decor}
          mots={promenade.mots}
          depuis={promenade.depuis}
          fermes={vue.lieux.filter((l) => l.etat === "ferme").map((l) => l.id)}
          noms={noms}
          // Jamais interroge, ou quelque chose a ajouter. Plus rien a entendre quand l'affaire est close.
          neufs={vue.personnages.filter((p) => !vue.fin && !p.victime && (!p.interroge || aDuNouveau(vue, p.id, dits))).map((p) => p.id)}
          t={t}
          message={message.texte}
          onRamasser={(rang) => ramasser(ici.id, rang)}
          onParler={parler}
          onRelire={setLecture}
          onPasser={(suivante) => passer(suivante, ici.id)}
          onFermer={sortir}
        />
      )}

      {lue && (
        <Lecture
          key={lue.id}
          carte={lue}
          t={t}
          noms={noms}
          surTableau={tableau.surLeTableau(lue.id)}
          autres={vue.cartes.filter((c) => c.id !== lue.id)}
          onRelier={(vers) => tableau.relier(lue.id, vers)}
          detachable={!tableau.tenueParUnFil(lue.id)}
          onFermer={() => setLecture(null)}
          onPunaiser={() => {
            jouer("punaise");
            tableau.punaiser(lue.id);
            setLecture(null);
          }}
          onDepunaiser={() => {
            tableau.depunaiser(lue.id);
            setLecture(null);
          }}
          onTirer={
            moment === "tableau"
              ? () => {
                  tableau.setTirage(lue.id);
                  setLecture(null);
                }
              : undefined
          }
          onPoudrer={lue.empreinte && !vue.fin ? () => setLabo(lue.id) : undefined}
        />
      )}
      {poudree && (
        <Labo
          // Pas la cle de sa lecture, qui reste ouverte dessous.
          key={`labo-${poudree.id}`}
          objet={poudree}
          objets={aRelever}
          onObjet={setLabo}
          gens={vue.personnages}
          t={t}
          occupe={occupe}
          message={message.texte}
          onRelever={(qui) => relever(poudree.id, qui)}
          onFermer={() => setLabo(null)}
        />
      )}

      {tableau.choix && (
        <ChoixFil
          paire={[tableau.choix.de, tableau.choix.vers].flatMap((id) => cartes.get(id) ?? [])}
          t={t}
          onPoser={(raison, note) => {
            tableau.poserFil(raison, note);
            // Du club, on ne voit pas le fil : on dit combien sont prets.
            setMessage(moment === "tableau" ? "" : t.filsPrets(attente.length + 1, vue.tailleTrio));
            setLecture(null);
          }}
          onAnnuler={tableau.annulerChoix}
        />
      )}

      {enFace && (
        <Dialogue
          key={enFace.id}
          suspect={enFace}
          sujets={sujets(vue, enFace.id)}
          dits={dits}
          onDit={entendre}
          aPresser={peutPresser(vue, enFace.id, dits)}
          t={t}
          onFermer={() => setFace(null)}
        />
      )}

      {ouvert === "accusation" && !vue.fin && (
        <Accusation
          vue={vue}
          t={t}
          occupe={occupe}
          brouillon={brouillon}
          onBrouillon={setBrouillon}
          onAccuser={accuser}
          onFermer={fermer}
        />
      )}

      {acte && vue.fin && (
        <Finale
          key={acte}
          vue={{ ...vue, fin: vue.fin }}
          langue={langue}
          t={t}
          depart={acte}
          onActe={setJoue}
          message={message.texte}
          onTirer={async (cible) => (await agir({ type: "degainer", cible })) !== null}
          onFermer={() => {
            setActe(null);
            regarder("tableau");
          }}
          onRecommencer={() => setFeu(true)}
          onAffaire={vue.suite === undefined ? undefined : () => void ouvrir(vue.suite!)}
        />
      )}

      {bureau && (
        <Bureau
          t={t}
          calme={calme}
          accueil={bureau === "accueil"}
          commencee={commencee(vue)}
          close={vue.fin !== undefined}
          onEntrer={() => {
            setBureau(null);
            if (bureau === "accueil" && !commencee(vue)) setOuvert(memoire.ouverture() ? "lettre" : "film");
          }}
          onObjet={(o) => setOuvert(({ plan: "nuit", carnet: "carnet", telephone: "lettre", clope: "reglages", cafe: "cafe" } as const)[o])}
        />
      )}

      {trouvaille && (
        <Trouvaille
          key={trouvees.join()}
          cartes={trouvees.flatMap((id) => cartes.get(id) ?? [])}
          t={t}
          noms={noms}
          numero={vue.numero}
          onFin={() => setTrouvees([])}
          onPoudrer={(id) => {
            setTrouvees([]);
            setLabo(id);
          }}
        />
      )}

      {porte && (
        <Porte
          key={porte.id}
          lieu={porte}
          numero={vue.numero}
          t={t}
          onEntrer={() => {
            setPortes([]);
            regarder("club");
            void entrer(porte.id);
          }}
          onFermer={() => setPortes(portes.slice(1))}
        />
      )}

      {/* Apres le bureau dans la page, pour s'ouvrir par-dessus. */}
      {ouvert === "film" && (
        <Ouverture
          t={t}
          onFin={() => {
            memoire.garderOuverture();
            setOuvert("lettre");
          }}
        />
      )}
      {ouvert === "appel" && <Transition numero={vue.numero} lignes={appel} t={t} onFin={() => setOuvert("lettre")} />}
      {ouvert === "classeur" && (
        <Classeur vue={vue} t={t} occupe={occupe} message={message.texte} onOuvrir={(n) => void ouvrir(n)} onFermer={fermer} />
      )}
      {ouvert === "lettre" && <Lettre vue={vue} t={t} onFermer={fermer} />}
      {ouvert === "carnet" && <Carnet t={t} fils={vue.fils} phrases={tableau.notes} titre={titre} onFermer={fermer} />}
      {ouvert === "nuit" && <Nuit vue={vue} t={t} onFermer={fermer} />}
      {ouvert === "cafe" && !vue.fin && (
        <Cafe
          vue={vue}
          t={t}
          occupe={occupe}
          message={message.texte}
          onBoire={async () => {
            const bue = (await agir({ type: "boire", tendus: attente.map(({ de, vers }) => ({ de, vers })) })) !== null;
            if (bue) jouer("tasse", { vite: 0.85 });
            return bue;
          }}
          onFermer={fermer}
        />
      )}
      {ouvert === "reglages" && (
        <Cigarettes
          t={t}
          occupe={occupe}
          langue={langue}
          onLangue={changerLangue}
          onRecommencer={commencee(vue) ? () => setFeu(true) : undefined}
          onFermer={fermer}
        />
      )}
      {feu && <Allumettes t={t} onBruler={recommencer} onGarder={() => setFeu(false)} />}
      {defi && !couvert && !verdict && !vue.fin && vue.accusation.defi && (
        <Defi
          texte={vue.accusation.defi}
          t={t}
          onAccuser={() => {
            setDefi(false);
            setOuvert("accusation");
          }}
          onFermer={() => setDefi(false)}
        />
      )}
    </>
  );
}
