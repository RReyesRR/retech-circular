import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CookieBanner from "@/components/CookieBanner";
import { SITE } from "@/config/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

const description =
  "Compra portátiles, monitores y lotes corporativos reacondicionados en Colombia con Pasaporte Digital del Producto (DPP), garantía de 6 meses, subastas B2B y Certificado de Impacto Ambiental ESG. Tecnología de economía circular desde Cartagena.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "ReTech Circular | Tecnología corporativa reacondicionada en Colombia",
    template: "%s | ReTech Circular",
  },
  description,
  applicationName: SITE.name,
  keywords: [
    "portátiles reacondicionados Colombia",
    "computadores usados certificados",
    "tecnología reacondicionada",
    "economía circular Colombia",
    "laptops corporativas Cartagena",
    "ThinkPad reacondicionado",
    "Dell Latitude reacondicionado",
    "subastas B2B tecnología",
    "lotes de computadores para PYMES",
    "Pasaporte Digital del Producto",
    "certificado ESG huella de carbono",
    "re-commerce",
    "residuos electrónicos",
    "descuento estudiantes portátiles",
  ],
  authors: [{ name: SITE.legalName }],
  creator: SITE.legalName,
  publisher: SITE.legalName,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_CO",
    url: "/",
    siteName: SITE.name,
    title: "ReTech Circular | Tecnología reacondicionada con Pasaporte Digital y garantía",
    description,
    images: [
      {
        url: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=1200&h=630&q=80",
        width: 1200,
        height: 630,
        alt: "Portátil corporativo reacondicionado de ReTech Circular",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ReTech Circular | Tecnología reacondicionada en Colombia",
    description,
  },
  robots: { index: true, follow: true },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-gray-50 text-gray-900">
        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                window.gtag = gtag;
                var consent = null;
                try { consent = localStorage.getItem('retech_cookie_consent_v1'); } catch (e) {}
                gtag('consent', 'default', {
                  analytics_storage: consent === 'all' ? 'granted' : 'denied',
                  ad_storage: 'denied',
                  ad_user_data: 'denied',
                  ad_personalization: 'denied'
                });
                gtag('js', new Date());
                gtag('config', '${GA_ID}', { anonymize_ip: true });
              `}
            </Script>
          </>
        )}
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CookieBanner />
        </StoreProvider>
      </body>
    </html>
  );
}
