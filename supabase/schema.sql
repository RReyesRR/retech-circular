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

-- =====================================================================
-- ReTech Circular · Migración 002
-- Ficha técnica detallada + Pasaporte Digital del Producto (DPP)
-- Idempotente: se puede ejecutar varias veces sin duplicar columnas.
-- =====================================================================

alter table products add column if not exists brand text;
alter table products add column if not exists model text;
alter table products add column if not exists serial_number text;
alter table products add column if not exists manufacture_year integer;
alter table products add column if not exists condition_grade text not null default 'grado_a';
alter table products add column if not exists cosmetic_notes text;
alter table products add column if not exists origin text;
alter table products add column if not exists refurbished_at date;
alter table products add column if not exists technician text;
alter table products add column if not exists warranty_months integer not null default 6;
alter table products add column if not exists warranty_terms text;
alter table products add column if not exists e_waste_avoided_kg numeric;
-- Especificaciones agrupadas: [{ "group": "Procesador", "items": [{ "label": "...", "value": "..." }] }]
alter table products add column if not exists specs jsonb not null default '[]'::jsonb;
-- Línea de tiempo: [{ "date": "2026-10-02", "stage": "diagnostico", "title": "...", "detail": "..." }]
alter table products add column if not exists refurbishment_history jsonb not null default '[]'::jsonb;
-- Piezas cambiadas: [{ "part": "...", "original": "...", "replacement": "...", "reason": "..." }]
alter table products add column if not exists parts_replaced jsonb not null default '[]'::jsonb;
-- Pruebas de control de calidad: [{ "name": "...", "result": "aprobado", "detail": "..." }]
alter table products add column if not exists quality_tests jsonb not null default '[]'::jsonb;
-- Batería (null si el equipo no tiene): { "type", "design_capacity_wh", "full_charge_capacity_wh", "cycles", "replaced", "notes" }
alter table products add column if not exists battery_details jsonb;
-- Borrado de datos (null si no almacena datos): { "standard", "method", "date", "certificate_id", "verified", "units" }
alter table products add column if not exists data_wipe jsonb;

alter table products drop constraint if exists products_condition_grade_check;
alter table products add constraint products_condition_grade_check
  check (condition_grade in ('nuevo', 'como_nuevo', 'grado_a', 'grado_b', 'grado_c'));

-- ---------------------------------------------------------------------
-- Datos de los 4 equipos iniciales (se identifican por nombre).
-- ---------------------------------------------------------------------

