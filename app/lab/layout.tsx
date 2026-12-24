import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "./lab.css";

/** Laboratorio interno de fotorrealismo (24-dic-2026). Solo existe en las vistas previas: en producción da 404. */
export const metadata: Metadata = { title: "Laboratorio · Club Wynwood", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#0b1525", viewportFit: "cover" };

export default function LabLayout({ children }: { children: React.ReactNode }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <html lang="es"><body>{children}</body></html>;
}
