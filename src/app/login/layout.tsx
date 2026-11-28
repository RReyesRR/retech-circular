import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ingresar",
  description: "Inicia sesión en ReTech Circular para comprar, pujar en subastas B2B y descargar tus certificados ESG.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
