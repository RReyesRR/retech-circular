export type ClientType = "B2C_Estudiante" | "B2C_Profesional" | "B2B_Empresa";

export type SaleType = "directa" | "subasta";

/** Grado de estado del equipo (ver `src/config/grades.ts`). */
export type ConditionGrade = "nuevo" | "como_nuevo" | "grado_a" | "grado_b" | "grado_c";

export interface SpecItem {
  label: string;
  value: string;
}

/** Grupo de especificaciones técnicas (Procesador, Pantalla, Puertos...). */
export interface SpecGroup {
  group: string;
  items: SpecItem[];
}

export type RefurbStage =
  | "recepcion"
  | "diagnostico"
  | "borrado"
  | "reparacion"
  | "limpieza"
  | "actualizacion"
  | "pruebas";

/** Evento del historial de reacondicionamiento. */
export interface RefurbEvent {
  date: string;
  stage: RefurbStage | string;
  title: string;
  detail: string;
}

export interface ReplacedPart {
  part: string;
  original: string;
  replacement: string;
  reason: string;
}

export interface QualityTest {
  name: string;
  result: "aprobado" | "no_aprobado" | string;
  detail?: string;
}

export interface BatteryDetails {
  type: string;
  design_capacity_wh: number;
  full_charge_capacity_wh: number;
  cycles: number;
  replaced: boolean;
  notes?: string;
}

export interface DataWipe {
  standard: string;
  method: string;
  date: string;
  certificate_id: string;
  verified: boolean;
  units: number;
}

/** Fila de la tabla `profiles`. */
export interface Profile {
  id: string;
  full_name: string;
  email: string;
  client_type: ClientType;
  document_id: string;
  created_at: string;
}

/** Fila de la tabla `products`. */
export interface Product {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  sale_type: SaleType;
  battery_health: number;
  usage_hours: number;
  maintenance_log: string;
  co2_saved_kg: number;
  image_url: string;
  created_at: string;
  // Ficha técnica y Pasaporte Digital (migración 002)
  brand: string | null;
  model: string | null;
  serial_number: string | null;
  manufacture_year: number | null;
  condition_grade: ConditionGrade;
  cosmetic_notes: string | null;
  origin: string | null;
  refurbished_at: string | null;
  technician: string | null;
  warranty_months: number;
  warranty_terms: string | null;
  e_waste_avoided_kg: number | null;
  specs: SpecGroup[];
  refurbishment_history: RefurbEvent[];
  parts_replaced: ReplacedPart[];
  quality_tests: QualityTest[];
  battery_details: BatteryDetails | null;
  data_wipe: DataWipe | null;
}

/** Ítem del carrito (se guarda en localStorage y en `orders.items`). */
export interface CartItem {
  id: string;
  name: string;
  category: string;
  price: number;
  co2_saved_kg: number;
  image_url: string;
  quantity: number;
}

/** Fila de la tabla `orders`. */
export interface Order {
  id: string;
  user_id: string;
  customer_name: string;
  total_amount: number;
  total_co2_saved: number;
  delivery_method: string;
  payment_method: string;
  items: CartItem[];
  created_at: string;
}

export type NewOrder = Omit<Order, "id" | "created_at">;
