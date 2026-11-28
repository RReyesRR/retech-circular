import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Política de Tratamiento de Datos Personales",
  description:
    "Política de Tratamiento de Datos Personales de ReTech Circular conforme a la Ley 1581 de 2012 y el Decreto 1074 de 2015 (Habeas Data).",
};

export default function PoliticaDatosPage() {
  return (
    <LegalPage
      title="Política de Tratamiento de Datos Personales"
      law="Ley 1581 de 2012 · Decreto 1074 de 2015 · Habeas Data"
      updated="28 de noviembre de 2026"
    >
      <section>
        <h2>1. Responsable del tratamiento</h2>
        <p>
          <strong>{SITE.legalName}</strong>, identificada con NIT {SITE.nit}, con domicilio en {SITE.city}
          (en adelante, &quot;ReTech Circular&quot;), es responsable del tratamiento de los datos personales que
          recolecta a través de su plataforma web. Canal de atención: {SITE.privacyEmail} · {SITE.phone}.
        </p>
      </section>

      <section>
        <h2>2. Marco normativo</h2>
        <p>
          Esta política se rige por el artículo 15 de la Constitución Política de Colombia, la Ley Estatutaria 1581
          de 2012, el Decreto 1074 de 2015 (que compiló el Decreto 1377 de 2013) y demás normas que los modifiquen o
          complementen, así como por las instrucciones de la Superintendencia de Industria y Comercio (SIC).
        </p>
      </section>

      <section>
        <h2>3. Datos que recolectamos</h2>
        <ul>
          <li>Datos de identificación: nombre completo o razón social, cédula de ciudadanía o NIT.</li>
          <li>Datos de contacto: correo electrónico, teléfono y dirección de entrega.</li>
          <li>Datos de la relación comercial: tipo de cliente, historial de órdenes, pujas y certificados ESG.</li>
          <li>
            Datos de navegación: cookies técnicas y, solo si lo autorizas, cookies analíticas (ver Política de
            Cookies).
          </li>
        </ul>
        <p>
          ReTech Circular <strong>no almacena</strong> números completos de tarjetas, fechas de vencimiento ni
          códigos CVV. No recolectamos datos sensibles ni datos de menores de edad.
        </p>
      </section>

      <section>
        <h2>4. Finalidades del tratamiento</h2>
        <ul>
          <li>Crear y administrar tu cuenta, y verificar tu tipo de cliente (estudiante, profesional o empresa).</li>
          <li>Procesar compras, pujas en subastas B2B, entregas, garantías y solicitudes de retracto.</li>
          <li>Emitir comprobantes de compra y Certificados de Impacto Ambiental (ESG).</li>
          <li>Aplicar beneficios como el descuento universitario del 10 %.</li>
          <li>Atender peticiones, quejas, reclamos y solicitudes (PQRS).</li>
          <li>Enviar información comercial, solo si otorgas tu autorización expresa.</li>
          <li>Elaborar estadísticas anónimas para mejorar la plataforma.</li>
          <li>Cumplir obligaciones legales, contables y tributarias.</li>
        </ul>
      </section>

      <section>
        <h2>5. Derechos del titular</h2>
        <p>Conforme al artículo 8 de la Ley 1581 de 2012, como titular tienes derecho a:</p>
        <ul>
          <li>Conocer, actualizar y rectificar tus datos personales.</li>
          <li>Solicitar prueba de la autorización otorgada.</li>
          <li>Ser informado sobre el uso que se ha dado a tus datos.</li>
          <li>Presentar quejas ante la Superintendencia de Industria y Comercio.</li>
          <li>Revocar la autorización y/o solicitar la supresión de tus datos cuando no exista un deber legal o contractual de conservarlos.</li>
          <li>Acceder de forma gratuita a tus datos personales.</li>
        </ul>
      </section>

      <section>
        <h2>6. Procedimiento para consultas y reclamos</h2>
        <p>
          Puedes ejercer tus derechos escribiendo a <strong>{SITE.privacyEmail}</strong>, indicando tu nombre,
          documento, descripción de la solicitud y datos de contacto.
        </p>
        <ul>
          <li>
            <strong>Consultas:</strong> se atenderán en un máximo de diez (10) días hábiles, prorrogables por cinco (5)
            días hábiles adicionales.
          </li>
          <li>
            <strong>Reclamos:</strong> se atenderán en un máximo de quince (15) días hábiles, prorrogables por ocho (8)
            días hábiles adicionales, conforme al artículo 15 de la Ley 1581 de 2012.
          </li>
        </ul>
      </section>

      <section>
        <h2>7. Seguridad y transferencia de datos</h2>
        <p>
          Aplicamos medidas técnicas, humanas y administrativas para proteger tu información, incluyendo cifrado
          SSL/TLS en todas las comunicaciones. Los datos se alojan en proveedores de infraestructura en la nube
          (Supabase y Vercel) que pueden ubicarse fuera de Colombia y que ofrecen niveles adecuados de protección;
          al aceptar esta política autorizas dicha transferencia y transmisión internacional.
        </p>
      </section>

      <section>
        <h2>8. Vigencia</h2>
        <p>
          Esta política rige desde su publicación. Los datos se conservarán mientras exista la relación comercial y
          durante el tiempo exigido por la ley. Cualquier cambio sustancial será informado en este sitio web.
        </p>
      </section>
    </LegalPage>
  );
}
