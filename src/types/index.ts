export type ClientType = "B2C_Estudiante" | "B2C_Profesional" | "B2B_Empresa";

export type SaleType = "directa" | "subasta";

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