update products set
  description = 'Portátil empresarial Lenovo ThinkPad T480 (2018) en Grado A. Intel Core i5 de 8.ª generación con 4 núcleos, 16 GB de RAM DDR4 y SSD NVMe de 512 GB nuevo. Pantalla Full HD IPS antirreflejo, Thunderbolt 3, teclado retroiluminado en español y lector de huellas. Ideal para ingeniería, programación y trabajo de oficina.',
  brand = 'Lenovo',
  model = 'ThinkPad T480 (20L5-S0XX00)',
  serial_number = 'PF-1KX7RT',
  manufacture_year = 2018,
  condition_grade = 'grado_a',
  cosmetic_notes = 'Tapa y teclado en excelente estado. Dos micro rayones en la base inferior, no visibles con el equipo en uso. Sin golpes, grietas ni brillo en teclas.',
  origin = 'Retoma corporativa · sector financiero, Bogotá (único propietario)',
  refurbished_at = '2026-10-18',
  technician = 'Rafael Reyes · Técnico certificado ReTech',
  warranty_months = 6,
  warranty_terms = 'Cubre fallas de hardware (placa, pantalla, teclado, puertos y SSD) y batería por debajo del 80 % de salud. No cubre golpes, líquidos ni manipulación por terceros.',
  e_waste_avoided_kg = 1.9,
  battery_details = $j${"type": "Power Bridge: interna 24 Wh + externa 24 Wh (3 celdas c/u, Li-ion)", "design_capacity_wh": 48, "full_charge_capacity_wh": 44.2, "cycles": 214, "replaced": true, "notes": "Batería externa reemplazada por una nueva original Lenovo 01AV423. La interna conserva 89 % de su capacidad."}$j$::jsonb,
  data_wipe = $j${"standard": "NIST SP 800-88 Rev. 1 · Purge", "method": "El disco original (SATA 256 GB) se borró por sobrescritura criptográfica, se verificó y se destruyó físicamente. El SSD instalado es nuevo.", "date": "2026-10-14", "certificate_id": "RTC-WIPE-2026-0412", "verified": true, "units": 1}$j$::jsonb,
  specs = $j$[
    {"group": "Procesador", "items": [
      {"label": "Modelo", "value": "Intel Core i5-8350U (8.ª generación, Kaby Lake R)"},
      {"label": "Núcleos / hilos", "value": "4 núcleos / 8 hilos"},
      {"label": "Frecuencia", "value": "1,7 GHz base · hasta 3,6 GHz Turbo Boost"},
      {"label": "Caché", "value": "6 MB Intel Smart Cache"},
      {"label": "Tecnologías", "value": "Intel vPro, TPM 2.0"}
    ]},
    {"group": "Memoria y almacenamiento", "items": [
      {"label": "RAM", "value": "16 GB DDR4-2400 (2 × 8 GB)"},
      {"label": "Ranuras", "value": "2 SO-DIMM · ampliable hasta 32 GB"},
      {"label": "Almacenamiento", "value": "SSD M.2 2280 NVMe PCIe 3.0 × 4 de 512 GB (nuevo)"},
      {"label": "Velocidad de lectura", "value": "Hasta 2.100 MB/s"}
    ]},
    {"group": "Pantalla y gráficos", "items": [
      {"label": "Pantalla", "value": "14\" Full HD IPS 1920 × 1080, antirreflejo"},
      {"label": "Brillo", "value": "250 nits · 45 % NTSC"},
      {"label": "Gráficos", "value": "Intel UHD Graphics 620 (integrada)"},
      {"label": "Salida externa", "value": "Hasta 3 monitores (HDMI + 2 USB-C)"}
    ]},
    {"group": "Puertos y conectividad", "items": [
      {"label": "USB-A", "value": "2 × USB 3.1 Gen 1 (uno con carga siempre activa)"},
      {"label": "USB-C", "value": "1 × Thunderbolt 3 (40 Gbps, DisplayPort, carga) + 1 × USB-C 3.1 Gen 1 (carga)"},
      {"label": "Video", "value": "1 × HDMI 1.4b"},
      {"label": "Red cableada", "value": "RJ-45 Gigabit Ethernet (Intel I219-V)"},
      {"label": "Otros", "value": "Lector microSD, audio combo 3,5 mm, ranura de seguridad"},
      {"label": "Wi-Fi", "value": "Intel Dual Band Wireless-AC 8265 (802.11ac, 2 × 2)"},
      {"label": "Bluetooth", "value": "4.2"}
    ]},
    {"group": "Entrada, audio y seguridad", "items": [
      {"label": "Teclado", "value": "Español latinoamericano, retroiluminado, resistente a derrames"},
      {"label": "Apuntadores", "value": "Touchpad de precisión + TrackPoint"},
      {"label": "Cámara", "value": "HD 720p con micrófono de doble arreglo"},
      {"label": "Audio", "value": "2 altavoces estéreo de 2 W, Dolby Audio"},
      {"label": "Seguridad", "value": "Lector de huellas, chip TPM 2.0"}
    ]},
    {"group": "Sistema, energía y físico", "items": [
      {"label": "Sistema operativo", "value": "Windows 11 Pro 64 bits (licencia digital activada)"},
      {"label": "Cargador", "value": "Adaptador USB-C de 65 W (incluido)"},
      {"label": "Dimensiones", "value": "336,6 × 232,5 × 19,95 mm"},
      {"label": "Peso", "value": "1,58 kg"},
      {"label": "Resistencia", "value": "Certificación MIL-STD-810G"},
      {"label": "Incluye", "value": "Cargador original, guía rápida y certificado de borrado"}
    ]}
  ]$j$::jsonb,
  refurbishment_history = $j$[
    {"date": "2026-10-09", "stage": "recepcion", "title": "Recepción y registro", "detail": "Ingreso por retoma corporativa. Se registró serial, estado estético y accesorios."},
    {"date": "2026-10-10", "stage": "diagnostico", "title": "Diagnóstico técnico", "detail": "Lenovo Diagnostics completo: placa, RAM, pantalla y puertos sin fallas. SSD original con 38 % de vida útil restante y batería externa al 61 %."},
    {"date": "2026-10-14", "stage": "borrado", "title": "Borrado seguro de datos", "detail": "Borrado NIST 800-88 del disco original y destrucción física. Certificado RTC-WIPE-2026-0412."},
    {"date": "2026-10-15", "stage": "reparacion", "title": "Cambio de SSD y batería externa", "detail": "Instalación de SSD NVMe de 512 GB nuevo y batería externa original Lenovo nueva."},
    {"date": "2026-10-16", "stage": "limpieza", "title": "Mantenimiento interno", "detail": "Limpieza de ventilador y disipador, cambio de pasta térmica (Arctic MX-4) y limpieza del teclado."},
    {"date": "2026-10-17", "stage": "actualizacion", "title": "Software y firmware", "detail": "BIOS actualizada a la versión 1.54, instalación limpia de Windows 11 Pro y controladores oficiales."},
    {"date": "2026-10-18", "stage": "pruebas", "title": "Pruebas de calidad y certificación", "detail": "Superó las 10 pruebas de control de calidad. Temperatura máxima en estrés: 78 °C."}
  ]$j$::jsonb,
  parts_replaced = $j$[
    {"part": "Almacenamiento", "original": "SSD SATA M.2 de 256 GB (desgastado)", "replacement": "SSD NVMe PCIe 3.0 de 512 GB nuevo", "reason": "Vida útil baja y mayor capacidad"},
    {"part": "Batería externa", "original": "Lenovo 24 Wh al 61 % de salud", "replacement": "Lenovo 01AV423 24 Wh nueva (original)", "reason": "Salud por debajo del 80 %"},
    {"part": "Pasta térmica", "original": "Pasta de fábrica seca", "replacement": "Arctic MX-4", "reason": "Mantenimiento preventivo"}
  ]$j$::jsonb,
  quality_tests = $j$[
    {"name": "Estrés de CPU (60 min)", "result": "aprobado", "detail": "Máx. 78 °C, sin bajas de rendimiento"},
    {"name": "Memoria RAM (MemTest86, 4 pasadas)", "result": "aprobado", "detail": "0 errores"},
    {"name": "Salud del SSD (S.M.A.R.T.)", "result": "aprobado", "detail": "100 % de vida útil"},
    {"name": "Pantalla", "result": "aprobado", "detail": "0 píxeles muertos, sin manchas ni sangrado de luz"},
    {"name": "Teclado, touchpad y TrackPoint", "result": "aprobado", "detail": "Todas las teclas responden"},
    {"name": "Puertos USB, Thunderbolt y HDMI", "result": "aprobado", "detail": "Datos, video y carga verificados"},
    {"name": "Wi-Fi, Bluetooth y Ethernet", "result": "aprobado", "detail": "Conexión estable a 5 GHz"},
    {"name": "Cámara, micrófono y altavoces", "result": "aprobado", "detail": "Sin distorsión"},
    {"name": "Batería y carga", "result": "aprobado", "detail": "Autonomía medida: 7 h 40 min en uso de oficina"},
    {"name": "Lector de huellas", "result": "aprobado", "detail": "Registro y lectura correctos"}
  ]$j$::jsonb
