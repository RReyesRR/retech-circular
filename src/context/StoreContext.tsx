"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { CartItem, ClientType, Product, Profile } from "@/types";

const CART_STORAGE_KEY = "retech_cart_v1";

interface StoreContextValue {
  // Carrito
  cart: CartItem[];
  cartReady: boolean;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartSubtotal: number;
  totalCo2Saved: number;
  cartCount: number;
  // Autenticación
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  authLoading: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as CartItem).id === "string" &&
        typeof (item as CartItem).price === "number" &&
        typeof (item as CartItem).quantity === "number",
    );
  } catch {
    return [];
  }
}

const CLIENT_TYPES: ClientType[] = ["B2C_Estudiante", "B2C_Profesional", "B2B_Empresa"];

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  // ---------- Carrito persistente ----------
  useEffect(() => {
    // Hidratación desde localStorage solo en el navegador.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCart(readStoredCart());
    setCartReady(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) setCart(readStoredCart());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!cartReady) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Almacenamiento no disponible (modo privado): el carrito vive solo en memoria.
    }
  }, [cart, cartReady]);

  const addToCart = useCallback((product: Product) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [
        ...current,
        {
          id: product.id,
          name: product.name,
          category: product.category,
          price: Number(product.price),
          co2_saved_kg: Number(product.co2_saved_kg),
          image_url: product.image_url,
          quantity: 1,
        },
      ];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((current) => current.filter((item) => item.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );
  const totalCo2Saved = useMemo(
    () => cart.reduce((sum, item) => sum + item.co2_saved_kg * item.quantity, 0),
    [cart],
  );
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  // ---------- Autenticación ----------
  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (active) setSession(data.session);
      })
      .catch(() => {
        if (active) setSession(null);
      })
      .finally(() => {
        if (active) setSessionLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!active) return;
      setSession(newSession);
      setSessionLoading(false);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const user = session?.user ?? null;
  const userId = user?.id ?? null;

  const loadProfile = useCallback(async (currentUser: User) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", currentUser.id)
      .maybeSingle<Profile>();

    if (!error && data) return data;

    // Si el perfil no existe (p. ej. el registro requería confirmar el correo),
    // se reconstruye a partir de los metadatos guardados en signUp().
    const meta = currentUser.user_metadata ?? {};
    const clientType = meta.client_type as ClientType | undefined;
    if (
      typeof meta.full_name === "string" &&
      typeof meta.document_id === "string" &&
      clientType &&
      CLIENT_TYPES.includes(clientType)
    ) {
      const { data: created } = await supabase
        .from("profiles")
        .upsert({
          id: currentUser.id,
          full_name: meta.full_name,
          email: currentUser.email ?? "",
          client_type: clientType,
          document_id: meta.document_id,
        })
        .select("*")
        .maybeSingle<Profile>();
      return created ?? null;
    }
    return null;
  }, []);

  useEffect(() => {
    if (!user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProfile(null);
      return;
    }
    let active = true;
    setProfileLoading(true);
    loadProfile(user)
      .then((p) => {
        if (active) setProfile(p);
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => {
      active = false;
    };
    // Se recarga únicamente cuando cambia el usuario autenticado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    setProfileLoading(true);
    try {
      setProfile(await loadProfile(user));
    } finally {
      setProfileLoading(false);
    }
  }, [user, loadProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
  }, []);

  const value: StoreContextValue = {
    cart,
    cartReady,
    addToCart,
    removeFromCart,
    clearCart,
    cartSubtotal,
    totalCo2Saved,
    cartCount,
    session,
    user,
    profile,
    authLoading: sessionLoading || profileLoading,
    refreshProfile,
    signOut,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore debe usarse dentro de <StoreProvider>.");
  return ctx;
}
