import { avecCorps, enJson } from "../../../serveur/http";
import { traiterTiroir } from "../../../serveur/tiroir";

export const dynamic = "force-dynamic";

/** { langue, code } -> { mots } : ce qu'il y a dans le tiroir, ou null si ce ne sont pas les bons chiffres. */
export function POST(requete: Request): Promise<Response> {
  return avecCorps(requete, (corps) => enJson(traiterTiroir(corps)));
}
