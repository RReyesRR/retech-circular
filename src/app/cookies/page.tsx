import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description:
    "Política de uso de cookies técnicas y analíticas (Google Analytics 4) de ReTech Circular, conforme a la Ley 1581 de 2012.",
};

const COOKIES = [
  {
    name: "sb-*-auth-token",
    type: "Técnica",
    purpose: "Mantiene tu sesión iniciada de forma segura (Supabase Auth).",
    duration: "Hasta cerrar sesión",
  },
  {
    name: "retech_cart_v1",
    type: "Técnica",
    purpose: "Guarda los productos de tu carrito en este navegador (localStorage).",
    duration: "Persistente hasta vaciar el carrito",
  },
  {
    name: "retech_cookie_consent_v1",
    type: "Técnica",
    purpose: "Recuerda tu elección sobre cookies.",
    duration: "Persistente",
  },
  {
    name: "_ga, _ga_*",
    type: "Analítica",
    purpose: "Google Analytics 4: mide visitas y uso del sitio de forma agregada. Solo se activa si aceptas.",
    duration: "Hasta 2 años",
  },
];

export default function CookiesPage() {
  return (
    <LegalPage title="Política de Cookies" law="Ley 1581 de 2012 · Analítica web" updated="28 de noviembre de 2026">
      <section>
        <h2>1. ¿Qué son las cookies?</h2>
        <p>
          Las cookies y tecnologías similares (como localStorage) son pequeños archivos que se guardan en tu
          dispositivo al visitar un sitio web y permiten recordar información sobre tu navegación.
        </p>
      </section>

      <section>
        <h2>2. Cookies que utilizamos</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Finalidad</th>
                <th className="px-4 py-3 font-medium">Duración</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {COOKIES.map((c) => (
                <tr key={c.name}>
                  <td className="px-4 py-3 font-mono text-xs text-gray-900">{c.name}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-xs font-medium ${
                        c.type === "Técnica"
                          ? "border-gray-200 bg-gray-50 text-gray-700"
                          : "border-sky-200 bg-sky-50 text-sky-700"
                      }`}
                    >
                      {c.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">{c.purpose}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{c.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>3. Cookies técnicas</h2>
        <p>
          Son necesarias para el funcionamiento de la tienda (sesión, carrito y seguridad) y no requieren
          consentimiento, ya que sin ellas no es posible prestar el servicio solicitado.
        </p>
      </section>

      <section>
        <h2>4. Cookies analíticas</h2>
        <p>
          Usamos Google Analytics 4 con anonimización de IP y el modo de consentimiento de Google. Estas cookies{" "}
          <strong>solo se activan si eliges &quot;Aceptar todas&quot;</strong> en el aviso de cookies. No usamos
          cookies publicitarias ni de remarketing.
        </p>
      </section>

      <section>
        <h2>5. ¿Cómo cambiar tu elección?</h2>
        <p>
          Puedes borrar las cookies y el almacenamiento local desde la configuración de tu navegador; al volver a
          ingresar, el aviso aparecerá de nuevo para que elijas. También puedes bloquear las cookies en tu navegador,
          aunque algunas funciones, como el carrito o el inicio de sesión, podrían dejar de funcionar.
        </p>
      </section>

      <section>
        <h2>6. Contacto</h2>
        <p>
          Para cualquier duda sobre esta política escribe a {SITE.privacyEmail}. El tratamiento de los datos
          obtenidos se rige por nuestra Política de Tratamiento de Datos Personales.
        </p>
      </section>
    </LegalPage>
  );
}
