import { getGrade } from "@/config/grades";

/** Distintivo del grado de estado del equipo (Nuevo, Como nuevo, Grado A, B, C). */
export default function ConditionBadge({ grade, size = "md" }: { grade: string; size?: "sm" | "md" }) {
  const info = getGrade(grade);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border font-semibold ${
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
      } ${info.badge}`}
      title={info.definition}
    >
      {info.label}
      <span className="font-medium opacity-75">· {info.code}</span>
    </span>
  );
}
