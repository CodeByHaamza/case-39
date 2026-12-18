import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

/** Anton (licence OFL), reduite aux lettres latines : la police des titres et des dialogues. */
const anton = localFont({ src: "../polices/Anton.woff2", variable: "--titre", display: "swap", fallback: ["Impact", "sans-serif"] });

/** Courier Prime (licence OFL) : la machine a ecrire, la meme sur tous les ordinateurs. */
const courier = localFont({
  src: [
    { path: "../polices/CourierPrime-Regular.woff2", weight: "400", style: "normal" },
    { path: "../polices/CourierPrime-Bold.woff2", weight: "700", style: "normal" },
    { path: "../polices/CourierPrime-Italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--texte",
  display: "swap",
  fallback: ["Courier New", "monospace"],
});

export const metadata: Metadata = {
  title: "Case 39",
  description: "A noir investigation game. 1934, it's raining, and a hundred and twenty people heard a dead man play.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${anton.variable} ${courier.variable}`}>
      <body>{children}</body>
    </html>
  );
}
