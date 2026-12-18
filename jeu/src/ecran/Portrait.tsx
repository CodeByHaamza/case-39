"use client";
/* Quatre petites images deja compressees, empilees : next/image n'y gagnerait rien. */
/* eslint-disable @next/next/no-img-element */
/** Un visage : a calme, b les yeux fermes, d trouble, et les memes la bouche ouverte (c, bc, dc) pour quand il parle. */
import { useEffect, useState } from "react";
import type { Humeur } from "../moteur/dialogue";
import { enGrand } from "./cadres";
import styles from "./scene.module.css";

/** Les images de la maquette s'appellent par une lettre. */
const LETTRE: Record<string, string> = {
  clara: "c",
  victor: "v",
  miles: "m",
  sam: "s",
  arthur: "a",
  inspecteur: "i",
  gus: "g",
  nora: "n",
  otis: "o",
  jo: "j",
  finch: "f",
  diner: "w",
  erik: "e",
  rose: "r",
  ingrid: "d",
  gunnar: "u",
  nils: "l",
  cuisine: "p",
};

type Etat = "a" | "b" | "d" | "c" | "bc" | "dc";
const OUVERTE: Record<Humeur, Etat> = { a: "c", b: "bc", d: "dc" };

export const visage = (qui: string, e: Etat) => `/img/p-${LETTRE[qui]}-${e}.webp`;

interface Props {
  qui: string;
  humeur: Humeur;
  parle: boolean;
  calme: boolean;
  className?: string;
}

export function Portrait({ qui, humeur, parle, calme, className }: Props) {
  const [tic, setTic] = useState(0);
  const [cligne, setCligne] = useState(false);

  useEffect(() => {
    if (calme || !parle) return;
    const id = setInterval(() => setTic((n) => n + 1), 110);
    return () => clearInterval(id);
  }, [calme, parle]);

  useEffect(() => {
    if (calme || parle) return;
    let id: ReturnType<typeof setTimeout>;
    const attendre = () => {
      id = setTimeout(
        () => {
          setCligne(true);
          id = setTimeout(() => {
            setCligne(false);
            attendre();
          }, 130);
        },
        1900 + Math.random() * 2600,
      );
    };
    attendre();
    return () => {
      clearTimeout(id);
      setCligne(false);
    };
  }, [calme, parle]);

  let montre: Etat = humeur;
  // La bouche bouge tant qu'il parle, sans chercher a suivre les lettres.
  if (!calme && parle) montre = tic % 2 ? OUVERTE[humeur] : humeur;
  else if (!calme && !parle && cligne) montre = "b";

  return (
    <div className={`${styles.portrait} ${className ?? ""}`} style={enGrand(qui)} data-qui={qui} data-humeur={humeur} aria-hidden="true">
      {(["a", "b", "d", "c", "bc", "dc"] as const).map((e) => (
        <img key={e} src={visage(qui, e)} alt="" data-montre={e === montre} />
      ))}
    </div>
  );
}
