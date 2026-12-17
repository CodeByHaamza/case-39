/**
 * La sauvegarde que garde le navigateur : le journal des actions, signe par le serveur.
 *
 *   v1.<payload en base64url>.<HMAC-SHA256 en base64url>
 *
 * Le payload : { affaire: 1, empreinte, actions }. L'empreinte dit de quelle version de l'affaire
 * vient la partie. Pendant une rotation, CASE39_SECRET_ANCIEN relit les parties en cours.
 *
 * Le joueur peut la lire (il n'y a que ses propres actions), pas la modifier :
 * sans le secret, il ne peut pas refaire la signature.
 */
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Action } from "../moteur/partie";

export const TAILLE_MAX = 200_000;
const VERSION = "v1";
const NUMERO_AFFAIRE = 1;
const SECRET_DEV = "case39-secret-de-developpement-jamais-en-production";

export class SauvegardeInvalide extends Error {
  constructor() {
    super("sauvegarde_invalide");
    this.name = "SauvegardeInvalide";
  }
}

export class SecretManquant extends Error {
  constructor() {
    super("CASE39_SECRET manque, ou fait moins de 32 caracteres : en production, le serveur refuse de signer les parties.");
    this.name = "SecretManquant";
  }
}

/** Le secret de signature. En production, CASE39_SECRET est obligatoire, et long de 32 caracteres au moins. */
export function secret(env: Record<string, string | undefined> = process.env): string {
  const s = env.CASE39_SECRET;
  if (env.NODE_ENV === "production") {
    if (!s || s.length < 32) throw new SecretManquant();
    return s;
  }
  return s || SECRET_DEV;
}

/** Les cles qui relisent une sauvegarde : le secret courant d'abord, puis l'ancien s'il y en a un. */
export function clesDeSignature(env: Record<string, string | undefined> = process.env): string[] {
  const ancien = env.CASE39_SECRET_ANCIEN;
  if (!ancien) return [secret(env)];
  if (env.NODE_ENV === "production" && ancien.length < 32) throw new SecretManquant();
  return [secret(env), ancien];
}

const signature = (contenu: string, cle: string) => createHmac("sha256", cle).update(contenu).digest("base64url");

export function signer(actions: Action[], cle: string, empreinte?: string): string {
  const payload = Buffer.from(JSON.stringify({ affaire: NUMERO_AFFAIRE, empreinte, actions })).toString("base64url");
  return `${VERSION}.${payload}.${signature(`${VERSION}.${payload}`, cle)}`;
}

export interface Lue {
  actions: Action[];
  /** Absente des sauvegardes d'avant l'empreinte. */
  empreinte?: string;
}

const signeePar = (contenu: string, recue: string, cle: string) => {
  const attendue = Buffer.from(signature(contenu, cle));
  const donnee = Buffer.from(recue);
  return donnee.length === attendue.length && timingSafeEqual(donnee, attendue);
};

/** Le journal d'une sauvegarde, si une des cles l'a signee. Leve SauvegardeInvalide sinon. */
export function lire(sauvegarde: unknown, cles: string | readonly string[]): Lue {
  if (typeof sauvegarde !== "string" || sauvegarde.length > TAILLE_MAX) throw new SauvegardeInvalide();
  const morceaux = sauvegarde.split(".");
  if (morceaux.length !== 3 || morceaux[0] !== VERSION) throw new SauvegardeInvalide();
  const [version, payload, recue] = morceaux;
  const liste = typeof cles === "string" ? [cles] : cles;
  if (!liste.some((cle) => signeePar(`${version}.${payload}`, recue, cle))) throw new SauvegardeInvalide();
  try {
    const contenu = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (contenu?.affaire === NUMERO_AFFAIRE && Array.isArray(contenu.actions)) {
      const empreinte = typeof contenu.empreinte === "string" ? contenu.empreinte : undefined;
      return empreinte ? { actions: contenu.actions as Action[], empreinte } : { actions: contenu.actions as Action[] };
    }
  } catch {
    // Signee mais illisible : traitee comme invalide, juste en dessous.
  }
  throw new SauvegardeInvalide();
}
