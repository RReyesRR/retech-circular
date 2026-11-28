import { AlertTriangle } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase";

/** Aviso visible cuando faltan las variables de entorno de Supabase. */
export default function ConfigNotice() {
  if (isSupabaseConfigured) return null;
  return (
    <div className="mb-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <p>
        La conexión con la base de datos no está configurada. Define{" "}
        <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
        <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> en <code>.env.local</code> o en
        las variables de entorno de Vercel.
      </p>
    </div>
  );
}
