import { avecCorps, enJson } from "../../../serveur/http";
import { traiterLieu } from "../../../serveur/traiter";

export const dynamic = "force-dynamic";

/** { langue, sauvegarde, lieu } -> { decor, mots }, si la porte de ce lieu est ouverte. */
export function POST(requete: Request): Promise<Response> {
  return avecCorps(requete, (corps, cles) => enJson(traiterLieu(corps, cles)));
}
