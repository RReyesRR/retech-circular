import type { ConditionGrade } from "@/types";

/**
 * Escala de categorización del estado de los equipos ReTech Circular.
 * Es una política de la empresa (no datos de catálogo): cada producto en Supabase
 * guarda su grado en `products.condition_grade`.
 */
export interface GradeInfo {
  id: ConditionGrade;
  label: string;
  code: string;
  summary: string;
  definition: string;
  /** Clases Tailwind del distintivo. */
  badge: string;
}

export const CONDITION_GRADES: GradeInfo[] = [
  {
    id: "nuevo",
    label: "Nuevo",
    code: "Sin uso",
    summary: "Nunca usado",
    definition:
      "Equipo sin uso previo, sellado o abierto solo para revisión. Sin ninguna marca, batería al 100 % y accesorios completos.",
    badge: "border-emerald-300 bg-emerald-600 text-white",
  },
  {
    id: "como_nuevo",
    label: "Como nuevo",
    code: "Grado A+",
    summary: "Sin marcas visibles",
    definition:
      "Uso mínimo. Sin rayones ni marcas visibles a simple vista. Funciona al 100 % y la batería conserva 85 % o más de su capacidad.",
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  {
    id: "grado_a",
    label: "Excelente",
    code: "Grado A",
    summary: "Marcas mínimas",
    definition:
      "Marcas de uso mínimas, imperceptibles a 30 cm de distancia. Pantalla sin rayones. Funciona al 100 % y la batería conserva 80 % o más.",
    badge: "border-sky-200 bg-sky-50 text-sky-800",
  },
  {
    id: "grado_b",
    label: "Muy bueno",
    code: "Grado B",
    summary: "Rayones leves",
    definition:
      "Rayones leves o desgaste visible en la carcasa; pantalla sin daños que afecten la imagen. Funciona al 100 % y la batería conserva 75 % o más.",
    badge: "border-amber-200 bg-amber-50 text-amber-800",
  },
  {
    id: "grado_c",
    label: "Correcto",
    code: "Grado C",
    summary: "Desgaste notable",
    definition:
      "Desgaste estético notable (rayones, marcas o pequeños golpes). Funciona al 100 %. Ideal para quien busca el menor precio.",
    badge: "border-gray-300 bg-gray-100 text-gray-800",
  },
];

export function getGrade(id: string | null | undefined): GradeInfo {
  return CONDITION_GRADES.find((g) => g.id === id) ?? CONDITION_GRADES[2];
}
