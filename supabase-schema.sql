-- ╔══════════════════════════════════════════════════════════════════╗
-- ║  BankFlow — Schema SaaS (conversão de extratos bancários)          ║
-- ╚══════════════════════════════════════════════════════════════════╝

create extension if not exists pgcrypto;

-- ── profiles ──────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  plan_slug text default 'inicial',
  trial_ends_at timestamptz,
  is_demo boolean default false,
  created_at timestamptz default now()
);

-- ── Planos / assinaturas / eventos ────────────────────────────────────
create table if not exists public.app_plans (
  slug text primary key,
  name text not null,
  description text,
  price_month integer not null default 0,
  price_year integer not null default 0,
  stripe_price_month text,
  stripe_price_year text,
  features jsonb default '[]'::jsonb,
  limits jsonb default '{}'::jsonb,
  highlighted boolean default false,
  sort_order integer default 0
);

create table if not exists public.app_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan_slug text not null default 'inicial',
  status text not null default 'inactive',
  stripe_customer_id text,
  stripe_subscription_id text,
  cycle text,
  current_period_end timestamptz,
  refund_eligible_until timestamptz,
  cancel_at_period_end boolean default false,
  updated_at timestamptz default now()
);

create table if not exists public.app_payment_events (
  id text primary key,
  type text,
  user_id uuid,
  created_at timestamptz default now()
);

-- ── Conversões (cada extrato enviado) ─────────────────────────────────
create table if not exists public.conversions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  file_name text not null,
  file_type text,                       -- pdf | csv | ofx
  source text default 'upload',
  bank text,                            -- banco detectado
  pages integer default 1,
  status text default 'processing',     -- processing | done | error
  error text,
  tx_count integer default 0,
  total_credit integer default 0,       -- centavos
  total_debit integer default 0,        -- centavos
  period_start date,
  period_end date,
  created_at timestamptz default now()
);
create index if not exists idx_conv_user on public.conversions(user_id, created_at desc);

-- ── Transações extraídas ──────────────────────────────────────────────
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  conversion_id uuid not null references public.conversions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  tx_date date,
  description text,
  amount integer default 0,             -- centavos (negativo = débito)
  kind text default 'debit',            -- credit | debit
  balance integer,                      -- centavos (se disponível)
  category text,
  position integer default 0,
  created_at timestamptz default now()
);
create index if not exists idx_tx_conv on public.transactions(conversion_id, position);
create index if not exists idx_tx_user on public.transactions(user_id);

-- ── RLS ───────────────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.app_subscriptions enable row level security;
alter table public.app_plans enable row level security;
alter table public.conversions enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "own sub" on public.app_subscriptions;
create policy "own sub" on public.app_subscriptions for select using (auth.uid() = user_id);
drop policy if exists "plans public read" on public.app_plans;
create policy "plans public read" on public.app_plans for select using (true);
drop policy if exists "own conv" on public.conversions;
create policy "own conv" on public.conversions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "own tx" on public.transactions;
create policy "own tx" on public.transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ── Trigger: cria profile + subscription c/ trial 7 dias ──────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, plan_slug, trial_ends_at)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''), 'inicial', now() + interval '7 days')
  on conflict (id) do nothing;
  insert into public.app_subscriptions (user_id, plan_slug, status)
  values (new.id, 'inicial', 'trialing')
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── Grants (evita 42501 no PostgREST via service_role) ────────────────
grant usage on schema public to service_role, anon, authenticated;
grant all on all tables in schema public to service_role;
grant select on public.app_plans to anon, authenticated;

-- ── Seed dos planos ───────────────────────────────────────────────────
insert into public.app_plans (slug, name, description, price_month, price_year, stripe_price_month, stripe_price_year, highlighted, sort_order, features, limits)
values
  ('inicial', 'Inicial', 'Testar / uso pessoal', 0, 0, null, null, false, 0,
    '["10 páginas/mês","5 conversões/mês","Entrada: PDF, CSV, OFX","Exportar CSV","Data, descrição e valor","Histórico de 30 dias"]'::jsonb,
    '{"pages_month":10,"conversions_month":5,"inputs":["pdf","csv","ofx"],"exports":["csv"],"batch":false,"api":false,"members":1,"history_days":30,"white_label":false}'::jsonb),
  ('starter', 'Starter', 'Autônomo / MEI', 2900, 27800, 'price_1TmFKTJ6zI3Lognz5AXAZjgZ', 'price_1TmFKUJ6zI3LognzYQ0hk7e7', false, 1,
    '["150 páginas/mês","Conversões ilimitadas","Exportar CSV + Excel","Categorização automática","Detecção de saldo e tipo","Histórico de 12 meses"]'::jsonb,
    '{"pages_month":150,"conversions_month":-1,"inputs":["pdf","csv","ofx"],"exports":["csv","xlsx"],"batch":false,"api":false,"members":1,"history_days":365,"white_label":false}'::jsonb),
  ('pro', 'Pro', 'Contador / PME', 7900, 75800, 'price_1TmFKVJ6zI3LognzA4Oe9QgK', 'price_1TmFKXJ6zI3LognzdvNa5Vk4', true, 2,
    '["800 páginas/mês","Exportar CSV, Excel, OFX e QIF","Conversão em lote","Regras de categorização","API de integração","Mesclar extratos","3 usuários"]'::jsonb,
    '{"pages_month":800,"conversions_month":-1,"inputs":["pdf","csv","ofx","image"],"exports":["csv","xlsx","ofx","qif"],"batch":true,"api":true,"members":3,"history_days":-1,"white_label":false}'::jsonb),
  ('enterprise', 'Enterprise', 'Escritório de contabilidade', 24900, 239000, 'price_1TmFKYJ6zI3LognzUVy6w82a', 'price_1TmFKYJ6zI3LognzMhJORTnq', false, 3,
    '["Páginas ilimitadas","Usuários ilimitados","Marca própria (white-label)","SSO e auditoria","Webhooks e API ampliada","Retenção configurável","Gerente dedicado (SLA)"]'::jsonb,
    '{"pages_month":-1,"conversions_month":-1,"inputs":["pdf","csv","ofx","image"],"exports":["csv","xlsx","ofx","qif"],"batch":true,"api":true,"members":-1,"history_days":-1,"white_label":true}'::jsonb)
on conflict (slug) do update set
  name = excluded.name, description = excluded.description,
  price_month = excluded.price_month, price_year = excluded.price_year,
  stripe_price_month = excluded.stripe_price_month, stripe_price_year = excluded.stripe_price_year,
  highlighted = excluded.highlighted, sort_order = excluded.sort_order,
  features = excluded.features, limits = excluded.limits;

notify pgrst, 'reload schema';
