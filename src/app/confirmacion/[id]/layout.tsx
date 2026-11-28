import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Confirmación y Certificado ESG",
  description: "Comprobante de compra y Certificado de Impacto Ambiental (ESG) de ReTech Circular.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
