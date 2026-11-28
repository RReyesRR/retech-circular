import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  Gavel,
  GraduationCap,
  Leaf,
  QrCode,
  ShieldCheck,
  Truck,
} from "lucide-react";

const PILLARS = [
  {
    icon: QrCode,
    title: "Pasaporte Digital (DPP)",
    text: "Cada equipo tiene una hoja de vida accesible por código QR: salud real de batería, horas de uso certificadas y la bitácora completa de reacondicionamiento.",
    accent: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    icon: Leaf,
    title: "Certificado de Impacto Ambiental (ESG)",
    text: "Con tu compra recibes un certificado descargable con los kilogramos exactos de CO₂ que evitaste al no fabricar un equipo nuevo. Ideal para reportes de sostenibilidad.",
    accent: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  {
    icon: Gavel,
    title: "Subastas B2B",
    text: "Empresas y PYMES pujan por lotes corporativos auditados, con borrado seguro de datos certificado y precios que se actualizan en vivo.",
    accent: "border-amber-200 bg-amber-50 text-amber-700",
  },
];

const TRUST = [
  { icon: ShieldCheck, label: "Garantía de 6 meses", sub: "Ley 1480 de 2011" },
  { icon: QrCode, label: "Pasaporte Digital", sub: "Trazabilidad por QR" },
  { icon: Truck, label: "Envío a toda Colombia", sub: "O recoge en Cartagena" },
  { icon: Leaf, label: "Certificado ESG", sub: "CO₂ evitado por compra" },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <Leaf className="h-3.5 w-3.5" /> Economía circular hecha en Colombia
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Tecnología corporativa reacondicionada,{" "}
              <span className="text-emerald-600">con historia transparente.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">
              Portátiles, monitores y lotes empresariales auditados por técnicos, con Pasaporte Digital
              del Producto, garantía de 6 meses y hasta un 60&nbsp;% menos de precio que un equipo nuevo.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/catalogo"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                Ver catálogo <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/registro"
                className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-50"
              >
                Crear cuenta gratis
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {TRUST.map(({ icon: Icon, label, sub }) => (
              <div key={label} className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-gray-900 shadow-sm ring-1 ring-gray-200">
                  <Icon className="h-5 w-5" />
                </span>
                <p className="mt-4 text-sm font-semibold text-gray-900">{label}</p>
                <p className="mt-1 text-xs text-gray-500">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Banner universitario */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 ring-1 ring-emerald-200">
              <GraduationCap className="h-6 w-6" />
            </span>
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-emerald-700">
                <BadgePercent className="h-4 w-4" /> Plan Universitario
              </p>
              <h2 className="mt-1 text-xl font-bold text-gray-900 sm:text-2xl">
                10 % de descuento automático para estudiantes
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-gray-600">
                Regístrate con el rol <strong>Estudiante</strong> y el descuento se aplica solo en el
                checkout, sin cupones. Equipos listos para ingeniería, diseño y programación.
              </p>
            </div>
          </div>
          <Link
            href="/registro?tipo=B2C_Estudiante"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            Registrarme como estudiante <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Pilares */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900">
            Compra con la confianza que el mercado usado no ofrece
          </h2>
          <p className="mt-3 text-gray-600">
            Resolvemos las dos dudas más comunes al comprar tecnología usada: la garantía y el estado real
            de las piezas.
          </p>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, text, accent }) => (
            <article key={title} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl border ${accent}`}>
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-gray-900">{title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">{text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* CTA B2B */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-gray-200 bg-white p-8 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">Para empresas y PYMES</p>
            <h2 className="mt-1 text-2xl font-bold text-gray-900">Equipa tu oficina con lotes certificados</h2>
            <p className="mt-2 max-w-2xl text-sm text-gray-600">
              Regístrate con tu NIT como Empresa B2B, participa en subastas de lotes y paga por
              transferencia corporativa o PSE.
            </p>
          </div>
          <Link
            href="/catalogo?modalidad=subasta"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-900 transition hover:bg-gray-50"
          >
            <Gavel className="h-4 w-4 text-amber-600" /> Ver subastas B2B
          </Link>
        </div>
      </section>
    </>
  );
}
