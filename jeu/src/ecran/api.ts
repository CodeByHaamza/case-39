/** Les appels au serveur, depuis le navigateur. */
import type { Action, Retour } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import type { MotsCube } from "./Cube";
import type { LieuServi } from "./decors";
import type { Langue } from "../moteur/langues";

export type Reponse =
  { ok: true; vue: VuePartie; sauvegarde: string; retour: Retour | null; prologue?: string[] } | { ok: false; erreur: string };

/** Au-dela, le serveur est tenu pour injoignable : l'ecran ne reste pas bloque. */
const DELAI = 15_000;

const poster = (url: string, corps: unknown, delai = DELAI) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corps),
    signal: AbortSignal.timeout(delai),
  });

/** La partie qu'on demande : sa sauvegarde, ou une neuve. Pour une autre affaire que la premiere, `avant` prouve qu'on y a droit. */
export interface Demande {
  affaire?: number;
  sauvegarde: string | null;
  avant?: string | null;
}

/** Joue une action (ou rien, pour juste lire la partie). */
export async function appeler(langue: Langue, demande: Demande, action?: Action, delai = DELAI): Promise<Reponse> {
  try {
    const r = await poster("/api/partie", { langue, ...demande, action }, delai);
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

/** Le decor d'un lieu que le navigateur n'a pas : le serveur ne le donne qu'une fois la porte ouverte. */
export async function lieuServi(langue: Langue, sauvegarde: string, lieu: string): Promise<LieuServi | { erreur: string }> {
  try {
    const r = await poster("/api/lieu", { langue, sauvegarde, lieu });
    const corps = await r.json();
    return r.ok ? corps : { erreur: corps.erreur ?? "serveur" };
  } catch {
    return { erreur: "reseau" };
  }
}

/** Essaie cinq chiffres sur le tiroir. Null : ce ne sont pas les bons. */
export async function ouvrirTiroir(langue: Langue, code: string): Promise<MotsCube | null | "reseau"> {
  try {
    const r = await poster("/api/tiroir", { langue, code });
    return r.ok ? (await r.json()).mots : "reseau";
  } catch {
    return "reseau";
  }
}
