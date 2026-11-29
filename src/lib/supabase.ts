import { createClient } from "@supabase/supabase-js";
import type { ClientType, Order, Product } from "@/types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Indica si las variables de entorno de Supabase están configuradas. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

/**
 * Cliente único de Supabase para el navegador.
 * Si faltan las variables (por ejemplo durante un build sin `.env`), se usa una URL
 * de marcador para que la compilación no falle; las consultas devolverán un error
 * controlado y la interfaz mostrará el aviso de configuración.
 */
export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : "https://configura-tu-proyecto.supabase.co",
  isSupabaseConfigured ? supabaseAnonKey : "public-anon-key-no-configurada",
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);

const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Formatea un valor en Pesos Colombianos sin decimales (ej. $ 1.350.000). */
export function formatCOP(value: number): string {
  return copFormatter.format(Math.round(Number(value) || 0));
}

const numberFormatter = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });

/** Formatea cantidades (kg de CO2, horas) con separadores colombianos. */
export function formatNumber(value: number): string {
  return numberFormatter.format(Number(value) || 0);
}

/** Formatea una fecha ISO en formato largo colombiano. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "long",
    timeZone: "America/Bogota",
  }).format(new Date(iso));
}

export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  B2C_Estudiante: "Estudiante",
  B2C_Profesional: "Profesional",
  B2B_Empresa: "Empresa B2B",
};

/** Postgres `numeric` puede llegar como texto: se normaliza a número. */
export function normalizeProduct(row: Product): Product {
  return {
    ...row,
    price: Number(row.price),
    battery_health: Number(row.battery_health),
    usage_hours: Number(row.usage_hours),
    co2_saved_kg: Number(row.co2_saved_kg),
    e_waste_avoided_kg: row.e_waste_avoided_kg == null ? null : Number(row.e_waste_avoided_kg),
    warranty_months: Number(row.warranty_months ?? 6),
    condition_grade: row.condition_grade ?? "grado_a",
    specs: Array.isArray(row.specs) ? row.specs : [],
    refurbishment_history: Array.isArray(row.refurbishment_history) ? row.refurbishment_history : [],
    parts_replaced: Array.isArray(row.parts_replaced) ? row.parts_replaced : [],
    quality_tests: Array.isArray(row.quality_tests) ? row.quality_tests : [],
  };
}

/** Formatea una fecha "AAAA-MM-DD" (sin hora) sin desfase de zona horaria. */
export function formatShortDate(value: string): string {
  const [y, m, d] = value.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return value;
  return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d)),
  );
}

/** URL del Pasaporte Digital dentro de la página del producto (destino del QR). */
export function passportPath(id: string): string {
  return `/producto/${id}?vista=pasaporte`;
}

export function normalizeOrder(row: Order): Order {
  return {
    ...row,
    total_amount: Number(row.total_amount),
    total_co2_saved: Number(row.total_co2_saved),
    items: Array.isArray(row.items) ? row.items : [],
  };
}

/** Traduce los mensajes de error más comunes de Supabase Auth al español. */
export function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Correo o contraseña incorrectos.";
  if (m.includes("email not confirmed"))
    return "Debes confirmar tu correo antes de ingresar. Revisa tu bandeja de entrada.";
  if (m.includes("user already registered") || m.includes("already been registered"))
    return "Ya existe una cuenta con este correo. Inicia sesión.";
  if (m.includes("password should be at least"))
    return "La contraseña debe tener al menos 6 caracteres.";
  if (m.includes("unable to validate email") || m.includes("invalid format") || m.includes("email address"))
    return "El correo electrónico no es válido.";
  if (m.includes("rate limit") || m.includes("too many"))
    return "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.";
  if (m.includes("failed to fetch") || m.includes("network"))
    return "No fue posible conectar con el servidor. Verifica tu conexión a internet.";
  return message;
}
