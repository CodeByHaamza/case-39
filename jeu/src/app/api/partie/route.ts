import { avecCorps, enJson } from "../../../serveur/http";
import { traiterPartie } from "../../../serveur/traiter";

export const dynamic = "force-dynamic";

/** { langue, sauvegarde?, action? } -> { vue, sauvegarde, retour } */
export function POST(requete: Request): Promise<Response> {
  return avecCorps(requete, (corps, cle) => enJson(traiterPartie(corps, cle)));
}
