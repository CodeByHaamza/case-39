"use client";
/** Donne le focus a un element quand il arrive, sans faire defiler la page jusqu'a lui. */
import { useEffect, useRef } from "react";

export function useViser<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return ref;
}
