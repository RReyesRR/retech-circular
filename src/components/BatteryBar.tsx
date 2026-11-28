interface BatteryBarProps {
  value: number;
  size?: "sm" | "md";
}

/** Barra de salud de batería con acento esmeralda (ámbar si está por debajo del 80 %). */
export default function BatteryBar({ value, size = "sm" }: BatteryBarProps) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  const good = pct >= 80;
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-gray-100 ${size === "md" ? "h-3" : "h-1.5"}`}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Salud de batería ${pct} %`}
    >
      <div
        className={`h-full rounded-full ${good ? "bg-emerald-600" : "bg-amber-500"}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
