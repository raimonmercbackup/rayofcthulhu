import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ray of Cthulhu",
  description: "Una nueva aventura empieza en los confines de lo desconocido.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="dark font-sans">
      <body>{children}</body>
    </html>
  );
}
