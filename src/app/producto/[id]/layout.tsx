import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pasaporte Digital del Producto",
  description: "Hoja de vida técnica del equipo: salud de batería, horas de uso, bitácora de reacondicionamiento y CO₂ evitado.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
