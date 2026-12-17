/**
 * La sauvegarde que garde le navigateur : le journal des actions, signe par le serveur.
 *
 *   v1.<payload en base64url>.<HMAC-SHA256 en base64url>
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

const signature = (contenu: string, cle: string) => createHmac("sha256", cle).update(contenu).digest("base64url");

export function signer(actions: Action[], cle: string): string {
  const payload = Buffer.from(JSON.stringify({ affaire: NUMERO_AFFAIRE, actions })).toString("base64url");
  return `${VERSION}.${payload}.${signature(`${VERSION}.${payload}`, cle)}`;
}

/** Le journal d'une sauvegarde, si sa signature est bonne. Leve SauvegardeInvalide sinon. */
export function lire(sauvegarde: unknown, cle: string): Action[] {
  if (typeof sauvegarde !== "string" || sauvegarde.length > TAILLE_MAX) throw new SauvegardeInvalide();
  const morceaux = sauvegarde.split(".");
  if (morceaux.length !== 3 || morceaux[0] !== VERSION) throw new SauvegardeInvalide();
  const [version, payload, recue] = morceaux;
  const attendue = Buffer.from(signature(`${version}.${payload}`, cle));
  const donnee = Buffer.from(recue);
  if (donnee.length !== attendue.length || !timingSafeEqual(donnee, attendue)) throw new SauvegardeInvalide();
  try {
    const contenu = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (contenu?.affaire === NUMERO_AFFAIRE && Array.isArray(contenu.actions)) return contenu.actions as Action[];
  } catch {
    // Signee mais illisible : traitee comme invalide, juste en dessous.
  }
  throw new SauvegardeInvalide();
}
