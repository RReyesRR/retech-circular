import { QRCodeSVG } from "qrcode.react";
import {
  BadgeCheck,
  Battery,
  BatteryWarning,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Cpu,
  Eraser,
  Factory,
  HardDrive,
  Leaf,
  type LucideIcon,
  MapPin,
  PackageCheck,
  Recycle,
  RefreshCw,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  UserCheck,
  Wrench,
  XCircle,
} from "lucide-react";
import { CONDITION_GRADES, getGrade } from "@/config/grades";
import { formatNumber, formatShortDate } from "@/lib/supabase";
import BatteryBar from "@/components/BatteryBar";
import ConditionBadge from "@/components/ConditionBadge";
import type { Product } from "@/types";

const STAGES: Record<string, { label: string; icon: LucideIcon }> = {
  recepcion: { label: "Recepción", icon: PackageCheck },
  diagnostico: { label: "Diagnóstico", icon: Stethoscope },
  borrado: { label: "Borrado de datos", icon: Eraser },
  reparacion: { label: "Reparación", icon: Wrench },
  limpieza: { label: "Mantenimiento", icon: Sparkles },
  actualizacion: { label: "Software", icon: RefreshCw },
  pruebas: { label: "Pruebas y certificación", icon: ClipboardCheck },
};

/** Specs clave que se muestran como resumen en el pasaporte. */
const KEY_SPECS = ["RAM", "Almacenamiento", "Pantalla", "Tamaño", "Resolución", "Sistema operativo"];

