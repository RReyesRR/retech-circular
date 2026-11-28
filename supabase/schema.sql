-- =====================================================================
-- ReTech Circular · Esquema de base de datos (Supabase / PostgreSQL)
-- Ejecutar completo en Supabase -> SQL Editor -> New query -> Run
-- =====================================================================

-- 1. Tabla de perfiles de usuario (B2C y B2B)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  email text not null,
  client_type text check (client_type in ('B2C_Estudiante', 'B2C_Profesional', 'B2B_Empresa')) not null,
  document_id text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Tabla de productos (Equipos reacondicionados y lotes)
create table if not exists products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  category text not null,
  description text not null,
  price numeric not null,
  sale_type text check (sale_type in ('directa', 'subasta')) not null,
  battery_health integer not null,
  usage_hours integer not null,
  maintenance_log text not null,
  co2_saved_kg numeric not null,
  image_url text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Tabla de órdenes de compra
create table if not exists orders (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  customer_name text not null,
  total_amount numeric not null,
  total_co2_saved numeric not null,
  delivery_method text not null,
  payment_method text not null,
  items jsonb not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Políticas RLS abiertas para entorno web académico
alter table profiles enable row level security;
create policy "Acceso total profiles" on profiles for all using (true) with check (true);

alter table products enable row level security;
create policy "Acceso total products" on products for all using (true) with check (true);

alter table orders enable row level security;
create policy "Acceso total orders" on orders for all using (true) with check (true);

-- Datos iniciales de ejemplo
insert into products (name, category, description, price, sale_type, battery_health, usage_hours, maintenance_log, co2_saved_kg, image_url) values
('Lenovo ThinkPad T480 - Core i5 16GB RAM', 'Laptops', 'Portátil empresarial grado A, ideal para ingeniería y programación. SSD 512GB NVMe nuevo.', 1350000, 'directa', 92, 1420, 'Cambio de pasta térmica, limpieza interna, batería certificada al 92% y SSD nuevo.', 285, 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=800&q=80'),
('Dell Latitude 5420 - Core i7 16GB RAM', 'Laptops', 'Equipo ultradelgado corporativo con pantalla Full HD antirreflejo y teclado retroiluminado.', 1680000, 'directa', 89, 1850, 'Diagnóstico de placa base aprobado, actualización de BIOS y reemplazo de ventilador.', 310, 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=800&q=80'),
('Lote Subasta: 5x HP ProBook 440 G8', 'Lotes B2B', 'Lote corporativo de 5 laptops Core i5 11va Gen para PYMES o centros de estudio.', 5800000, 'subasta', 88, 2100, 'Auditoría técnica en los 5 equipos, borrado seguro certificado de datos y mantenimiento preventivo.', 1450, 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80'),
('Monitor Dell UltraSharp 24" IPS', 'Periféricos', 'Monitor profesional ajustable en altura con puertos USB-C y HDMI. Sin píxeles muertos.', 480000, 'directa', 100, 3200, 'Calibración de color de fábrica verificada y revisión de fuente de poder.', 120, 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80');

-- (Opcional, recomendado) Pujas en tiempo real: publica la tabla products en Supabase Realtime.
-- Si no se ejecuta, la página de subasta igual se actualiza cada 15 segundos.
alter publication supabase_realtime add table products;
