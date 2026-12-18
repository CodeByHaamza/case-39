/** Les espaces insecables du francais : sans elles, « 23 h 05 » ou « qui ? » se coupent en fin de ligne. */
const N = "\u00a0";

export const insecables = (s: string): string =>
  s
    .replace(/ ([:;!?»])/g, `${N}$1`)
    .replace(/« /g, `«${N}`)
    .replace(/(\d) h (\d\d)/g, `$1${N}h${N}$2`)
    .replace(/(\d) h\b/g, `$1${N}h`);

/** Applique `f` a tous les textes d'un objet, y compris ceux que rendent ses fonctions. */
export function partout<T>(x: T, f: (s: string) => string): T {
  if (typeof x === "string") return f(x) as T;
  if (typeof x === "function") return ((...args: unknown[]) => partout(x(...args), f)) as T;
  if (Array.isArray(x)) return x.map((y) => partout(y, f)) as T;
  if (typeof x === "object" && x !== null) return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, partout(v, f)])) as T;
  return x;
}
