/** Ce que les routes partagent : lire le corps sans se laisser noyer, et ne jamais planter sans reponse. */
import "server-only";
import { clesDeSignature, SecretManquant } from "./sauvegarde";
import type { Reponse } from "./traiter";

/** 200 Ko de sauvegarde, plus l'action et la langue. */
export const TAILLE_REQUETE = 210_000;

export const SANS_CACHE = { "Cache-Control": "no-store" };

export const json = (statut: number, corps: unknown) => Response.json(corps, { status: statut, headers: SANS_CACHE });

/** Le corps en texte, ou null s'il depasse `max` octets. On arrete de lire des que c'est trop. */
async function lireTexte(requete: Request, max: number): Promise<string | null> {
  const lecteur = requete.body?.getReader();
  if (!lecteur) return "";
  const morceaux: Uint8Array[] = [];
  let taille = 0;
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    taille += value.byteLength;
    if (taille > max) {
      await lecteur.cancel();
      return null;
    }
    morceaux.push(value);
  }
  return Buffer.concat(morceaux).toString("utf8");
}

/** Lit le corps JSON, trouve le secret, appelle `traiter` ; toute erreur inattendue devient un 500 propre. */
export async function avecCorps(requete: Request, traiter: (corps: unknown, cles: string[]) => Response): Promise<Response> {
  let cles: string[];
  try {
    cles = clesDeSignature();
  } catch (e) {
    if (!(e instanceof SecretManquant)) throw e;
    console.error(e.message);
    return json(500, { erreur: "secret_manquant" });
  }
  const texte = await lireTexte(requete, TAILLE_REQUETE);
  if (texte === null) return json(413, { erreur: "requete_trop_longue" });
  let corps: unknown;
  try {
    corps = JSON.parse(texte);
  } catch {
    return json(400, { erreur: "requete_invalide" });
  }
  try {
    return traiter(corps, cles);
  } catch (e) {
    console.error("erreur serveur :", e);
    return json(500, { erreur: "serveur" });
  }
}

export const enJson = (r: Reponse) => json(r.statut, r.corps);
