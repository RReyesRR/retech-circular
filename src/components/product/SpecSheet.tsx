import { Cpu } from "lucide-react";
import type { Product } from "@/types";

/** Ficha técnica completa: especificaciones agrupadas (procesador, memoria, pantalla, puertos...). */
export default function SpecSheet({ product }: { product: Product }) {
  const general = [
    { label: "Marca", value: product.brand },
    { label: "Modelo", value: product.model },
    { label: "Año de fabricación", value: product.manufacture_year ? String(product.manufacture_year) : null },
    { label: "Categoría", value: product.category },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  const groups = [{ group: "Información general", items: general }, ...product.specs].filter(
    (g) => g.items.length > 0,
  );

  if (groups.length === 0) {
    return <p className="text-sm text-gray-500">Este equipo aún no tiene ficha técnica detallada.</p>;
  }

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {groups.map((group) => (
        <section key={group.group} className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <h3 className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-900">
            <Cpu className="h-4 w-4 text-emerald-600" /> {group.group}
          </h3>
          <dl className="divide-y divide-gray-100">
            {group.items.map((item) => (
              <div key={item.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 px-4 py-2.5 text-sm">
                <dt className="text-gray-500">{item.label}</dt>
                <dd className="font-medium text-gray-900">{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
