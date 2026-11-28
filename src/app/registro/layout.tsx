import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Regístrate como estudiante, profesional o empresa B2B y compra tecnología reacondicionada con garantía.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
