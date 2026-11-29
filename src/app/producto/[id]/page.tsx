"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Battery,
  Check,
  Clock,
  FileBadge,
  Gavel,
  Leaf,
  ListChecks,
  Loader2,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import {
  formatCOP,
  formatNumber,
  isSupabaseConfigured,
  normalizeProduct,
  passportPath,
  supabase,
} from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";
import { getGrade } from "@/config/grades";
import BatteryBar from "@/components/BatteryBar";
import ConditionBadge from "@/components/ConditionBadge";
import ConfigNotice from "@/components/ConfigNotice";
import DigitalPassport from "@/components/product/DigitalPassport";
import SpecSheet from "@/components/product/SpecSheet";
import type { Product } from "@/types";

type Tab = "ficha" | "pasaporte";

const POLL_MS = 15000;

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="aspect-[4/3] animate-pulse rounded-2xl bg-gray-100" />
        <div className="h-6 w-2/3 animate-pulse rounded bg-gray-100" />
        <div className="h-20 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="h-[520px] animate-pulse rounded-2xl bg-gray-100" />
    </div>
  );
}

function BidForm({ product, onUpdated }: { product: Product; onUpdated: (p: Product) => void }) {
  const { user, authLoading } = useStore();
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const numeric = Number(amount.replace(/\D/g, ""));

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!user) {
      setError("Debes iniciar sesión para pujar.");
      return;
    }
    if (!numeric || Number.isNaN(numeric)) {
      setError("Ingresa un monto válido en pesos colombianos.");
      return;
    }
    if (numeric <= product.price) {
      setError(`Tu oferta debe ser estrictamente mayor a ${formatCOP(product.price)}.`);
      return;
    }

    setLoading(true);
    try {
      // Actualización condicional: solo se aplica si el precio vigente sigue siendo menor a la oferta,
      // evitando que dos pujas simultáneas se sobrescriban.
      const { data, error: dbError } = await supabase
        .from("products")
        .update({ price: numeric })
        .eq("id", product.id)
        .eq("sale_type", "subasta")
        .lt("price", numeric)
        .select("*");
      if (dbError) throw dbError;

      if (!data || data.length === 0) {
        const { data: fresh } = await supabase.from("products").select("*").eq("id", product.id).maybeSingle();
        if (fresh) onUpdated(normalizeProduct(fresh as Product));
        setError("Otra empresa pujó primero con un monto igual o mayor. Revisa el precio actualizado.");
        return;
      }

      onUpdated(normalizeProduct(data[0] as Product));
      setAmount("");
      setSuccess(`¡Puja registrada! Ahora lideras la subasta con ${formatCOP(numeric)}.`);
    } catch (err) {
      setError(
        `No se pudo registrar la puja: ${err instanceof Error ? err.message : "error desconocido"}.`,
      );
    } finally {
      setLoading(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <div id="pujar" className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
          <Gavel className="h-4 w-4" /> Inicia sesión para participar en la subasta
        </p>
        <p className="mt-1 text-sm text-amber-800/80">Las pujas requieren una cuenta verificada.</p>
        <div className="mt-4 flex gap-2">
          <Link
            href={`/login?next=/producto/${product.id}`}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Ingresar
          </Link>
          <Link
            href={`/registro?tipo=B2B_Empresa&next=/producto/${product.id}`}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-900 hover:bg-gray-50"
          >
            Registrar empresa
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form id="pujar" onSubmit={onSubmit} noValidate className="rounded-xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold text-amber-800">
          <Gavel className="h-4 w-4" /> Puja en vivo
        </p>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" /> Actualizando en tiempo real
        </span>
      </div>
      <label htmlFor="bid" className="mt-4 block text-sm text-gray-700">
        Tu oferta (COP) — debe superar {formatCOP(product.price)}
      </label>
      <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
        <input
          id="bid"
          inputMode="numeric"
          value={numeric ? new Intl.NumberFormat("es-CO").format(numeric) : ""}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={new Intl.NumberFormat("es-CO").format(product.price + 50000)}
          className="w-full flex-1 rounded-lg border border-amber-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
        />
        <button
          type="submit"
          disabled={loading || authLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Gavel className="h-4 w-4" />}
          Pujar
        </button>
      </div>
      {error && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-3 text-sm font-medium text-emerald-700" role="status">
          {success}
        </p>
      )}
    </form>
  );
}