where name = 'Lenovo ThinkPad T480 - Core i5 16GB RAM';

update products set
  description = 'Ultraportátil corporativo Dell Latitude 5420 (2021) en estado Como nuevo. Intel Core i7 de 11.ª generación con vPro, 16 GB DDR4-3200, SSD NVMe de 512 GB, pantalla Full HD IPS antirreflejo, 2 puertos Thunderbolt 4, Wi-Fi 6 y teclado retroiluminado. Perfecto para profesionales que necesitan potencia y movilidad.',
  brand = 'Dell',
  model = 'Latitude 5420 (P137G)',
  serial_number = 'DL-8H4QZ53',
  manufacture_year = 2021,
  condition_grade = 'como_nuevo',
  cosmetic_notes = 'Sin rayones ni marcas visibles en tapa, teclado ni pantalla. Conserva el aspecto de un equipo nuevo.',
  origin = 'Renovación de flota · empresa de consultoría, Medellín (único propietario)',
  refurbished_at = '2026-10-25',
  technician = 'Daniel González · Técnico certificado ReTech',
  warranty_months = 12,
  warranty_terms = 'Garantía extendida por estado Como nuevo. Cubre fallas de hardware y batería por debajo del 80 % de salud. No cubre golpes, líquidos ni manipulación por terceros.',
  e_waste_avoided_kg = 1.6,
  battery_details = $j${"type": "4 celdas Li-ion de 63 Wh (ExpressCharge)", "design_capacity_wh": 63, "full_charge_capacity_wh": 56.1, "cycles": 312, "replaced": false, "notes": "Batería original en buen estado. Carga rápida ExpressCharge: 80 % en 1 hora."}$j$::jsonb,
  data_wipe = $j${"standard": "NIST SP 800-88 Rev. 1 · Purge", "method": "Borrado criptográfico NVMe (Format NVM, SES=2) y verificación por muestreo de sectores.", "date": "2026-10-21", "certificate_id": "RTC-WIPE-2026-0437", "verified": true, "units": 1}$j$::jsonb,
  specs = $j$[
    {"group": "Procesador", "items": [
      {"label": "Modelo", "value": "Intel Core i7-1185G7 (11.ª generación, Tiger Lake)"},
      {"label": "Núcleos / hilos", "value": "4 núcleos / 8 hilos"},
      {"label": "Frecuencia", "value": "3,0 GHz base · hasta 4,8 GHz Turbo Boost"},
      {"label": "Caché", "value": "12 MB Intel Smart Cache"},
      {"label": "Tecnologías", "value": "Intel vPro, TPM 2.0"}
    ]},
    {"group": "Memoria y almacenamiento", "items": [
      {"label": "RAM", "value": "16 GB DDR4-3200 (2 × 8 GB)"},
      {"label": "Ranuras", "value": "2 SO-DIMM · ampliable hasta 64 GB"},
      {"label": "Almacenamiento", "value": "SSD M.2 NVMe PCIe 3.0 de 512 GB (Class 35)"},
      {"label": "Velocidad de lectura", "value": "Hasta 3.000 MB/s"}
    ]},
    {"group": "Pantalla y gráficos", "items": [
      {"label": "Pantalla", "value": "14\" Full HD IPS 1920 × 1080, antirreflejo, sin táctil"},
      {"label": "Brillo", "value": "250 nits · 45 % NTSC"},
      {"label": "Gráficos", "value": "Intel Iris Xe Graphics (integrada)"},
      {"label": "Salida externa", "value": "Hasta 4 monitores (HDMI + 2 Thunderbolt 4)"}
    ]},
    {"group": "Puertos y conectividad", "items": [
      {"label": "USB-A", "value": "2 × USB 3.2 Gen 1 (uno con PowerShare)"},
      {"label": "USB-C", "value": "2 × Thunderbolt 4 (40 Gbps, DisplayPort 1.4, Power Delivery)"},
      {"label": "Video", "value": "1 × HDMI 2.0"},
      {"label": "Red cableada", "value": "RJ-45 Gigabit Ethernet"},
      {"label": "Otros", "value": "Lector microSD, audio universal 3,5 mm, ranura Wedge Lock"},
      {"label": "Wi-Fi", "value": "Intel Wi-Fi 6 AX201 (802.11ax, 2 × 2)"},
      {"label": "Bluetooth", "value": "5.1"}
    ]},
    {"group": "Entrada, audio y seguridad", "items": [
      {"label": "Teclado", "value": "Español latinoamericano, retroiluminado"},
      {"label": "Apuntadores", "value": "Touchpad de precisión Microsoft"},
      {"label": "Cámara", "value": "HD 720p con obturador de privacidad"},
      {"label": "Audio", "value": "2 altavoces estéreo de 2 W, micrófonos con cancelación de ruido"},
      {"label": "Seguridad", "value": "Lector de huellas en el botón de encendido, TPM 2.0"}
    ]},
    {"group": "Sistema, energía y físico", "items": [
      {"label": "Sistema operativo", "value": "Windows 11 Pro 64 bits (licencia digital activada)"},
      {"label": "Cargador", "value": "Adaptador USB-C de 65 W (incluido)"},
      {"label": "Dimensiones", "value": "321,3 × 212 × 18,9 mm"},
      {"label": "Peso", "value": "1,36 kg"},
      {"label": "Resistencia", "value": "Certificación MIL-STD-810H"},
      {"label": "Incluye", "value": "Cargador original, guía rápida y certificado de borrado"}
    ]}
  ]$j$::jsonb,
  refurbishment_history = $j$[
    {"date": "2026-10-20", "stage": "recepcion", "title": "Recepción y registro", "detail": "Ingreso por renovación de flota. Equipo completo con cargador original."},
    {"date": "2026-10-21", "stage": "diagnostico", "title": "Diagnóstico de placa base", "detail": "Dell SupportAssist ePSA aprobado. Se detectó ruido en el ventilador por desgaste del rodamiento."},
    {"date": "2026-10-21", "stage": "borrado", "title": "Borrado seguro de datos", "detail": "Borrado criptográfico NIST 800-88 del SSD. Certificado RTC-WIPE-2026-0437."},
    {"date": "2026-10-23", "stage": "reparacion", "title": "Reemplazo del ventilador", "detail": "Instalación de ventilador nuevo original Dell y cambio de pasta térmica."},
    {"date": "2026-10-24", "stage": "actualizacion", "title": "BIOS y sistema", "detail": "BIOS actualizada a la versión 1.32.1, instalación limpia de Windows 11 Pro y controladores Dell."},
    {"date": "2026-10-25", "stage": "pruebas", "title": "Pruebas de calidad y certificación", "detail": "Superó las 10 pruebas de control de calidad. Funcionamiento silencioso confirmado."}
  ]$j$::jsonb,
  parts_replaced = $j$[
    {"part": "Ventilador de CPU", "original": "Ventilador con rodamiento desgastado (ruido)", "replacement": "Ventilador nuevo original Dell", "reason": "Ruido y riesgo de sobrecalentamiento"},
    {"part": "Pasta térmica", "original": "Pasta de fábrica", "replacement": "Arctic MX-4", "reason": "Mantenimiento preventivo"}
  ]$j$::jsonb,
  quality_tests = $j$[
    {"name": "Estrés de CPU (60 min)", "result": "aprobado", "detail": "Máx. 81 °C, sin bajas de rendimiento"},
    {"name": "Memoria RAM (MemTest86, 4 pasadas)", "result": "aprobado", "detail": "0 errores"},
    {"name": "Salud del SSD (S.M.A.R.T.)", "result": "aprobado", "detail": "94 % de vida útil"},
    {"name": "Pantalla", "result": "aprobado", "detail": "0 píxeles muertos, iluminación uniforme"},
    {"name": "Teclado y touchpad", "result": "aprobado", "detail": "Todas las teclas y la retroiluminación responden"},
    {"name": "Puertos USB, Thunderbolt 4 y HDMI", "result": "aprobado", "detail": "Datos, video y carga verificados"},
    {"name": "Wi-Fi 6, Bluetooth y Ethernet", "result": "aprobado", "detail": "Conexión estable a 5 GHz"},
    {"name": "Cámara, micrófono y altavoces", "result": "aprobado", "detail": "Obturador de privacidad funcional"},
    {"name": "Batería y carga", "result": "aprobado", "detail": "Autonomía medida: 9 h 10 min en uso de oficina"},
    {"name": "Lector de huellas", "result": "aprobado", "detail": "Registro y lectura correctos"}
  ]$j$::jsonb
