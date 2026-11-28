"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";

export const COOKIE_CONSENT_KEY = "retech_cookie_consent_v1";

type Consent = "all" | "technical";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function applyConsent(consent: Consent) {
  window.gtag?.("consent", "update", {
    analytics_storage: consent === "all" ? "granted" : "denied",
  });
}

export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    } catch {
      stored = null;
    }
    if (stored === "all" || stored === "technical") {
      applyConsent(stored);
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVisible(true);
    }
  }, []);

  const choose = (consent: Consent) => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, consent);
    } catch {
      // Sin almacenamiento disponible: se respeta la elección durante la visita.
    }
    applyConsent(consent);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Aviso de cookies"
      className="fixed inset-x-0 bottom-0 z-50 p-4 print:hidden"
    >
      <div className="mx-auto flex max-w-4xl flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-lg sm:flex-row sm:items-center">
        <div className="flex flex-1 gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-700">
            <Cookie className="h-5 w-5" />
          </span>
          <p className="text-sm leading-relaxed text-gray-600">
            Usamos cookies técnicas, necesarias para tu sesión y tu carrito, y cookies analíticas
            (Google Analytics 4) para mejorar la tienda. Puedes aceptar todas o solo las técnicas. Más
            información en nuestra{" "}
            <Link href="/cookies" className="font-medium text-gray-900 underline underline-offset-2">
              Política de Cookies
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => choose("technical")}
            className="rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Solo técnicas
          </button>
          <button
            type="button"
            onClick={() => choose("all")}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            Aceptar todas
          </button>
        </div>
      </div>
    </div>
  );
}