export default function ProductoPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { addToCart, cart } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState("");
  const [added, setAdded] = useState(false);
  const [tab, setTab] = useState<Tab>("ficha");
  const [scrollPending, setScrollPending] = useState(false);

  const fetchProduct = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      const { data, error: dbError } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
      if (dbError) {
        // Un UUID mal formado también genera error en Postgres: se trata como no encontrado.
        if (dbError.code === "22P02") setNotFound(true);
        else if (!silent) setError("No pudimos cargar este equipo. Intenta de nuevo.");
      } else if (!data) {
        setNotFound(true);
      } else {
        setProduct(normalizeProduct(data as Product));
        setNotFound(false);
      }
      if (!silent) setLoading(false);
    },
    [id],
  );

  useEffect(() => {
    // El QR siempre apunta a la vista de pasaporte de este producto.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQrUrl(`${window.location.origin}${passportPath(id)}`);
    const params = new URLSearchParams(window.location.search);
    if (params.get("vista") === "pasaporte" || window.location.hash === "#pasaporte") {
      setTab("pasaporte");
      setScrollPending(true);
    }
    fetchProduct();
  }, [fetchProduct, id]);

  // Al llegar desde el QR, desplaza la vista al pasaporte una vez cargado el producto.
  useEffect(() => {
    if (!scrollPending || !product) return;
    const el = document.getElementById("detalles");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScrollPending(false);
  }, [scrollPending, product]);

  const openTab = (next: Tab, scroll = false) => {
    setTab(next);
    const url = next === "pasaporte" ? passportPath(id) : `/producto/${id}`;
    window.history.replaceState(null, "", url);
    if (scroll) setScrollPending(true);
  };

  // Puja en vivo: suscripción Realtime a cambios del producto + sondeo de respaldo.
  const isAuction = product?.sale_type === "subasta";
  useEffect(() => {
    if (!isAuction || !isSupabaseConfigured) return;
    const channel = supabase
      .channel(`producto-${id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "products", filter: `id=eq.${id}` },
        (payload) => setProduct(normalizeProduct(payload.new as Product)),
      )
      .subscribe();
    const interval = window.setInterval(() => fetchProduct(true), POLL_MS);
    return () => {
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [isAuction, id, fetchProduct]);

  const inCart = product ? cart.some((item) => item.id === product.id) : false;

  const onAdd = () => {
    if (!product) return;
    addToCart(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <ConfigNotice />
      <Link
        href="/catalogo"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" /> Volver al catálogo
      </Link>

      {loading ? (
        <DetailSkeleton />
      ) : notFound ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
          <p className="text-lg font-semibold text-gray-900">Este equipo no existe o ya fue retirado.</p>
          <Link href="/catalogo" className="mt-4 inline-block text-sm font-semibold text-gray-900 underline">
            Ver equipos disponibles
          </Link>
        </div>
      ) : error || !product ? (
        <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
          <p className="text-gray-700">{error}</p>
          <button
            type="button"
            onClick={() => fetchProduct()}
            className="mt-4 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-2">
          {/* Columna izquierda */}
          <section>
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={product.image_url} alt={product.name} className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-600">
                {product.category}
              </span>
              <ConditionBadge grade={product.condition_grade} />
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                  isAuction ? "border-amber-200 bg-amber-50 text-amber-700" : "border-sky-200 bg-sky-50 text-sky-700"
                }`}
              >
                {isAuction ? <Gavel className="h-3.5 w-3.5" /> : <ShoppingCart className="h-3.5 w-3.5" />}
                {isAuction ? "Subasta B2B" : "Compra directa"}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">{product.name}</h1>
            <p className="mt-3 leading-relaxed text-gray-600">{product.description}</p>

            <div className="mt-6 rounded-xl border border-gray-200 bg-white p-5">
              <p className="text-sm text-gray-500">{isAuction ? "Puja más alta actual" : "Precio"}</p>
              <p className="mt-1 text-3xl font-bold text-gray-900">{formatCOP(product.price)}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Garantía de {product.warranty_months} meses · IVA incluido
              </p>

              <div className="mt-5">
                {isAuction ? (
                  <BidForm product={product} onUpdated={setProduct} />
                ) : (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={onAdd}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800"
                    >
                      {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                      {added ? "Agregado al carrito" : "Agregar al carrito"}
                    </button>
                    {inCart && (
                      <Link
                        href="/checkout"
                        className="inline-flex items-center justify-center rounded-lg border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50"
                      >
                        Ir al checkout
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Columna derecha: resumen del pasaporte */}
          <aside className="rounded-2xl border border-gray-200 bg-white shadow-sm lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-6 py-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Resumen certificado</p>
                <h2 className="text-lg font-bold text-gray-900">Pasaporte Digital del Producto</h2>
              </div>
              <FileBadge className="h-6 w-6 text-emerald-600" />
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-gray-700">Estado</span>
                  <ConditionBadge grade={product.condition_grade} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-gray-600">
                  {getGrade(product.condition_grade).definition}
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="inline-flex items-center gap-2 font-medium text-gray-700">
                    <Battery className="h-4 w-4 text-emerald-600" /> Salud de batería
                  </span>
                  <span className="font-bold text-gray-900">
                    {product.battery_details ? `${product.battery_health} %` : "No aplica"}
                  </span>
                </div>
                {product.battery_details && <BatteryBar value={product.battery_health} size="md" />}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <p className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock className="h-3.5 w-3.5" /> Horas de uso
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">{formatNumber(product.usage_hours)} h</p>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="flex items-center gap-1.5 text-xs text-emerald-700">
                    <Leaf className="h-3.5 w-3.5" /> CO₂ evitado
                  </p>
                  <p className="mt-1 text-xl font-bold text-emerald-700">{formatNumber(product.co2_saved_kg)} kg</p>
                </div>
              </div>

              <ul className="space-y-1.5 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" />
                  {product.refurbishment_history.length} etapas de reacondicionamiento registradas
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" />
                  {product.parts_replaced.length > 0
                    ? `${product.parts_replaced.length} piezas reemplazadas y documentadas`
                    : "Componentes 100 % originales"}
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" />
                  {product.data_wipe ? "Borrado de datos certificado" : "Sin almacenamiento de datos"}
                </li>
              </ul>

              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => openTab("pasaporte", true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <FileBadge className="h-4 w-4" /> Ver pasaporte completo
                </button>
                <button
                  type="button"
                  onClick={() => openTab("ficha", true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-900 transition hover:bg-gray-50"
                >
                  <ListChecks className="h-4 w-4" /> Ficha técnica
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {product && !loading && !notFound && (
        <section id="detalles" className="mt-12 scroll-mt-24">
          <div role="tablist" aria-label="Detalles del equipo" className="flex gap-1 rounded-xl border border-gray-200 bg-gray-50 p-1 sm:inline-flex">
            {(
              [
                { id: "ficha", label: "Ficha técnica", icon: ListChecks },
                { id: "pasaporte", label: "Pasaporte digital", icon: FileBadge },
              ] as const
            ).map(({ id: tabId, label, icon: Icon }) => {
              const active = tab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls={`panel-${tabId}`}
                  onClick={() => openTab(tabId)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition sm:flex-none ${
                    active ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-emerald-600" : ""}`} /> {label}
                </button>
              );
            })}
          </div>

          <div className="mt-6">
            {tab === "pasaporte" ? (
              <div id="panel-pasaporte" role="tabpanel">
                <div id="pasaporte" />
                <DigitalPassport product={product} qrUrl={qrUrl} />
              </div>
            ) : (
              <div id="panel-ficha" role="tabpanel">
                <SpecSheet product={product} />
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
