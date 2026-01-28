-- 1. Table des Produits (Inventory)
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) not null,
  name text not null,
  description text,
  price decimal(10,2) not null default 0.00,
  tax_rate decimal(5,2) not null default 20.00, -- TVA (souvent 20%)
  stock_quantity integer default 0,
  barcode text, -- Pour la douchette plus tard
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 2. Table des Lignes de Vente (Le détail du ticket)
-- Cette table lie un RDV (appointment) à plusieurs items (services ou produits)
create table if not exists sale_items (
  id uuid primary key default uuid_generate_v4(),
  tenant_id uuid references tenants(id) not null,
  
  appointment_id uuid references appointments(id) on delete cascade,
  
  -- L'item est SOIT un service, SOIT un produit
  item_type text not null check (item_type in ('service', 'product')),
  service_id uuid references services(id),
  product_id uuid references products(id),
  
  description text not null, -- Nom du service ou produit au moment de la vente (snapshot)
  
  quantity integer not null default 1,
  unit_price decimal(10,2) not null, -- Prix unitaire au moment de la vente
  tax_rate decimal(5,2) not null, -- TVA appliquée au moment de la vente
  total_price decimal(10,2) not null, -- (quantity * unit_price)
  
  created_at timestamptz default now()
);

-- Index pour la performance des stats finance
create index idx_sale_items_appointment on sale_items(appointment_id);
create index idx_sale_items_tenant on sale_items(tenant_id);
create index idx_products_tenant on products(tenant_id);
