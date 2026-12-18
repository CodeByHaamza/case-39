import { avecCorps, enJson, SANS_CACHE } from "../../../serveur/http";
import { traiterDocument } from "../../../serveur/traiter";

export const dynamic = "force-dynamic";

/** { langue, sauvegarde, id } -> l'image du document, si le joueur le tient. */
export function POST(requete: Request): Promise<Response> {
  return avecCorps(requete, (corps, cles) => {
    const r = traiterDocument(corps, cles);
    if (!r.image || !r.type) return enJson(r);
    return new Response(new Uint8Array(r.image), { headers: { "Content-Type": r.type, ...SANS_CACHE } });
  });
}
