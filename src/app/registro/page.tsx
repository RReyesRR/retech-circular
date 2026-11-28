"use client";

import Link from "next/link";
import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Briefcase, Building2, GraduationCap, Loader2, UserPlus } from "lucide-react";
import { supabase, translateAuthError } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";
import ConfigNotice from "@/components/ConfigNotice";
import type { ClientType } from "@/types";

const CLIENT_OPTIONS: {
  value: ClientType;
  title: string;
  hint: string;
  icon: typeof GraduationCap;
}[] = [
  { value: "B2C_Estudiante", title: "Estudiante", hint: "10 % de descuento automático", icon: GraduationCap },
  { value: "B2C_Profesional", title: "Profesional", hint: "Independiente o freelance", icon: Briefcase },
  { value: "B2B_Empresa", title: "Empresa B2B", hint: "PYMES y subastas de lotes", icon: Building2 },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isClientType(value: string | null): value is ClientType {
  return value === "B2C_Estudiante" || value === "B2C_Profesional" || value === "B2B_Empresa";
}

function RegistroForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { refreshProfile } = useStore();
  const initialType = params.get("tipo");
  const next = params.get("next");

  const [clientType, setClientType] = useState<ClientType>(
    isClientType(initialType) ? initialType : "B2C_Estudiante",
  );
  const [fullName, setFullName] = useState("");
  const [documentId, setDocumentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [acceptPolicy, setAcceptPolicy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isCompany = clientType === "B2B_Empresa";

  const validate = () => {
    const e: Record<string, string> = {};
    const name = fullName.trim();
    const doc = documentId.trim();
    if (name.length < 3) e.fullName = isCompany ? "Ingresa la razón social." : "Ingresa tu nombre completo.";
    if (isCompany) {
      if (!/^\d{3}\.?\d{3}\.?\d{3}-?\d$/.test(doc) && !/^\d{9,10}$/.test(doc.replace(/[.\-\s]/g, "")))
        e.documentId = "Ingresa un NIT válido (ej. 901.845.320-1).";
    } else if (!/^\d{6,10}$/.test(doc.replace(/[.\s]/g, ""))) {
      e.documentId = "Ingresa una cédula válida (6 a 10 dígitos).";
    }
    if (!EMAIL_RE.test(email.trim())) e.email = "Ingresa un correo electrónico válido.";
    if (password.length < 8) e.password = "La contraseña debe tener al menos 8 caracteres.";
    else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
      e.password = "Usa letras y números en tu contraseña.";
    if (confirm !== password) e.confirm = "Las contraseñas no coinciden.";
    if (!acceptPolicy) e.acceptPolicy = "Debes autorizar el tratamiento de tus datos personales.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setServerError(null);
    setInfo(null);
    if (!validate()) return;

    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const cleanDoc = documentId.trim();

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName, client_type: clientType, document_id: cleanDoc },
          emailRedirectTo: typeof window !== "undefined" ? `${window.location.origin}/catalogo` : undefined,
        },
      });
      if (error) throw error;
      if (!data.user) throw new Error("No fue posible crear la cuenta.");
      if (data.user.identities && data.user.identities.length === 0) {
        throw new Error("User already registered");
      }

      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        full_name: cleanName,
        email: cleanEmail,
        client_type: clientType,
        document_id: cleanDoc,
      });
      if (profileError) throw new Error(`No se pudo guardar el perfil: ${profileError.message}`);

      if (!data.session) {
        setInfo(
          "Cuenta creada. Te enviamos un correo para confirmar tu dirección; después podrás iniciar sesión.",
        );
        return;
      }

      await refreshProfile();
      router.push(next && next.startsWith("/") ? next : "/catalogo");
    } catch (err) {
      setServerError(translateAuthError(err instanceof Error ? err.message : String(err)));
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = (name: string) =>
    `mt-1.5 block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:ring-2 ${
      errors[name]
        ? "border-red-300 focus:border-red-400 focus:ring-red-100"
        : "border-gray-200 focus:border-gray-400 focus:ring-gray-100"
    }`;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <ConfigNotice />
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-900 text-white">
            <UserPlus className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Crea tu cuenta</h1>
            <p className="text-sm text-gray-500">Compra, puja y recibe tu Certificado ESG.</p>
          </div>
        </div>

        <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
          <fieldset>
            <legend className="text-sm font-medium text-gray-900">Tipo de cliente</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {CLIENT_OPTIONS.map(({ value, title, hint, icon: Icon }) => {
                const selected = clientType === value;
                return (
                  <label
                    key={value}
                    className={`flex cursor-pointer flex-col rounded-xl border p-4 transition ${
                      selected
                        ? value === "B2B_Empresa"
                          ? "border-sky-300 bg-sky-50 ring-2 ring-sky-100"
                          : "border-emerald-300 bg-emerald-50 ring-2 ring-emerald-100"
                        : "border-gray-200 bg-white hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="client_type"
                      value={value}
                      checked={selected}
                      onChange={() => setClientType(value)}
                      className="sr-only"
                    />
                    <Icon
                      className={`h-5 w-5 ${
                        selected ? (value === "B2B_Empresa" ? "text-sky-700" : "text-emerald-600") : "text-gray-500"
                      }`}
                    />
                    <span className="mt-2 text-sm font-semibold text-gray-900">{title}</span>
                    <span className="text-xs text-gray-500">{hint}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className="text-sm font-medium text-gray-900">
                {isCompany ? "Razón social" : "Nombre completo"}
              </label>
              <input
                id="fullName"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={fieldClass("fullName")}
                placeholder={isCompany ? "Ej. Soluciones Andinas S.A.S." : "Ej. María Fernanda Pérez"}
                autoComplete={isCompany ? "organization" : "name"}
              />
              {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
            </div>
            <div>
              <label htmlFor="documentId" className="text-sm font-medium text-gray-900">
                {isCompany ? "NIT" : "Cédula de ciudadanía"}
              </label>
              <input
                id="documentId"
                value={documentId}
                onChange={(e) => setDocumentId(e.target.value)}
                className={fieldClass("documentId")}
                placeholder={isCompany ? "900.000.000-0" : "1047000000"}
                inputMode={isCompany ? "text" : "numeric"}
              />
              {errors.documentId && <p className="mt-1 text-xs text-red-600">{errors.documentId}</p>}
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium text-gray-900">
                Correo electrónico
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={fieldClass("email")}
                placeholder="tucorreo@ejemplo.com"
                autoComplete="email"
              />
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="password" className="text-sm font-medium text-gray-900">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={fieldClass("password")}
                placeholder="Mínimo 8 caracteres"
                autoComplete="new-password"
              />
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>
            <div>
              <label htmlFor="confirm" className="text-sm font-medium text-gray-900">
                Confirmar contraseña
              </label>
              <input
                id="confirm"
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={fieldClass("confirm")}
                autoComplete="new-password"
              />
              {errors.confirm && <p className="mt-1 text-xs text-red-600">{errors.confirm}</p>}
            </div>
          </div>

          <div>
            <label className="flex items-start gap-3 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={acceptPolicy}
                onChange={(e) => setAcceptPolicy(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-gray-900"
              />
              <span>
                Autorizo el tratamiento de mis datos personales conforme a la{" "}
                <Link href="/politica-datos" className="font-medium text-gray-900 underline underline-offset-2">
                  Política de Tratamiento de Datos
                </Link>{" "}
                (Ley 1581 de 2012) y acepto los{" "}
                <Link href="/terminos" className="font-medium text-gray-900 underline underline-offset-2">
                  Términos y Condiciones
                </Link>
                .
              </span>
            </label>
            {errors.acceptPolicy && <p className="mt-1 text-xs text-red-600">{errors.acceptPolicy}</p>}
          </div>

          {serverError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {serverError}
            </div>
          )}
          {info && (
            <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800" role="status">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {loading ? "Creando cuenta..." : "Crear cuenta"}
          </button>

          <p className="text-center text-sm text-gray-600">
            ¿Ya tienes cuenta?{" "}
            <Link
              href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
              className="font-semibold text-gray-900 hover:underline"
            >
              Inicia sesión
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function RegistroPage() {
  return (
    <Suspense fallback={<div className="mx-auto h-96 max-w-2xl px-4 py-12" />}>
      <RegistroForm />
    </Suspense>
  );
}
