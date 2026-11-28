import type { ReactNode } from "react";
import { Scale } from "lucide-react";

interface LegalPageProps {
  title: string;
  law: string;
  updated: string;
  children: ReactNode;
}

/** Contenedor común para las páginas legales. */
export default function LegalPage({ title, law, updated, children }: LegalPageProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium text-gray-600">
          <Scale className="h-3.5 w-3.5" /> {law}
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900">{title}</h1>
        <p className="mt-2 text-sm text-gray-500">Última actualización: {updated}</p>
        <div className="mt-8 space-y-8 text-sm leading-relaxed text-gray-600 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-gray-900 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_p]:mt-3 [&_strong]:text-gray-900 [&_ul]:mt-3 [&_ul]:space-y-1.5">
          {children}
        </div>
      </div>
    </div>
  );
}
