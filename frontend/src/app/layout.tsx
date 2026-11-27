import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

export const metadata: Metadata = {
  title: "ClearCut — Local AI Background Remover",
  description:
    "Remove image backgrounds in seconds with local AI. Transparent PNGs, batch processing, and no cloud uploads.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-stone-50 font-sans text-zinc-900">
        {children}
      </body>
    </html>
  );
}
