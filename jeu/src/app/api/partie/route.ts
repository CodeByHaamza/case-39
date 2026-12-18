import { avecCorps, enJson } from "../../../serveur/http";
import { traiterPartie } from "../../../serveur/traiter";

export const dynamic = "force-dynamic";

/** { langue, affaire?, sauvegarde?, avant?, action? } -> { vue, sauvegarde, retour, prologue? } */
export function POST(requete: Request): Promise<Response> {
  return avecCorps(requete, (corps, cles) => enJson(traiterPartie(corps, cles)));
}