where name = 'Dell Latitude 5420 - Core i7 16GB RAM';

update products set
  description = 'Lote corporativo de 5 laptops HP ProBook 440 G8 (2021) en Grado B, listo para PYMES, colegios o centros de estudio. Cada equipo tiene Intel Core i5 de 11.ª generación, 8 GB de RAM DDR4-3200, SSD NVMe de 256 GB, pantalla Full HD IPS y Windows 11 Pro. Se entregan con borrado certificado individual.',
  brand = 'HP',
  model = 'ProBook 440 G8 (2X7F3LA) · 5 unidades',
  serial_number = '5CD1287QK4 · 5CD1287QL9 · 5CD1287QM2 · 5CD1287QN6 · 5CD1287QP1',
  manufacture_year = 2021,
  condition_grade = 'grado_b',
  cosmetic_notes = 'Rayones leves visibles en las tapas de las 5 unidades y desgaste en el reposamanos de 2 equipos. Pantallas sin marcas. No afecta el funcionamiento.',
  origin = 'Retoma corporativa · empresa de logística, Cartagena (lote de flota)',
  refurbished_at = '2026-11-08',
  technician = 'Alejandro Rincón · Técnico certificado ReTech',
  warranty_months = 6,
  warranty_terms = 'Garantía individual por equipo. Cubre fallas de hardware y batería por debajo del 75 % de salud. No cubre golpes, líquidos ni manipulación por terceros.',
  e_waste_avoided_kg = 8.2,
  battery_details = $j${"type": "3 celdas Li-ion de 45 Wh (HP Fast Charge) por equipo", "design_capacity_wh": 45, "full_charge_capacity_wh": 39.6, "cycles": 405, "replaced": true, "notes": "Valores promedio del lote (rango 85 %–92 %). Se reemplazó 1 batería que estaba al 64 %."}$j$::jsonb,
  data_wipe = $j${"standard": "NIST SP 800-88 Rev. 1 · Purge", "method": "Borrado criptográfico NVMe en cada SSD, con verificación y certificado por número de serie.", "date": "2026-11-03", "certificate_id": "RTC-WIPE-2026-0501 a 0505", "verified": true, "units": 5}$j$::jsonb,
  specs = $j$[
    {"group": "Lote", "items": [
      {"label": "Cantidad", "value": "5 equipos idénticos"},
      {"label": "Seriales", "value": "5CD1287QK4, 5CD1287QL9, 5CD1287QM2, 5CD1287QN6, 5CD1287QP1"},
      {"label": "Accesorios", "value": "5 cargadores originales HP de 45 W"}
    ]},
    {"group": "Procesador", "items": [
      {"label": "Modelo", "value": "Intel Core i5-1135G7 (11.ª generación, Tiger Lake)"},
      {"label": "Núcleos / hilos", "value": "4 núcleos / 8 hilos"},
      {"label": "Frecuencia", "value": "2,4 GHz base · hasta 4,2 GHz Turbo Boost"},
      {"label": "Caché", "value": "8 MB Intel Smart Cache"}
    ]},
    {"group": "Memoria y almacenamiento", "items": [
      {"label": "RAM", "value": "8 GB DDR4-3200 (1 × 8 GB) por equipo"},
      {"label": "Ranuras", "value": "2 SO-DIMM · 1 libre, ampliable hasta 32 GB"},
      {"label": "Almacenamiento", "value": "SSD M.2 NVMe PCIe 3.0 de 256 GB por equipo"}
    ]},
    {"group": "Pantalla y gráficos", "items": [
      {"label": "Pantalla", "value": "14\" Full HD IPS 1920 × 1080, antirreflejo"},
      {"label": "Brillo", "value": "250 nits · 45 % NTSC"},
      {"label": "Gráficos", "value": "Intel Iris Xe Graphics (integrada)"}
    ]},
    {"group": "Puertos y conectividad", "items": [
      {"label": "USB-A", "value": "2 × USB 3.2 Gen 1"},
      {"label": "USB-C", "value": "1 × USB 3.2 Gen 2 (DisplayPort 1.4, Power Delivery)"},
      {"label": "Video", "value": "1 × HDMI 1.4b"},
      {"label": "Red cableada", "value": "RJ-45 Gigabit Ethernet"},
      {"label": "Otros", "value": "Audio combo 3,5 mm, conector de carga, ranura de seguridad"},
      {"label": "Wi-Fi", "value": "Intel Wi-Fi 6 AX201 (802.11ax, 2 × 2)"},
      {"label": "Bluetooth", "value": "5.0"}
    ]},
    {"group": "Entrada, audio y seguridad", "items": [
      {"label": "Teclado", "value": "Español latinoamericano, resistente a derrames"},
      {"label": "Cámara", "value": "HD 720p con micrófono dual"},
      {"label": "Audio", "value": "2 altavoces estéreo, audio Bang & Olufsen"},
      {"label": "Seguridad", "value": "Lector de huellas, TPM 2.0, HP Sure Start"}
    ]},
    {"group": "Sistema, energía y físico", "items": [
      {"label": "Sistema operativo", "value": "Windows 11 Pro 64 bits (licencias digitales activadas)"},
      {"label": "Cargador", "value": "Adaptador HP de 45 W por equipo"},
      {"label": "Dimensiones", "value": "323 × 214,6 × 19,9 mm"},
      {"label": "Peso", "value": "1,38 kg por equipo"}
    ]}
  ]$j$::jsonb,
  refurbishment_history = $j$[
    {"date": "2026-10-30", "stage": "recepcion", "title": "Recepción del lote", "detail": "Ingreso de 5 equipos con sus cargadores. Registro individual por serial."},
    {"date": "2026-10-31", "stage": "diagnostico", "title": "Auditoría técnica de los 5 equipos", "detail": "HP PC Hardware Diagnostics en cada unidad. 2 teclados con teclas fallando y 1 batería al 64 %."},
    {"date": "2026-11-03", "stage": "borrado", "title": "Borrado seguro de datos", "detail": "Borrado NIST 800-88 en los 5 SSD. Certificados RTC-WIPE-2026-0501 a 0505."},
    {"date": "2026-11-05", "stage": "reparacion", "title": "Reemplazo de teclados y batería", "detail": "2 teclados nuevos compatibles (QM2 y QN6) y 1 batería nueva (QL9)."},
    {"date": "2026-11-06", "stage": "limpieza", "title": "Mantenimiento preventivo", "detail": "Limpieza interna, cambio de pasta térmica y limpieza estética en los 5 equipos."},
    {"date": "2026-11-07", "stage": "actualizacion", "title": "BIOS y sistema", "detail": "BIOS HP actualizada e imagen limpia de Windows 11 Pro en cada equipo."},
    {"date": "2026-11-08", "stage": "pruebas", "title": "Pruebas de calidad y certificación", "detail": "Las 5 unidades superaron las 9 pruebas de control de calidad."}
  ]$j$::jsonb,
  parts_replaced = $j$[
    {"part": "Teclado (2 unidades)", "original": "Teclados con teclas sin respuesta", "replacement": "Teclados nuevos compatibles en español", "reason": "Falla funcional"},
    {"part": "Batería (1 unidad)", "original": "HP 45 Wh al 64 % de salud", "replacement": "Batería HP 45 Wh nueva", "reason": "Salud por debajo del 75 %"},
    {"part": "Pasta térmica (5 unidades)", "original": "Pasta de fábrica", "replacement": "Arctic MX-4", "reason": "Mantenimiento preventivo"}
  ]$j$::jsonb,
  quality_tests = $j$[
    {"name": "Estrés de CPU (30 min por equipo)", "result": "aprobado", "detail": "Máx. 84 °C en el lote"},
    {"name": "Memoria RAM (MemTest86)", "result": "aprobado", "detail": "0 errores en las 5 unidades"},
    {"name": "Salud de los SSD (S.M.A.R.T.)", "result": "aprobado", "detail": "Entre 88 % y 97 % de vida útil"},
    {"name": "Pantallas", "result": "aprobado", "detail": "0 píxeles muertos en las 5 unidades"},
    {"name": "Teclados y touchpads", "result": "aprobado", "detail": "Todas las teclas responden"},
    {"name": "Puertos USB, USB-C y HDMI", "result": "aprobado", "detail": "Datos, video y carga verificados"},
    {"name": "Wi-Fi, Bluetooth y Ethernet", "result": "aprobado", "detail": "Conexión estable"},
    {"name": "Cámara, micrófono y altavoces", "result": "aprobado", "detail": "Sin distorsión"},
    {"name": "Baterías y carga", "result": "aprobado", "detail": "Autonomía promedio: 6 h 30 min"}
  ]$j$::jsonb
