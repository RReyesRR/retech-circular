"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BadgePercent,
  Building2,
  CreditCard,
  Leaf,
  Loader2,
  Lock,
  MapPin,
  ShoppingBag,
  Trash2,
  Truck,
  UserRound,
} from "lucide-react";
import { formatCOP, formatNumber, supabase } from "@/lib/supabase";
import { useStore } from "@/context/StoreContext";
import ConfigNotice from "@/components/ConfigNotice";
import { BANK_DETAILS, DELIVERY_OPTIONS, PAYMENT_OPTIONS, STUDENT_DISCOUNT_RATE } from "@/config/site";
import type { NewOrder } from "@/types";

type DeliveryId = (typeof DELIVERY_OPTIONS)[number]["id"];
type PaymentId = (typeof PAYMENT_OPTIONS)[number]["id"];

function luhnValid(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (double) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    double = !double;
  }
  return sum % 10 === 0;
}

function cardBrand(digits: string): string {
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "American Express";
  if (/^3(0|6|8)/.test(digits)) return "Diners Club";
  return "Tarjeta";
}

function formatCardNumber(value: string): string {
  return value
    .replace(/\D/g, "")
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiry(value: string): string {
  const d = value.replace(/\D/g, "").slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

const inputClass = (hasError: boolean) =>
  `mt-1.5 block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:ring-2 ${
    hasError ? "border-red-300 focus:ring-red-100" : "border-gray-200 focus:border-gray-400 focus:ring-gray-100"
  }`;

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cart,
    cartReady,
    removeFromCart,
    clearCart,
    cartSubtotal,
    totalCo2Saved,
    cartCount,
    user,
    profile,
    authLoading,
  } = useStore();

  const [delivery, setDelivery] = useState<DeliveryId>("envio_nacional");
  const [payment, setPayment] = useState<PaymentId>("tarjeta");

  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");

  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const [transferRef, setTransferRef] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  const isStudent = profile?.client_type === "B2C_Estudiante";
  const deliveryOption = DELIVERY_OPTIONS.find((o) => o.id === delivery) ?? DELIVERY_OPTIONS[0];
  const paymentOption = PAYMENT_OPTIONS.find((o) => o.id === payment) ?? PAYMENT_OPTIONS[0];

  const summary = useMemo(() => {
    const discount = isStudent ? Math.round(cartSubtotal * STUDENT_DISCOUNT_RATE) : 0;
    const shipping = cartCount > 0 ? deliveryOption.cost : 0;
    return { discount, shipping, total: cartSubtotal - discount + shipping };
  }, [isStudent, cartSubtotal, cartCount, deliveryOption.cost]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (delivery === "envio_nacional") {
      if (address.trim().length < 6) e.address = "Ingresa la dirección de entrega.";
      if (city.trim().length < 3) e.city = "Ingresa la ciudad y departamento.";
    }
    if (!/^(\+?57)?\s?3\d{9}$/.test(phone.replace(/[\s-]/g, "")) && !/^\d{7,10}$/.test(phone.replace(/\D/g, "")))
      e.phone = "Ingresa un teléfono de contacto válido (ej. 3001234567).";

    if (payment === "tarjeta") {
      const digits = cardNumber.replace(/\D/g, "");
      if (cardName.trim().length < 4) e.cardName = "Ingresa el nombre como aparece en la tarjeta.";
      if (digits.length < 13 || digits.length > 19 || !luhnValid(digits))
        e.cardNumber = "El número de tarjeta no es válido.";
      const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
      if (!match) e.expiry = "Usa el formato MM/AA.";
      else {
        const month = Number(match[1]);
        const year = 2000 + Number(match[2]);
        const now = new Date();
        const endOfMonth = new Date(year, month, 0, 23, 59, 59);
        if (month < 1 || month > 12) e.expiry = "Mes inválido.";
        else if (endOfMonth < now) e.expiry = "La tarjeta está vencida.";
      }
      const cvvLen = cardBrand(digits) === "American Express" ? 4 : 3;
      if (!new RegExp(`^\\d{${cvvLen}}$`).test(cvv)) e.cvv = `El CVV debe tener ${cvvLen} dígitos.`;
    } else if (transferRef.trim().length < 4) {
      e.transferRef = "Ingresa el número de referencia o comprobante de la transferencia / PSE.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSubmitError(null);
    if (!user || cart.length === 0) return;
    if (!validate()) return;

    setPlacing(true);
    const digits = cardNumber.replace(/\D/g, "");
    const deliveryText =
      delivery === "envio_nacional"
        ? `${deliveryOption.label} — ${address.trim()}, ${city.trim()} · Tel. ${phone.trim()}`
        : `${deliveryOption.label} · Tel. ${phone.trim()}`;
    const paymentText =
      payment === "tarjeta"
        ? `${paymentOption.label} — ${cardBrand(digits)} terminada en ${digits.slice(-4)} (transacción de prueba aprobada)`
        : `${paymentOption.label} — Ref. ${transferRef.trim()} (pendiente de verificación)`;

    const order: NewOrder = {
      user_id: user.id,
      customer_name: profile?.full_name ?? user.email ?? "Cliente ReTech",
      total_amount: summary.total,
      total_co2_saved: Math.round(totalCo2Saved * 100) / 100,
      delivery_method: deliveryText,
      payment_method: paymentText,
      items: cart,
    };

    const { data, error } = await supabase.from("orders").insert(order).select("id").single();
    if (error || !data) {
      setPlacing(false);
      setSubmitError(`No pudimos registrar tu orden: ${error?.message ?? "error desconocido"}. Intenta de nuevo.`);
      return;
    }
    router.push(`/confirmacion/${data.id}`);
    clearCart();
  };

  // ---------- Estados de carga / vacío / sin sesión ----------
  if (!cartReady || (authLoading && !user)) {
    return (
      <div className="mx-auto flex max-w-7xl justify-center px-4 py-24">
        <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (cart.length === 0 && !placing) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-gray-300" />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Tu carrito está vacío</h1>
        <p className="mt-2 text-gray-600">Explora equipos reacondicionados con Pasaporte Digital y garantía.</p>
        <Link
          href="/catalogo"
          className="mt-6 inline-flex rounded-lg bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800"
        >
          Ir al catálogo
        </Link>
      </div>
    );
  }

  const cartList = (
    <ul className="divide-y divide-gray-200">
      {cart.map((item) => (
        <li key={item.id} className="flex gap-4 py-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.image_url} alt={item.name} className="h-16 w-16 shrink-0 rounded-lg border border-gray-200 object-cover" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-gray-900">{item.name}</p>
            <p className="text-xs text-gray-500">
              {item.quantity} × {formatCOP(item.price)}
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <Leaf className="h-3 w-3" /> {formatNumber(item.co2_saved_kg * item.quantity)} kg CO₂
            </p>
          </div>
          <div className="flex flex-col items-end justify-between">
            <p className="text-sm font-semibold text-gray-900">{formatCOP(item.price * item.quantity)}</p>
            <button
              type="button"
              onClick={() => removeFromCart(item.id)}
              className="inline-flex items-center gap-1 text-xs text-gray-500 hover:text-red-600"
              aria-label={`Quitar ${item.name}`}
            >
              <Trash2 className="h-3.5 w-3.5" /> Quitar
            </button>
          </div>
        </li>
      ))}
    </ul>
  );

  if (!user) {
    return (
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_380px]">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center">
          <UserRound className="mx-auto h-10 w-10 text-gray-400" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Inicia sesión para finalizar tu compra</h1>
          <p className="mt-2 text-gray-600">
            Tu carrito se mantiene guardado. Ingresa o crea una cuenta para continuar con el pago y recibir tu
            Certificado de Impacto Ambiental.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/login?next=/checkout"
              className="rounded-lg bg-gray-900 px-6 py-3 text-sm font-semibold text-white hover:bg-gray-800"
            >
              Ingresar
            </Link>
            <Link
              href="/registro?next=/checkout"
              className="rounded-lg border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-gray-50"
            >
              Registrarme
            </Link>
          </div>
          <p className="mt-6 inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            <BadgePercent className="h-4 w-4" /> Los estudiantes registrados obtienen 10 % de descuento automático.
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6">
          <h2 className="text-base font-semibold text-gray-900">Tu carrito ({cartCount})</h2>
          {cartList}
          <div className="flex justify-between border-t border-gray-200 pt-4 text-sm font-semibold text-gray-900">
            <span>Subtotal</span>
            <span>{formatCOP(cartSubtotal)}</span>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Checkout ----------
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <ConfigNotice />
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Finalizar compra</h1>
      <p className="mt-1 text-sm text-gray-500">
        Comprando como <span className="font-medium text-gray-900">{profile?.full_name ?? user.email}</span>
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          {/* 1. Entrega */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Truck className="h-5 w-5 text-gray-500" /> 1. Método de entrega
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {DELIVERY_OPTIONS.map((option) => {
                const selected = delivery === option.id;
                return (
                  <label
                    key={option.id}
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      selected ? "border-gray-900 bg-gray-50 ring-1 ring-gray-900" : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      className="sr-only"
                      checked={selected}
                      onChange={() => setDelivery(option.id)}
                    />
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900">{option.label}</span>
                      <span className="shrink-0 text-sm font-bold text-gray-900">
                        {option.cost === 0 ? formatCOP(0) : `+${formatCOP(option.cost)}`}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">{option.description}</p>
                  </label>
                );
              })}
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {delivery === "envio_nacional" ? (
                <>
                  <div className="sm:col-span-2">
                    <label htmlFor="address" className="text-sm font-medium text-gray-900">
                      Dirección de entrega
                    </label>
                    <input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Calle 30 # 17-25, apto 402"
                      autoComplete="street-address"
                      className={inputClass(!!errors.address)}
                    />
                    {errors.address && <p className="mt-1 text-xs text-red-600">{errors.address}</p>}
                  </div>
                  <div>
                    <label htmlFor="city" className="text-sm font-medium text-gray-900">
                      Ciudad y departamento
                    </label>
                    <input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Bogotá D.C."
                      autoComplete="address-level2"
                      className={inputClass(!!errors.city)}
                    />
                    {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
                  </div>
                </>
              ) : (
                <div className="flex gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800 sm:col-span-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                  Te avisaremos por correo cuando tu equipo esté listo para recoger en nuestro Punto Técnico de
                  Cartagena de Indias. Presenta tu documento de identidad.
                </div>
              )}
              <div>
                <label htmlFor="phone" className="text-sm font-medium text-gray-900">
                  Teléfono de contacto
                </label>
                <input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="300 123 4567"
                  inputMode="tel"
                  autoComplete="tel"
                  className={inputClass(!!errors.phone)}
                />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
              </div>
            </div>
          </section>

          {/* 2. Pago */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
              <Lock className="h-5 w-5 text-gray-500" /> 2. Método de pago
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map((option) => {
                const selected = payment === option.id;
                const Icon = option.id === "tarjeta" ? CreditCard : Building2;
                return (
                  <label
                    key={option.id}
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      selected ? "border-gray-900 bg-gray-50 ring-1 ring-gray-900" : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      className="sr-only"
                      checked={selected}
                      onChange={() => setPayment(option.id)}
                    />
                    <span className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <Icon className="h-4 w-4 text-gray-500" /> {option.label}
                    </span>
                    <p className="mt-1 text-xs text-gray-500">{option.description}</p>
                  </label>
                );
              })}
            </div>

            {payment === "tarjeta" ? (
              <div className="mt-5 space-y-4">
                <div className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Entorno de prueba: no se realiza ningún cobro y los datos de la tarjeta no se almacenan. Puedes usar
                  la tarjeta de prueba 4242 4242 4242 4242.
                </div>
                <div>
                  <label htmlFor="cardName" className="text-sm font-medium text-gray-900">
                    Nombre del titular
                  </label>
                  <input
                    id="cardName"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    autoComplete="cc-name"
                    className={inputClass(!!errors.cardName)}
                  />
                  {errors.cardName && <p className="mt-1 text-xs text-red-600">{errors.cardName}</p>}
                </div>
                <div>
                  <label htmlFor="cardNumber" className="text-sm font-medium text-gray-900">
                    Número de tarjeta
                  </label>
                  <input
                    id="cardNumber"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="0000 0000 0000 0000"
                    className={inputClass(!!errors.cardNumber)}
                  />
                  {errors.cardNumber && <p className="mt-1 text-xs text-red-600">{errors.cardNumber}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="expiry" className="text-sm font-medium text-gray-900">
                      Vencimiento
                    </label>
                    <input
                      id="expiry"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM/AA"
                      className={inputClass(!!errors.expiry)}
                    />
                    {errors.expiry && <p className="mt-1 text-xs text-red-600">{errors.expiry}</p>}
                  </div>
                  <div>
                    <label htmlFor="cvv" className="text-sm font-medium text-gray-900">
                      CVV
                    </label>
                    <input
                      id="cvv"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      type="password"
                      className={inputClass(!!errors.cvv)}
                    />
                    {errors.cvv && <p className="mt-1 text-xs text-red-600">{errors.cvv}</p>}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <dl className="grid gap-x-6 gap-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">Banco</dt>
                    <dd className="font-semibold text-slate-700">{BANK_DETAILS.bank}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Tipo de cuenta</dt>
                    <dd className="font-semibold text-slate-700">{BANK_DETAILS.accountType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Número de cuenta</dt>
                    <dd className="font-mono font-semibold text-slate-700">{BANK_DETAILS.accountNumber}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Titular · NIT</dt>
                    <dd className="font-semibold text-slate-700">
                      {BANK_DETAILS.holder} · {BANK_DETAILS.nit}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Valor a transferir</dt>
                    <dd className="text-lg font-bold text-slate-700">{formatCOP(summary.total)}</dd>
                  </div>
                  <p className="text-xs text-slate-500 sm:col-span-2">
                    También puedes pagar por PSE desde tu banco. Envía el soporte a {BANK_DETAILS.supportEmail}; el
                    despacho se programa al confirmar el pago (1 día hábil).
                  </p>
                </dl>
                <div>
                  <label htmlFor="transferRef" className="text-sm font-medium text-gray-900">
                    Referencia de la transferencia / PSE
                  </label>
                  <input
                    id="transferRef"
                    value={transferRef}
                    onChange={(e) => setTransferRef(e.target.value)}
                    placeholder="Ej. CUS 123456789"
                    className={inputClass(!!errors.transferRef)}
                  />
                  {errors.transferRef && <p className="mt-1 text-xs text-red-600">{errors.transferRef}</p>}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Resumen */}
        <aside className="rounded-2xl border border-gray-200 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold text-gray-900">Resumen de compra</h2>
          {cartList}
          <dl className="space-y-2 border-t border-gray-200 pt-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <dt>Subtotal ({cartCount} artículos)</dt>
              <dd>{formatCOP(cartSubtotal)}</dd>
            </div>
            {isStudent ? (
              <div className="flex justify-between font-medium text-emerald-700">
                <dt className="inline-flex items-center gap-1">
                  <BadgePercent className="h-4 w-4" /> Descuento estudiante (10 %)
                </dt>
                <dd>−{formatCOP(summary.discount)}</dd>
              </div>
            ) : (
              <p className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-500">
                El 10 % de descuento aplica a cuentas registradas como Estudiante.
              </p>
            )}
            <div className="flex justify-between text-gray-600">
              <dt>{deliveryOption.label}</dt>
              <dd>{formatCOP(summary.shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-bold text-gray-900">
              <dt>Total</dt>
              <dd>{formatCOP(summary.total)}</dd>
            </div>
          </dl>
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
            <Leaf className="h-4 w-4" /> Evitarás {formatNumber(totalCo2Saved)} kg de CO₂
          </div>

          {submitError && (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {submitError}
            </p>
          )}
          {Object.keys(errors).length > 0 && (
            <p className="mt-4 text-sm text-red-600">Revisa los campos marcados en rojo.</p>
          )}

          <button
            type="submit"
            disabled={placing}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:opacity-60"
          >
            {placing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            {placing ? "Procesando..." : `Confirmar compra · ${formatCOP(summary.total)}`}
          </button>
          <p className="mt-3 text-center text-xs text-gray-500">
            Al confirmar aceptas los{" "}
            <Link href="/terminos" className="underline">
              Términos y Condiciones
            </Link>
            . Derecho de retracto de 5 días hábiles.
          </p>
        </aside>
      </form>
    </div>
  );
}
