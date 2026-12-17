import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Case 39",
  description: "A noir investigation game. 1934, it's raining, and a hundred and twenty people heard a dead man play.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