function Section({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
      <div className="mb-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-gray-900">
          <Icon className="h-5 w-5 text-emerald-600" /> {title}
        </h3>
        {subtitle && <p className="mt-1 text-sm text-gray-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function Stat({ icon: Icon, label, value, tone = "gray" }: { icon: LucideIcon; label: string; value: string; tone?: "gray" | "emerald" }) {
  const emerald = tone === "emerald";
  return (
    <div className={`rounded-xl border p-4 ${emerald ? "border-emerald-200 bg-emerald-50" : "border-gray-200 bg-gray-50"}`}>
      <p className={`flex items-center gap-1.5 text-xs ${emerald ? "text-emerald-700" : "text-gray-500"}`}>
        <Icon className="h-3.5 w-3.5" /> {label}
      </p>
      <p className={`mt-1 text-xl font-bold ${emerald ? "text-emerald-700" : "text-gray-900"}`}>{value}</p>
    </div>
  );
}

/** Pasaporte Digital del Producto (DPP): hoja de vida completa del equipo reacondicionado. */
export default function DigitalPassport({ product, qrUrl }: { product: Product; qrUrl: string }) {
  const grade = getGrade(product.condition_grade);
  const battery = product.battery_details;
  const wipe = product.data_wipe;
  const passed = product.quality_tests.filter((t) => t.result === "aprobado").length;
  const keySpecs = product.specs
    .flatMap((g) => g.items.map((item) => ({ ...item, group: g.group })))
    .filter((item) => KEY_SPECS.includes(item.label))
    .slice(0, 6);
  const cpu = product.specs.find((g) => g.group === "Procesador")?.items.find((i) => i.label === "Modelo");

  return (
    <div className="space-y-5">
      {/* Encabezado del pasaporte */}
      <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white">
        <div className="flex flex-col gap-6 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-emerald-700">
              <BadgeCheck className="h-4 w-4" /> Pasaporte verificado por ReTech Circular
            </p>
            <h2 className="mt-2 text-xl font-bold text-gray-900 sm:text-2xl">
              {[product.brand, product.model].filter(Boolean).join(" ") || product.name}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ConditionBadge grade={product.condition_grade} />
              {product.manufacture_year && (
                <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-600">
                  <Factory className="h-3.5 w-3.5" /> Fabricado en {product.manufacture_year}
                </span>
              )}
              {product.refurbished_at && (
                <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-600">
                  <CalendarCheck className="h-3.5 w-3.5" /> Certificado el {formatShortDate(product.refurbished_at)}
                </span>
              )}
            </div>
            <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {product.serial_number && (
                <div>
                  <dt className="text-xs text-gray-500">Número de serie</dt>
                  <dd className="break-words font-mono text-xs text-gray-900">{product.serial_number}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-gray-500">ID del pasaporte</dt>
                <dd className="break-all font-mono text-xs text-gray-900">{product.id}</dd>
              </div>
              {product.origin && (
                <div>
                  <dt className="flex items-center gap-1 text-xs text-gray-500">
                    <MapPin className="h-3 w-3" /> Procedencia
                  </dt>
                  <dd className="text-gray-900">{product.origin}</dd>
                </div>
              )}
              {product.technician && (
                <div>
                  <dt className="flex items-center gap-1 text-xs text-gray-500">
                    <UserCheck className="h-3 w-3" /> Técnico responsable
                  </dt>
                  <dd className="text-gray-900">{product.technician}</dd>
                </div>
              )}
            </dl>
          </div>
          <div className="flex shrink-0 flex-col items-center gap-2 self-center rounded-xl border border-gray-200 bg-white p-3">
            {qrUrl ? (
              <QRCodeSVG value={qrUrl} size={132} level="M" fgColor="#111827" />
            ) : (
              <div className="h-[132px] w-[132px] animate-pulse bg-gray-100" />
            )}
            <p className="text-center text-[11px] leading-tight text-gray-500">
              Escanea para abrir
              <br />
              este pasaporte
            </p>
          </div>
        </div>
      </div>

      {/* Indicadores principales */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          icon={battery ? Battery : BatteryWarning}
          label="Salud de batería"
          value={battery ? `${product.battery_health} %` : "No aplica"}
        />
        <Stat icon={Clock} label="Horas de uso certificadas" value={`${formatNumber(product.usage_hours)} h`} />
        <Stat icon={ClipboardCheck} label="Pruebas aprobadas" value={`${passed}/${product.quality_tests.length}`} />
        <Stat icon={ShieldCheck} label="Garantía ReTech" value={`${product.warranty_months} meses`} tone="emerald" />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Estado y grado */}
        <Section icon={ScanSearch} title="Estado del equipo" subtitle="Categorización estética y funcional de ReTech Circular">
          <ol className="space-y-2">
            {CONDITION_GRADES.map((g) => {
              const active = g.id === grade.id;
              return (
                <li
                  key={g.id}
                  className={`rounded-xl border p-3 text-sm ${
                    active ? "border-emerald-300 bg-emerald-50 ring-1 ring-emerald-200" : "border-gray-200 bg-white opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-gray-900">
                      {g.label} <span className="font-medium text-gray-500">· {g.code}</span>
                    </span>
                    {active && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> Este equipo
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-gray-600">{g.definition}</p>
                </li>
              );
            })}
          </ol>
          {product.cosmetic_notes && (
            <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Observaciones estéticas</p>
              <p className="mt-1 text-sm leading-relaxed text-gray-700">{product.cosmetic_notes}</p>
            </div>
          )}
        </Section>

        <div className="space-y-5">
          {/* Batería */}
          <Section icon={Battery} title="Batería">
            {battery ? (
              <div className="space-y-4">
                <div>
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-700">Capacidad restante</span>
                    <span className="font-bold text-gray-900">{product.battery_health} %</span>
                  </div>
                  <BatteryBar value={product.battery_health} size="md" />
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-gray-50 p-3">
                    <dt className="text-xs text-gray-500">Capacidad de diseño</dt>
                    <dd className="font-semibold text-gray-900">{formatNumber(battery.design_capacity_wh)} Wh</dd>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3">
                    <dt className="text-xs text-gray-500">Carga completa actual</dt>
                    <dd className="font-semibold text-gray-900">{formatNumber(battery.full_charge_capacity_wh)} Wh</dd>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3">
                    <dt className="text-xs text-gray-500">Ciclos de carga</dt>
                    <dd className="font-semibold text-gray-900">{formatNumber(battery.cycles)}</dd>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3">
                    <dt className="text-xs text-gray-500">¿Reemplazada?</dt>
                    <dd className="font-semibold text-gray-900">{battery.replaced ? "Sí" : "No, original"}</dd>
                  </div>
                </dl>
                <p className="text-xs leading-relaxed text-gray-500">
                  {battery.type}
                  {battery.notes ? `. ${battery.notes}` : ""}
                </p>
              </div>
            ) : (
              <p className="text-sm text-gray-600">Este equipo no tiene batería: funciona conectado a la corriente.</p>
            )}
          </Section>

          {/* Borrado de datos */}
          <Section icon={HardDrive} title="Certificado de borrado de datos">
            {wipe ? (
              <div className="space-y-3 text-sm">
                <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" /> {wipe.verified ? "Borrado verificado" : "Borrado pendiente de verificación"}
                </p>
                <dl className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-gray-500">Estándar</dt>
                    <dd className="font-medium text-gray-900">{wipe.standard}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">N.º de certificado</dt>
                    <dd className="font-mono text-xs text-gray-900">{wipe.certificate_id}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">Fecha</dt>
                    <dd className="font-medium text-gray-900">{formatShortDate(wipe.date)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-gray-500">Unidades</dt>
                    <dd className="font-medium text-gray-900">{wipe.units}</dd>
                  </div>
                </dl>
                <p className="text-xs leading-relaxed text-gray-600">{wipe.method}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-600">
                No aplica: este equipo no tiene almacenamiento interno de datos del usuario.
              </p>
            )}
          </Section>
        </div>
      </div>

      {/* Historial */}
      <Section
        icon={Wrench}
        title="Historial de reacondicionamiento"
        subtitle="Todo lo que se le hizo al equipo desde que llegó a nuestro punto técnico"
      >
        {product.refurbishment_history.length > 0 ? (
          <ol className="relative space-y-5 border-l border-gray-200 pl-6">
            {product.refurbishment_history.map((event, index) => {
              const stage = STAGES[event.stage] ?? { label: event.stage, icon: CheckCircle2 };
              const Icon = stage.icon;
              return (
                <li key={`${event.date}-${index}`} className="relative">
                  <span className="absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50">
                    <Icon className="h-3.5 w-3.5 text-emerald-700" />
                  </span>
                  <p className="text-xs text-gray-500">
                    {formatShortDate(event.date)} · <span className="font-medium text-gray-600">{stage.label}</span>
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-gray-900">{event.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-gray-600">{event.detail}</p>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="text-sm leading-relaxed text-gray-600">{product.maintenance_log}</p>
        )}
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Piezas */}
        <Section icon={Cpu} title="Piezas reemplazadas">
          {product.parts_replaced.length > 0 ? (
            <ul className="divide-y divide-gray-100">
              {product.parts_replaced.map((part) => (
                <li key={part.part} className="py-3 first:pt-0 last:pb-0 text-sm">
                  <p className="font-semibold text-gray-900">{part.part}</p>
                  <p className="mt-1 text-gray-500">
                    <span className="line-through decoration-gray-300">{part.original}</span>
                  </p>
                  <p className="text-emerald-700">→ {part.replacement}</p>
                  <p className="mt-0.5 text-xs text-gray-500">Motivo: {part.reason}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-600">
              No fue necesario reemplazar piezas: todos los componentes son originales y superaron las pruebas.
            </p>
          )}
        </Section>

        {/* Pruebas */}
        <Section icon={ClipboardCheck} title="Pruebas de control de calidad">
          <ul className="space-y-2">
            {product.quality_tests.map((test) => {
              const ok = test.result === "aprobado";
              return (
                <li key={test.name} className="flex items-start gap-2 text-sm">
                  {ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  )}
                  <span>
                    <span className="font-medium text-gray-900">{test.name}</span>
                    {test.detail && <span className="text-gray-500"> · {test.detail}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </Section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Garantía */}
        <Section icon={ShieldCheck} title="Garantía">
          <p className="text-2xl font-bold text-gray-900">{product.warranty_months} meses</p>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            {product.warranty_terms ?? "Cubre fallas de hardware bajo uso normal."}
          </p>
          <p className="mt-2 text-xs text-gray-500">Respaldada por el Estatuto del Consumidor (Ley 1480 de 2011).</p>
        </Section>

        {/* Impacto ambiental */}
        <Section icon={Leaf} title="Certificado de impacto ambiental">
          <div className="grid grid-cols-2 gap-3">
            <Stat icon={Leaf} label="CO₂ evitado" value={`${formatNumber(product.co2_saved_kg)} kg`} tone="emerald" />
            <Stat
              icon={Recycle}
              label="Residuo electrónico evitado"
              value={product.e_waste_avoided_kg != null ? `${formatNumber(product.e_waste_avoided_kg)} kg` : "—"}
              tone="emerald"
            />
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-500">
            Emisiones que se evitan al no fabricar un equipo nuevo equivalente, y peso de residuos electrónicos que
            no llegan al relleno sanitario gracias a la extensión de su vida útil.
          </p>
        </Section>
      </div>

      {/* Resumen de especificaciones */}
      {(keySpecs.length > 0 || cpu) && (
        <Section icon={Cpu} title="Especificaciones clave" subtitle="La ficha técnica completa está en la otra pestaña">
          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cpu && (
              <div className="rounded-lg bg-gray-50 p-3">
                <dt className="text-xs text-gray-500">Procesador</dt>
                <dd className="text-sm font-medium text-gray-900">{cpu.value}</dd>
              </div>
            )}
            {keySpecs.map((item) => (
              <div key={`${item.group}-${item.label}`} className="rounded-lg bg-gray-50 p-3">
                <dt className="text-xs text-gray-500">{item.label}</dt>
                <dd className="text-sm font-medium text-gray-900">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
    </div>
  );
}
