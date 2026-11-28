import Link from "next/link";
import { Lock, Mail, MapPin, Phone, Recycle, ShieldCheck } from "lucide-react";
import { SITE } from "@/config/site";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 bg-gray-100 print:hidden">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-900 text-white">
              <Recycle className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-lg font-bold text-gray-900">
              ReTech <span className="text-emerald-600">Circular</span>
            </span>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-gray-600">
            Re-commerce de tecnología corporativa reacondicionada en Colombia. Equipos auditados, con
            Pasaporte Digital y garantía, para estudiantes, profesionales y empresas.
          </p>
          <p className="mt-3 text-xs text-gray-500">
            {SITE.legalName} · NIT {SITE.nit}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-900">Contacto</h2>
          <ul className="mt-4 space-y-3 text-sm text-gray-600">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" />
              <span>
                {SITE.address}
                <br />
                {SITE.city}
              </span>
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" />
              <a href={`mailto:${SITE.email}`} className="hover:text-gray-900">
                {SITE.email}
              </a>
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" />
              <span>{SITE.phone}</span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-900">Confianza y legal</h2>
          <div className="mt-4 flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700">
              <Lock className="h-4 w-4 text-emerald-600" /> Conexión Cifrada SSL / TLS 1.3
            </span>
            <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Pasarela Protegida y Garantía 6 Meses
            </span>
          </div>
          <ul className="mt-5 space-y-2 text-sm">
            <li>
              <Link href="/politica-datos" className="text-gray-600 hover:text-gray-900">
                Política de Tratamiento de Datos (Ley 1581 de 2012)
              </Link>
            </li>
            <li>
              <Link href="/terminos" className="text-gray-600 hover:text-gray-900">
                Términos y Condiciones (Ley 1480 de 2011)
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="text-gray-600 hover:text-gray-900">
                Política de Cookies
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-200">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-gray-500 sm:px-6 lg:px-8">
          © {year} {SITE.legalName} Todos los derechos reservados. Hecho en Cartagena de Indias, Colombia.
        </p>
      </div>
    </footer>
  );
}
