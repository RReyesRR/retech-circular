import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Finalizar compra",
  description: "Checkout seguro de ReTech Circular: envío nacional asegurado o recogida en Cartagena, pago con tarjeta o transferencia PSE.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