where name = 'Lote Subasta: 5x HP ProBook 440 G8';

update products set
  description = 'Monitor profesional Dell UltraSharp 24 U2419HC (2019) en Grado A. Panel IPS de 23,8" Full HD con 99 % sRGB calibrado de fábrica, USB-C con carga de 65 W, HDMI, DisplayPort y hub USB. Base ajustable en altura, inclinación, giro y rotación vertical. Sin píxeles muertos.',
  brand = 'Dell',
  model = 'UltraSharp 24 U2419HC',
  serial_number = 'CN-0H6P2T-74261-9A3',
  manufacture_year = 2019,
  condition_grade = 'grado_a',
  cosmetic_notes = 'Panel sin rayones ni manchas. Marcas mínimas de uso en la base, solo visibles de cerca.',
  origin = 'Retoma corporativa · estudio de diseño, Barranquilla',
  refurbished_at = '2026-11-12',
  technician = 'Heybert Moreno · Técnico certificado ReTech',
  warranty_months = 6,
  warranty_terms = 'Cubre fallas del panel (incluidos píxeles muertos), fuente de poder y puertos. No cubre golpes, líquidos ni manipulación por terceros.',
  e_waste_avoided_kg = 6.2,
  battery_details = null,
  data_wipe = null,
  specs = $j$[
    {"group": "Panel", "items": [
      {"label": "Tamaño", "value": "23,8\" (60,5 cm) visibles"},
      {"label": "Tipo", "value": "IPS con retroiluminación LED, antirreflejo 3H"},
      {"label": "Resolución", "value": "1920 × 1080 Full HD a 60 Hz"},
      {"label": "Tiempo de respuesta", "value": "8 ms (normal) · 5 ms (rápido)"},
      {"label": "Brillo y contraste", "value": "250 cd/m² · 1000:1"},
      {"label": "Ángulos de visión", "value": "178° horizontal / 178° vertical"},
      {"label": "Color", "value": "99 % sRGB, 16,7 millones de colores, calibrado de fábrica"}
    ]},
    {"group": "Puertos", "items": [
      {"label": "USB-C", "value": "1 × USB-C (DisplayPort Alt Mode, datos y carga de 65 W)"},
      {"label": "Video", "value": "1 × HDMI 1.4 · 1 × DisplayPort 1.4 de entrada · 1 × DisplayPort de salida (MST)"},
      {"label": "Hub USB", "value": "4 × USB-A 3.2 Gen 1 (2 con carga BC 1.2)"},
      {"label": "Audio", "value": "Salida de audio 3,5 mm"}
    ]},
    {"group": "Ergonomía", "items": [
      {"label": "Altura", "value": "Ajustable 130 mm"},
      {"label": "Movimientos", "value": "Inclinación, giro y rotación vertical (pivote 90°)"},
      {"label": "Montaje", "value": "VESA 100 × 100 mm"},
      {"label": "Cuidado visual", "value": "ComfortView (filtro de luz azul), sin parpadeo"}
    ]},
    {"group": "Energía y físico", "items": [
      {"label": "Consumo", "value": "18 W típico · 0,3 W en espera"},
      {"label": "Dimensiones con base", "value": "537,8 × 365,5–495,5 × 166 mm"},
      {"label": "Peso con base", "value": "5,6 kg"},
      {"label": "Incluye", "value": "Base, cable de poder, cable USB-C, cable DisplayPort y reporte de calibración"}
    ]}
  ]$j$::jsonb,
  refurbishment_history = $j$[
    {"date": "2026-11-07", "stage": "recepcion", "title": "Recepción y registro", "detail": "Ingreso con base original y cables. Registro de serial y estado estético."},
    {"date": "2026-11-08", "stage": "diagnostico", "title": "Diagnóstico de panel y fuente", "detail": "Autodiagnóstico Dell aprobado. Revisión de condensadores de la fuente de poder sin abultamientos."},
    {"date": "2026-11-10", "stage": "limpieza", "title": "Limpieza y mantenimiento", "detail": "Limpieza del panel con solución antiestática y limpieza interna de rejillas."},
    {"date": "2026-11-11", "stage": "actualizacion", "title": "Firmware y calibración", "detail": "Firmware actualizado y verificación de calibración de color: Delta E promedio 1,8."},
    {"date": "2026-11-12", "stage": "pruebas", "title": "Pruebas de calidad y certificación", "detail": "Superó las 6 pruebas de control de calidad."}
  ]$j$::jsonb,
  parts_replaced = '[]'::jsonb,
  quality_tests = $j$[
    {"name": "Píxeles muertos (ISO 9241-307 clase I)", "result": "aprobado", "detail": "0 píxeles muertos o atascados"},
    {"name": "Uniformidad y sangrado de luz", "result": "aprobado", "detail": "Uniformidad dentro de tolerancia"},
    {"name": "Calibración de color", "result": "aprobado", "detail": "Delta E promedio 1,8 · 99 % sRGB"},
    {"name": "Entradas USB-C, HDMI y DisplayPort", "result": "aprobado", "detail": "Imagen estable en todas las entradas"},
    {"name": "Carga USB-C de 65 W y hub USB", "result": "aprobado", "detail": "Carga y datos verificados"},
    {"name": "Fuente de poder (4 h encendido continuo)", "result": "aprobado", "detail": "Sin parpadeos ni ruidos"}
  ]$j$::jsonb
where name = 'Monitor Dell UltraSharp 24" IPS';

-- (Opcional, recomendado) Pujas en tiempo real: publica la tabla products en Supabase Realtime.
-- Si no se ejecuta, la página de subasta igual se actualiza cada 15 segundos.
alter publication supabase_realtime add table products;
