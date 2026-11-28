"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Award, CheckCircle2, Leaf, Loader2, Printer, Recycle, Share2 } from "lucide-react";
import { formatCOP, formatDate, formatNumber, normalizeOrder, supabase } from "@/lib/supabase";
import { SITE } from "@/config/site";
import ConfigNotice from "@/components/ConfigNotice";
import type { Order } from "@/types";

/** Código único de verificación derivado del UUID de la orden. */
function verificationCode(order: Order): string {
  const year = new Date(order.created_at).getFullYear();
  const compact = order.id.replace(/-/g, "").toUpperCase();
  return `RTC-ESG-${year}-${compact.slice(0, 4)}-${compact.slice(4, 8)}-${compact.slice(-4)}`;
}

export default function ConfirmacionPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data, error: dbError }) => {
        if (!active) return;
        if (dbError || !data) setError("No encontramos esta orden. Verifica el enlace.");
        else setOrder(normalizeOrder(data as Order));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ConfigNotice />
        <p className="text-lg font-semibold text-gray-900">{error}</p>
        <Link href="/catalogo" className="mt-4 inline-block text-sm font-semibold text-gray-900 underline">
          Volver al catálogo
        </Link>
      </div>
    );
  }

  const code = verificationCode(order);
  const date = formatDate(order.created_at);
  const shareText = `🌱 Acabo de evitar ${formatNumber(order.total_co2_saved)} kg de CO₂ comprando tecnología reacondicionada en ReTech Circular. Certificado ESG ${code}. ¡Únete a la economía circular! ${window.location.origin}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const shortId = order.id.slice(0, 8).toUpperCase();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 print:max-w-none print:p-0">
      {/* Encabezado */}
      <div className="mb-8 flex flex-col items-center text-center print:hidden">
        <CheckCircle2 className="h-14 w-14 text-emerald-600" />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-gray-900">¡Gracias por tu compra!</h1>
        <p className="mt-2 text-gray-600">
          Tu orden <span className="font-mono font-semibold text-gray-900">#{shortId}</span> fue registrada
          correctamente.
        </p>
      </div>

      {/* Comprobante */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Comprobante de compra</h2>
            <p className="text-sm text-gray-500">
              {SITE.legalName} · NIT {SITE.nit}
            </p>
          </div>
          <div className="text-sm sm:text-right">
            <p className="text-gray-500">Orden</p>
            <p className="font-mono font-semibold text-gray-900">#{shortId}</p>
            <p className="text-gray-500">{date}</p>
          </div>
        </div>

        <dl className="grid gap-4 py-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">Cliente</dt>
            <dd className="mt-0.5 font-medium text-gray-900">{order.customer_name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-wide text-gray-500">Entrega</dt>
            <dd className="mt-0.5 text-gray-900">{order.delivery_method}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs uppercase tracking-wide text-gray-500">Pago</dt>
            <dd className="mt-0.5 text-gray-900">{order.payment_method}</dd>
          </div>
        </dl>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-y border-gray-200 bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <th className="px-3 py-2 font-medium">Equipo</th>
                <th className="px-3 py-2 text-center font-medium">Cant.</th>
                <th className="px-3 py-2 text-right font-medium">CO₂</th>
                <th className="px-3 py-2 text-right font-medium">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-3 text-gray-900">{item.name}</td>
                  <td className="px-3 py-3 text-center text-gray-600">{item.quantity}</td>
                  <td className="px-3 py-3 text-right text-emerald-700">
                    {formatNumber(item.co2_saved_kg * item.quantity)} kg
                  </td>
                  <td className="px-3 py-3 text-right text-gray-900">{formatCOP(item.price * item.quantity)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex justify-end">
          <div className="w-full max-w-xs space-y-1 text-sm">
            <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
              <span>Total pagado</span>
              <span>{formatCOP(order.total_amount)}</span>
            </div>
            <p className="text-right text-xs text-gray-500">Incluye descuentos y costo de entrega · IVA incluido</p>
          </div>
        </div>
      </section>

      {/* Certificado ESG */}
      <section className="print-break-before mt-10 rounded-2xl border-[6px] border-double border-emerald-600 bg-white p-2 shadow-sm">
        <div className="rounded-xl border border-emerald-200 bg-white px-6 py-10 text-center sm:px-12">
          <div className="flex items-center justify-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-900 text-white">
              <Recycle className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold text-gray-900">
              ReTech <span className="text-emerald-600">Circular</span>
            </span>
          </div>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.25em] text-emerald-700">
            Certificado de Impacto Ambiental (ESG) - ReTech Circular
          </p>
          <h2 className="mt-3 text-2xl font-bold text-gray-900 sm:text-3xl">Reconocimiento a la Economía Circular</h2>

          <p className="mt-8 text-sm text-gray-500">Se otorga el presente certificado a</p>
          <p className="mt-2 border-b border-gray-200 pb-3 text-2xl font-semibold text-gray-900 sm:text-3xl">
            {order.customer_name}
          </p>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-gray-600">
            por adquirir tecnología reacondicionada y extender la vida útil de equipos electrónicos, evitando la
            fabricación de equipos nuevos y la generación de residuos electrónicos (e-waste).
          </p>

          <div className="mx-auto mt-8 inline-flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50 px-10 py-6">
            <Leaf className="h-8 w-8 text-emerald-600" />
            <p className="mt-2 text-4xl font-bold text-emerald-700">{formatNumber(order.total_co2_saved)} kg</p>
            <p className="text-sm font-medium text-emerald-700">de CO₂ equivalente evitados</p>
          </div>

          <div className="mt-10 grid gap-6 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Fecha de emisión</p>
              <p className="mt-1 font-medium text-gray-900">{date}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Código de verificación</p>
              <p className="mt-1 break-all font-mono text-xs font-semibold text-gray-900">{code}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wide text-gray-500">Emitido por</p>
              <p className="mt-1 font-medium text-gray-900">{SITE.legalName}</p>
              <p className="text-xs text-gray-500">NIT {SITE.nit}</p>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-500">
            <Award className="h-4 w-4 text-emerald-600" />
            Cálculo basado en la huella de carbono de manufactura evitada por cada equipo, según su Pasaporte Digital.
          </div>
        </div>
      </section>

      {/* Acciones */}
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          <Printer className="h-4 w-4" /> Imprimir / Guardar PDF
        </button>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700 hover:bg-emerald-100"
        >
          <Share2 className="h-4 w-4" /> Compartir en WhatsApp
        </a>
        <Link
          href="/catalogo"
          className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50"
        >
          Seguir comprando
        </Link>
      </div>
    </div>
  );
}
