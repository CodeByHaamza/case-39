/** Les appels au serveur, depuis le navigateur. */
import type { Action, Retour } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import type { Langue } from "./textes";

export type Reponse = { ok: true; vue: VuePartie; sauvegarde: string; retour: Retour | null } | { ok: false; erreur: string };

/** Au-dela, le serveur est tenu pour injoignable : l'ecran ne reste pas bloque. */
const DELAI = 15_000;

const poster = (url: string, corps: unknown, delai = DELAI) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corps),
    signal: AbortSignal.timeout(delai),
  });

/** Joue une action (ou rien, pour juste lire la partie). */
export async function appeler(langue: Langue, sauvegarde: string | null, action?: Action, delai = DELAI): Promise<Reponse> {
  try {
    const r = await poster("/api/partie", { langue, sauvegarde, action }, delai);
    const corps = await r.json();
    return r.ok ? { ok: true, ...corps } : { ok: false, erreur: corps.erreur ?? "serveur" };
  } catch {
    return { ok: false, erreur: "reseau" };
  }
}

/** L'image d'un document que le joueur tient, en URL locale. Null si le serveur la refuse. */
export async function image(langue: Langue, sauvegarde: string, id: string): Promise<string | null> {
  try {
    const r = await poster("/api/document", { langue, sauvegarde, id });
    return r.ok ? URL.createObjectURL(await r.blob()) : null;
  } catch {
    return null;
  }
}
