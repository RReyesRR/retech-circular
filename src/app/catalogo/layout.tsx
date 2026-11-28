import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Catálogo de equipos reacondicionados",
  description: "Portátiles, monitores y lotes corporativos reacondicionados con Pasaporte Digital, salud de batería certificada y CO₂ evitado.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
