/**
 * Le tiroir du bas, chez l'inspecteur. Un clin d'oeil : il ne sert a rien dans l'enquete.
 * Les chiffres et ce qu'il y a dedans ne quittent pas le serveur : dans le navigateur, F12 gacherait la surprise.
 */
import "server-only";
import type { MotsCube } from "../ecran/Cube";
import { estLangue, type Langue } from "../moteur/langues";
import { insecables, partout } from "../moteur/typo";
import type { Reponse } from "./traiter";

/** Le numero d'un monde ou tout est en noir et blanc. Le locataire d'avant venait de la. */
const CODE = "90214";

const DEDANS: Record<Langue, MotsCube> = {
  en: {
    titre: "What was in the drawer",
    trouve: "A cube. The red I know. The others, I couldn't even tell you what they're called.",
    joue: "Every side turns. I tried to put it back in order, and now it's two in the morning.",
    fini: "All six sides. I showed it to Hale. He asked me what I'd been drinking.",
    billet: "Brought back from a trip with some friends. I never understood it. I'm not done trying, so look after it till I'm back.",
    faces: { haut: "Top", bas: "Bottom", gauche: "Left", droite: "Right", devant: "Front", derriere: "Back" },
    tourner: "Turn one side",
    defaire: "Undo a turn",
    melanger: "Mix it up",
    ranger: "Shut the drawer",
  },
  fr: {
    titre: "Ce qu'il y avait dans le tiroir",
    trouve: "Un cube. Le rouge, je connais. Les autres, je ne saurais même pas te dire comment ça s'appelle.",
    joue: "Chaque côté tourne. J'ai essayé de le remettre en ordre, et il est deux heures du matin.",
    fini: "Les six côtés. Je l'ai montré à Hale. Il m'a demandé ce que j'avais bu.",
    billet: "Rapporté d'un voyage avec des amis. Je n'ai jamais compris comment ça marche. J'y arriverai. Garde-le-moi en attendant.",
    faces: { haut: "Haut", bas: "Bas", gauche: "Gauche", droite: "Droite", devant: "Devant", derriere: "Derrière" },
    tourner: "Tourner un côté",
    defaire: "Défaire un tour",
    melanger: "Le mélanger",
    ranger: "Refermer le tiroir",
  },
  es: {
    titre: "Lo que había en el cajón",
    trouve: "Un cubo. El rojo lo conozco. Los otros no sabría ni decirte cómo se llaman.",
    joue: "Cada lado gira. He intentado ponerlo en orden, y son las dos de la mañana.",
    fini: "Los seis lados. Se lo enseñé a Hale. Me preguntó qué había bebido.",
    billet: "Traído de un viaje con unos amigos. Nunca he entendido cómo funciona. Ya lo conseguiré. Guárdamelo mientras tanto.",
    faces: { haut: "Arriba", bas: "Abajo", gauche: "Izquierda", droite: "Derecha", devant: "Delante", derriere: "Detrás" },
    tourner: "Girar un lado",
    defaire: "Deshacer un giro",
    melanger: "Mezclarlo",
    ranger: "Cerrar el cajón",
  },
  de: {
    titre: "Was in der Schublade lag",
    trouve: "Ein Würfel. Das Rot kenne ich. Bei den anderen könnte ich dir nicht mal sagen, wie sie heißen.",
    joue: "Jede Seite dreht sich. Ich wollte ihn wieder in Ordnung bringen, und jetzt ist es zwei Uhr morgens.",
    fini: "Alle sechs Seiten. Ich habe ihn Hale gezeigt. Er hat gefragt, was ich getrunken habe.",
    billet:
      "Mitgebracht von einer Reise mit ein paar Freunden. Verstanden hab ich ihn nie. Das wird schon noch. Pass so lange für mich drauf auf.",
    faces: { haut: "Oben", bas: "Unten", gauche: "Links", droite: "Rechts", devant: "Vorn", derriere: "Hinten" },
    tourner: "Eine Seite drehen",
    defaire: "Eine Drehung zurück",
    melanger: "Verdrehen",
    ranger: "Schublade zu",
  },
  it: {
    titre: "Quello che c'era nel cassetto",
    trouve: "Un cubo. Il rosso lo conosco. Degli altri non saprei dirti nemmeno il nome.",
    joue: "Ogni lato gira. Ho provato a rimetterlo in ordine, e sono le due di notte.",
    fini: "Tutti e sei i lati. L'ho fatto vedere a Hale. Mi ha chiesto cosa avevo bevuto.",
    billet: "Portato da un viaggio con degli amici. Non ho mai capito come funziona. Ci arriverò. Intanto tienimelo tu.",
    faces: { haut: "Sopra", bas: "Sotto", gauche: "Sinistra", droite: "Destra", devant: "Davanti", derriere: "Dietro" },
    tourner: "Girare un lato",
    defaire: "Annulla un giro",
    melanger: "Mescolarlo",
    ranger: "Chiudere il cassetto",
  },
  pt: {
    titre: "O que tinha na gaveta",
    trouve: "Um cubo. O vermelho eu conheço. As outras cores, nem sei te dizer como se chamam.",
    joue: "Cada lado gira. Tentei botar em ordem, e já são duas da manhã.",
    fini: "Os seis lados. Mostrei para o Hale. Ele perguntou o que eu tinha bebido.",
    billet: "Trouxe de uma viagem com uns amigos. Nunca entendi como funciona. Ainda vou conseguir. Guarda para mim enquanto isso.",
    faces: { haut: "Em cima", bas: "Embaixo", gauche: "Esquerda", droite: "Direita", devant: "Frente", derriere: "Trás" },
    tourner: "Girar um lado",
    defaire: "Desfazer um giro",
    melanger: "Embaralhar",
    ranger: "Fechar a gaveta",
  },
};

/** POST /api/tiroir : { langue, code } -> { mots } */
export function traiterTiroir(recu: unknown): Reponse {
  if (typeof recu !== "object" || recu === null) return { statut: 400, corps: { erreur: "requete_invalide" } };
  const { langue, code } = recu as Record<string, unknown>;
  if (!estLangue(langue)) return { statut: 400, corps: { erreur: "langue_inconnue" } };
  if (code !== CODE) return { statut: 200, corps: { mots: null } };
  return { statut: 200, corps: { mots: langue === "fr" ? partout(DEDANS.fr, insecables) : DEDANS[langue] } };
}
