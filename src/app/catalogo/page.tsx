"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Battery, Check, FileBadge, Gavel, Leaf, PackageSearch, RefreshCw, ShoppingCart } from "lucide-react";
import { formatCOP, formatNumber, normalizeProduct, passportPath, supabase } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";
import BatteryBar from "@/components/BatteryBar";
import ConditionBadge from "@/components/ConditionBadge";
import ConfigNotice from "@/components/ConfigNotice";
import type { Product, SaleType } from "@/types";

type Filter = "todos" | SaleType;

const FILTERS: { value: Filter; label: string }[] = [
  { value: "todos", label: "Todos" },
  { value: "directa", label: "Compra Directa" },
  { value: "subasta", label: "Subastas B2B" },
];

function isFilter(value: string | null): value is Filter {
  return value === "todos" || value === "directa" || value === "subasta";
}

function ProductCard({ product }: { product: Product }) {
  const { addToCart, cart } = useStore();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const isAuction = product.sale_type === "subasta";
  const inCart = cart.some((item) => item.id === product.id);

  const onAction = () => {
    if (isAuction) {
      router.push(`/producto/${product.id}#pujar`);
      return;
    }
    addToCart(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:shadow-md">
      <Link href={`/producto/${product.id}`} className="relative block aspect-[4/3] bg-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${
            isAuction
              ? "border-amber-200 bg-amber-50 text-amber-700"
              : "border-gray-200 bg-white text-gray-700"
          }`}
        >
          {isAuction ? <Gavel className="h-3.5 w-3.5" /> : <ShoppingCart className="h-3.5 w-3.5" />}
          {isAuction ? "Subasta B2B" : "Compra directa"}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{product.category}</p>
          <ConditionBadge grade={product.condition_grade} size="sm" />
        </div>
        <h2 className="mt-1 line-clamp-2 text-base font-semibold text-gray-900">{product.name}</h2>

        <p className="mt-3 text-xl font-bold text-gray-900">
          {formatCOP(product.price)}
          {isAuction && <span className="ml-1 text-xs font-medium text-amber-600">puja actual</span>}
        </p>

        <div className="mt-4 space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-gray-600">
                <Battery className="h-3.5 w-3.5" /> Batería
              </span>
              <span className="font-semibold text-gray-900">
                {product.battery_details ? `${product.battery_health} %` : "No aplica"}
              </span>
            </div>
            {product.battery_details ? (
              <BatteryBar value={product.battery_health} />
            ) : (
              <div className="h-1.5 w-full rounded-full bg-gray-100" />
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <Leaf className="h-3.5 w-3.5" /> {formatNumber(product.co2_saved_kg)} kg CO₂ evitados
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 pt-1">
          <Link
            href={passportPath(product.id)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <FileBadge className="h-4 w-4 text-emerald-600" /> Pasaporte DPP
          </Link>
          <button
            type="button"
            onClick={onAction}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-semibold text-white transition ${
              isAuction ? "bg-amber-600 hover:bg-amber-700" : "bg-gray-900 hover:bg-gray-800"
            }`}
          >
            {isAuction ? (
              <>
                <Gavel className="h-4 w-4" /> Pujar
              </>
            ) : added ? (
              <>
                <Check className="h-4 w-4" /> Agregado
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" /> {inCart ? "Agregar otro" : "Agregar"}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

function CatalogSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="aspect-[4/3] animate-pulse bg-gray-100" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-1/3 animate-pulse rounded bg-gray-100" />
            <div className="h-4 w-3/4 animate-pulse rounded bg-gray-100" />
            <div className="h-6 w-1/2 animate-pulse rounded bg-gray-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Catalogo() {
  const router = useRouter();
  const params = useSearchParams();
  const urlFilter = params.get("modalidad");
  const filter: Filter = isFilter(urlFilter) ? urlFilter : "todos";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error: dbError } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: true });
    if (dbError) {
      setError("No pudimos cargar el catálogo. Intenta de nuevo en unos segundos.");
      setProducts([]);
    } else {
      setProducts((data ?? []).map((row) => normalizeProduct(row as Product)));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const visible = useMemo(
    () => (filter === "todos" ? products : products.filter((p) => p.sale_type === filter)),
    [products, filter],
  );

  const counts = useMemo(
    () => ({
      todos: products.length,
      directa: products.filter((p) => p.sale_type === "directa").length,
      subasta: products.filter((p) => p.sale_type === "subasta").length,
    }),
    [products],
  );

  const setFilter = (value: Filter) => {
    router.replace(value === "todos" ? "/catalogo" : `/catalogo?modalidad=${value}`, { scroll: false });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <ConfigNotice />
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Catálogo de equipos</h1>
          <p className="mt-2 text-gray-600">
            Tecnología corporativa reacondicionada, auditada y con Pasaporte Digital del Producto.
          </p>
        </div>
        <div className="inline-flex w-full rounded-xl border border-gray-200 bg-white p-1 md:w-auto" role="tablist">
          {FILTERS.map(({ value, label }) => {
            const active = filter === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(value)}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition md:flex-none ${
                  active
                    ? value === "subasta"
                      ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                      : "bg-gray-900 text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                {label}
                {!loading && <span className="ml-1.5 text-xs opacity-70">({counts[value]})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {filter === "subasta" && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Las subastas B2B muestran la puja más alta vigente. Para pujar debes iniciar sesión y ofrecer un
          monto mayor al precio actual.
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <CatalogSkeleton />
        ) : error ? (
          <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <p className="text-gray-700">{error}</p>
            <button
              type="button"
              onClick={load}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-gray-800"
            >
              <RefreshCw className="h-4 w-4" /> Reintentar
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <PackageSearch className="h-10 w-10 text-gray-400" />
            <p className="mt-3 font-medium text-gray-900">No hay equipos en esta modalidad por ahora.</p>
            <p className="mt-1 text-sm text-gray-500">Vuelve pronto: publicamos nuevos lotes cada semana.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function CatalogoPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <CatalogSkeleton />
        </div>
      }
    >
      <Catalogo />
    </Suspense>
  );
}
