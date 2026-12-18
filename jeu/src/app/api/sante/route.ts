import { LANGUES } from "../../../moteur/langues";
import { affaire } from "../../../serveur/affaires";
import { json } from "../../../serveur/http";
import { clesDeSignature, SecretManquant } from "../../../serveur/sauvegarde";

export const dynamic = "force-dynamic";

/** Pour Docker et la supervision : le serveur lit ses affaires, et il a de quoi signer. */
export function GET(): Response {
  try {
    clesDeSignature();
    for (const langue of LANGUES) affaire(langue);
    return json(200, { statut: "ok", langues: LANGUES, version: process.env.CASE39_VERSION ?? "dev" });
  } catch (e) {
    console.error("sante :", e);
    return json(503, { statut: "ko", erreur: e instanceof SecretManquant ? "secret_manquant" : "affaires_illisibles" });
  }
}
