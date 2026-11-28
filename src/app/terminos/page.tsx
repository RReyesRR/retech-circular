import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Términos y Condiciones",
  description:
    "Términos y Condiciones de ReTech Circular bajo la Ley 1480 de 2011 (Estatuto del Consumidor): garantía de 6 meses en equipos reacondicionados y derecho de retracto de 5 días hábiles.",
};

export default function TerminosPage() {
  return (
    <LegalPage
      title="Términos y Condiciones de Uso y Compra"
      law="Ley 1480 de 2011 · Estatuto del Consumidor · Decreto 1074 de 2015"
      updated="28 de noviembre de 2026"
    >
      <section>
        <h2>1. Identificación del proveedor</h2>
        <p>
          El sitio web es operado por <strong>{SITE.legalName}</strong>, NIT {SITE.nit}, con domicilio en{" "}
          {SITE.city}. Contacto: {SITE.email} · {SITE.phone}. Horario de atención: {SITE.hours}.
        </p>
      </section>

      <section>
        <h2>2. Objeto</h2>
        <p>
          ReTech Circular comercializa equipos de cómputo y periféricos <strong>reacondicionados</strong> de origen
          corporativo, mediante compra directa y subastas de lotes para empresas (B2B). Al registrarte y comprar
          aceptas estos términos.
        </p>
      </section>

      <section>
        <h2>3. Información del producto</h2>
        <p>
          De acuerdo con los artículos 23 y 24 de la Ley 1480 de 2011, cada equipo cuenta con un{" "}
          <strong>Pasaporte Digital del Producto (DPP)</strong> que informa de forma veraz y suficiente su salud de
          batería, horas de uso certificadas, bitácora de reacondicionamiento y estado. Los equipos son usados y
          reacondicionados; pueden presentar señales leves de uso estético que no afectan su funcionamiento.
        </p>
      </section>

      <section>
        <h2>4. Precios y pagos</h2>
        <ul>
          <li>Los precios se expresan en pesos colombianos (COP) e incluyen IVA cuando aplique.</li>
          <li>El costo de envío nacional asegurado se informa antes de confirmar la compra.</li>
          <li>
            Los clientes registrados como Estudiante reciben un descuento automático del 10 % sobre el subtotal de
            productos.
          </li>
          <li>
            En la versión actual de la plataforma, el pago con tarjeta opera en <strong>modo de prueba</strong> y no
            genera cobros reales. Los pagos por transferencia o PSE se verifican antes del despacho.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Subastas B2B</h2>
        <ul>
          <li>Para pujar se requiere una cuenta registrada e iniciar sesión.</li>
          <li>Cada puja debe ser estrictamente mayor al precio vigente publicado.</li>
          <li>Una puja registrada constituye una oferta vinculante de compra por el valor ofrecido.</li>
          <li>Al cierre de la subasta, ReTech Circular contactará al mejor postor para formalizar la venta.</li>
        </ul>
      </section>

      <section>
        <h2>6. Garantía legal de 6 meses</h2>
        <p>
          En cumplimiento de los artículos 7 a 11 de la Ley 1480 de 2011, todos los equipos reacondicionados cuentan
          con una <strong>garantía de seis (6) meses</strong> contados a partir de la entrega, que cubre la calidad,
          idoneidad, seguridad y buen estado y funcionamiento del producto.
        </p>
        <ul>
          <li>La garantía incluye reparación gratuita y, si la falla se repite, cambio del equipo o devolución del dinero.</li>
          <li>
            No cubre daños por mal uso, golpes, humedad, sobrecargas eléctricas, manipulación por terceros no
            autorizados ni el desgaste natural de la batería por debajo de lo informado en el DPP tras su uso.
          </li>
          <li>Para hacerla efectiva escribe a {SITE.email} con tu número de orden.</li>
        </ul>
      </section>

      <section>
        <h2>7. Derecho de retracto (5 días hábiles)</h2>
        <p>
          Según el artículo 47 de la Ley 1480 de 2011, en las ventas por medios electrónicos puedes ejercer el{" "}
          <strong>derecho de retracto dentro de los cinco (5) días hábiles</strong> siguientes a la entrega del
          producto. El equipo debe devolverse en las mismas condiciones en que lo recibiste. Los costos de transporte
          de la devolución corren por cuenta del consumidor, y ReTech Circular reintegrará la totalidad del dinero
          pagado dentro de los treinta (30) días calendario siguientes.
        </p>
      </section>

      <section>
        <h2>8. Reversión del pago</h2>
        <p>
          Conforme al artículo 51 de la Ley 1480 de 2011, si pagaste con tarjeta u otro instrumento de pago
          electrónico puedes solicitar la reversión del pago en los casos previstos por la ley (fraude, operación no
          solicitada, producto no recibido o que no corresponde a lo solicitado o sea defectuoso), dentro de los
          cinco (5) días hábiles siguientes a conocer el hecho.
        </p>
      </section>

      <section>
        <h2>9. Entregas</h2>
        <p>
          El envío nacional asegurado tiene un plazo de entrega de 2 a 5 días hábiles según la ciudad. La recogida en
          el Punto Técnico de Cartagena incluye prueba de encendido frente a un técnico. El plazo máximo de entrega
          será de treinta (30) días calendario, según el artículo 50 de la Ley 1480 de 2011.
        </p>
      </section>

      <section>
        <h2>10. PQRS y ley aplicable</h2>
        <p>
          Puedes presentar peticiones, quejas, reclamos y sugerencias a {SITE.email}. Estos términos se rigen por las
          leyes de la República de Colombia. Como consumidor puedes acudir a la Superintendencia de Industria y
          Comercio (www.sic.gov.co).
        </p>
      </section>
    </LegalPage>
  );
}
