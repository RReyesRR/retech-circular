/**
 * Datos institucionales de ReTech Circular (configuración de la empresa, no datos de catálogo).
 * Los productos, precios, perfiles y órdenes se leen siempre desde Supabase.
 */
export const SITE = {
  name: "ReTech Circular",
  legalName: "ReTech Circular S.A.S.",
  nit: "901.845.320-1",
  city: "Cartagena de Indias, Bolívar, Colombia",
  address: "Centro Logístico y Punto Técnico, Barrio Manga",
  email: "contacto@retechcircular.co",
  privacyEmail: "datospersonales@retechcircular.co",
  phone: "+57 605 000 0000",
  hours: "Lunes a viernes de 8:00 a. m. a 6:00 p. m. · Sábados de 9:00 a. m. a 1:00 p. m.",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
};

export const STUDENT_DISCOUNT_RATE = 0.1;

export const DELIVERY_OPTIONS = [
  {
    id: "envio_nacional",
    label: "Envío Nacional Asegurado",
    description: "Entrega en 2 a 5 días hábiles a cualquier ciudad de Colombia, con póliza contra daños.",
    cost: 15000,
  },
  {
    id: "recogida_cartagena",
    label: "Recogida en Punto Técnico Cartagena",
    description: "Recoge tu equipo con prueba de encendido frente a un técnico certificado.",
    cost: 0,
  },
] as const;

export const PAYMENT_OPTIONS = [
  {
    id: "tarjeta",
    label: "Pasarela Segura Tarjeta Crédito/Débito",
    description: "Pago simulado de prueba: no se realiza ningún cobro real.",
  },
  {
    id: "transferencia",
    label: "Transferencia Corporativa B2B / PSE",
    description: "Transfiere desde tu banco y envía el soporte de pago.",
  },
] as const;

export const BANK_DETAILS = {
  bank: "Bancolombia",
  accountType: "Cuenta Corriente Empresarial",
  accountNumber: "000-000000-00",
  holder: "ReTech Circular S.A.S.",
  nit: "901.845.320-1",
  supportEmail: "pagos@retechcircular.co",
};
