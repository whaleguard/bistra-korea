-- BISTRA KOREA · v3 commerce: customers, addresses, cart sync, coupons, order items, shipments,
-- payments (Toss Payments + bank transfer), cancel / return / exchange claims, purchase confirmation.
-- Requires schema.sql + schema2.sql. All objects prefixed bistra_.

-- ---------- settings: richer mall config + business info ----------
update public.bistra_settings set value = jsonb_build_object(
    'open', coalesce((value->>'open')::boolean, false),
    'bank', coalesce(value->>'bank',''), 'account', coalesce(value->>'account',''), 'holder', coalesce(value->>'holder',''),
    'ship_fee', coalesce((value->>'ship_fee')::int, 3000), 'free_over', coalesce((value->>'free_over')::int, 50000),
    'notice', coalesce(value->>'notice',''),
    'jeju_fee', 3000, 'remote_fee', 5000,
    'remote_zips', '[["63000","63644","jeju"]]'::jsonb,
    'return_fee', 3000, 'exchange_fee', 6000,
    'return_days', 7, 'confirm_days', 7, 'bank_expire_days', 3,
    'pay_bank', true, 'pay_toss', false, 'toss_client_key', '',
    'return_addr', '', 'courier_default', 'cj') || value
  where key = 'mall';
insert into public.bistra_settings(key, value, is_public) values
  ('biz', '{"company":"","ceo":"","biz_no":"","mail_order_no":"","address":"","tel":"","email":"","cpo":"","hosting":"GitHub Pages / Supabase"}'::jsonb, true)
on conflict (key) do nothing;

-- ---------- customers ----------
create table if not exists public.bistra_customers (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  marketing boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bistra_cust_sizes check (length(name) <= 60 and length(phone) <= 30)
);
alter table public.bistra_customers enable row level security;
drop policy if exists bistra_cust_own on public.bistra_customers;
create policy bistra_cust_own on public.bistra_customers for all using (id = auth.uid() or public.bistra_is_admin()) with check (id = auth.uid());

create table if not exists public.bistra_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  label text not null default '',
  name text not null,
  phone text not null,
  zip text not null default '',
  addr1 text not null,
  addr2 text not null default '',
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  constraint bistra_addr_sizes check (length(label) <= 30 and length(name) <= 60 and length(phone) <= 30 and length(zip) <= 10 and length(addr1) <= 200 and length(addr2) <= 120)
);
create index if not exists bistra_addr_cust on public.bistra_addresses(customer_id);
alter table public.bistra_addresses enable row level security;
drop policy if exists bistra_addr_own on public.bistra_addresses;
create policy bistra_addr_own on public.bistra_addresses for all using (customer_id = auth.uid()) with check (customer_id = auth.uid());

create table if not exists public.bistra_carts (
  customer_id uuid primary key references auth.users(id) on delete cascade default auth.uid(),
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint bistra_cart_size check (jsonb_array_length(items) <= 50)
);
alter table public.bistra_carts enable row level security;
drop policy if exists bistra_cart_own on public.bistra_carts;
create policy bistra_cart_own on public.bistra_carts for all using (customer_id = auth.uid()) with check (customer_id = auth.uid());

-- ---------- coupons ----------
create table if not exists public.bistra_coupons (
  code text primary key,
  name text not null default '',
  kind text not null default 'amount' check (kind in ('amount','percent','ship')),
  value int not null default 0 check (value >= 0),
  min_order int not null default 0,
  max_discount int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  usage_limit int not null default 0,
  used_count int not null default 0,
  once_per_phone boolean not null default true,
  members_only boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.bistra_coupons enable row level security;
drop policy if exists bistra_coupon_admin on public.bistra_coupons;
create policy bistra_coupon_admin on public.bistra_coupons for all using (public.bistra_is_admin()) with check (public.bistra_can_edit());

-- ---------- orders: extend ----------
alter table public.bistra_orders drop constraint if exists bistra_orders_status_check;
alter table public.bistra_orders add constraint bistra_orders_status_check
  check (status in ('pending','paid','preparing','shipped','delivered','confirmed','cancelled','refunded'));
alter table public.bistra_orders
  add column if not exists customer_id uuid references auth.users(id) on delete set null,
  add column if not exists pay_method text not null default 'bank',
  add column if not exists pay_status text not null default 'ready',
  add column if not exists pay_detail jsonb not null default '{}'::jsonb,
  add column if not exists toss_payment_key text not null default '',
  add column if not exists coupon_code text not null default '',
  add column if not exists discount int not null default 0,
  add column if not exists remote_fee int not null default 0,
  add column if not exists refunded_amount int not null default 0,
  add column if not exists expires_at timestamptz,
  add column if not exists delivered_at timestamptz,
  add column if not exists confirmed_at timestamptz,
  add column if not exists order_name text not null default '';
alter table public.bistra_orders drop constraint if exists bistra_orders_pay_check;
alter table public.bistra_orders add constraint bistra_orders_pay_check
  check (pay_method in ('bank','toss') and pay_status in ('ready','waiting_deposit','paid','partial_cancelled','cancelled','failed','expired'));
create index if not exists bistra_orders_customer on public.bistra_orders(customer_id, created_at desc);

create table if not exists public.bistra_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.bistra_orders(id) on delete cascade,
  product_id uuid references public.bistra_products(id) on delete set null,
  merchant_id uuid references public.bistra_merchants(id) on delete set null,
  sku text not null default '',
  name text not null,
  option text not null default '',
  image text not null default '',
  price int not null,
  qty int not null check (qty > 0),
  amount int not null,
  status text not null default 'ordered' check (status in ('ordered','preparing','shipped','delivered','confirmed','cancelled','returned')),
  shipment_id uuid,
  created_at timestamptz not null default now()
);
create index if not exists bistra_oi_order on public.bistra_order_items(order_id);
create index if not exists bistra_oi_merchant on public.bistra_order_items(merchant_id);
alter table public.bistra_order_items enable row level security;
drop policy if exists bistra_oi_admin on public.bistra_order_items;
create policy bistra_oi_admin on public.bistra_order_items for select using (public.bistra_is_admin());
drop policy if exists bistra_oi_edit on public.bistra_order_items;
create policy bistra_oi_edit on public.bistra_order_items for update using (public.bistra_can_edit()) with check (public.bistra_can_edit());

create table if not exists public.bistra_shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.bistra_orders(id) on delete cascade,
  merchant_id uuid references public.bistra_merchants(id) on delete set null,
  kind text not null default 'order' check (kind in ('order','exchange')),
  courier text not null default '',
  tracking text not null default '',
  status text not null default 'shipped' check (status in ('shipped','delivered')),
  shipped_at timestamptz not null default now(),
  delivered_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists bistra_ship_order on public.bistra_shipments(order_id);
alter table public.bistra_shipments enable row level security;
drop policy if exists bistra_ship_admin on public.bistra_shipments;
create policy bistra_ship_admin on public.bistra_shipments for select using (public.bistra_is_admin());
drop policy if exists bistra_ship_edit on public.bistra_shipments;
create policy bistra_ship_edit on public.bistra_shipments for update using (public.bistra_can_edit()) with check (public.bistra_can_edit());

create table if not exists public.bistra_claims (
  id uuid primary key default gen_random_uuid(),
  claim_no text not null unique,
  order_id uuid not null references public.bistra_orders(id) on delete cascade,
  kind text not null check (kind in ('cancel','return','exchange')),
  status text not null default 'requested' check (status in ('requested','approved','collecting','collected','completed','rejected','withdrawn')),
  reason_code text not null default 'change_mind',
  reason text not null default '',
  photos text[] not null default '{}',
  items jsonb not null default '[]'::jsonb,
  fee_payer text not null default 'customer' check (fee_payer in ('customer','seller')),
  claim_fee int not null default 0,
  refund_amount int not null default 0,
  refund_account jsonb not null default '{}'::jsonb,
  pickup_courier text not null default '',
  pickup_tracking text not null default '',
  admin_memo text not null default '',
  reject_reason text not null default '',
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bistra_claims_order on public.bistra_claims(order_id);
create index if not exists bistra_claims_status on public.bistra_claims(status, created_at desc);
alter table public.bistra_claims enable row level security;
drop policy if exists bistra_claims_admin on public.bistra_claims;
create policy bistra_claims_admin on public.bistra_claims for select using (public.bistra_is_admin());
drop policy if exists bistra_claims_edit on public.bistra_claims;
create policy bistra_claims_edit on public.bistra_claims for update using (public.bistra_can_edit()) with check (public.bistra_can_edit());

-- claim photos: anyone may upload small images into claims/, only staff can read
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bistra-claims', 'bistra-claims', false, 5242880, array['image/jpeg','image/png','image/webp','image/heic'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic'];
drop policy if exists bistra_claimimg_insert on storage.objects;
create policy bistra_claimimg_insert on storage.objects for insert to anon, authenticated with check (bucket_id = 'bistra-claims' and (storage.foldername(name))[1] = 'claims');
drop policy if exists bistra_claimimg_read on storage.objects;
create policy bistra_claimimg_read on storage.objects for select using (bucket_id = 'bistra-claims' and public.bistra_is_admin());

-- ---------- helpers ----------
create or replace function public.bistra_digits(t text) returns text language sql immutable as $$ select regexp_replace(coalesce(t,''), '\D', '', 'g') $$;

-- extra shipping by postcode (Jeju / remote islands), ranges editable in mall settings
create or replace function public.bistra_remote_fee(p_zip text) returns int
language plpgsql stable security definer set search_path = public as $$
declare m jsonb; r jsonb; z text := public.bistra_digits(p_zip);
begin
  if length(z) <> 5 then return 0; end if;
  select value into m from bistra_settings where key = 'mall';
  for r in select * from jsonb_array_elements(coalesce(m->'remote_zips','[]'::jsonb)) loop
    if z between r->>0 and r->>1 then
      return case when r->>2 = 'jeju' then coalesce((m->>'jeju_fee')::int, 0) else coalesce((m->>'remote_fee')::int, 0) end;
    end if;
  end loop;
  return 0;
end $$;

-- coupon evaluation (no side effects)
create or replace function public.bistra_coupon_eval(p_code text, p_subtotal int, p_ship int, p_phone text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c record; d int := 0; code text := upper(trim(coalesce(p_code,'')));
begin
  if code = '' then return jsonb_build_object('ok', false, 'error', 'empty'); end if;
  select * into c from bistra_coupons where code = upper(trim(p_code));
  if not found or not c.active then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  if c.starts_at is not null and now() < c.starts_at then return jsonb_build_object('ok', false, 'error', 'not_started'); end if;
  if c.ends_at is not null and now() > c.ends_at then return jsonb_build_object('ok', false, 'error', 'expired'); end if;
  if c.usage_limit > 0 and c.used_count >= c.usage_limit then return jsonb_build_object('ok', false, 'error', 'sold_out'); end if;
  if c.members_only and auth.uid() is null then return jsonb_build_object('ok', false, 'error', 'members_only'); end if;
  if p_subtotal < c.min_order then return jsonb_build_object('ok', false, 'error', 'min_order', 'min_order', c.min_order); end if;
  if c.once_per_phone and length(public.bistra_digits(p_phone)) >= 7 and exists (
       select 1 from bistra_orders where coupon_code = c.code and public.bistra_digits(buyer_phone) = public.bistra_digits(p_phone)
         and status not in ('cancelled') and pay_status not in ('expired','failed')) then
    return jsonb_build_object('ok', false, 'error', 'used');
  end if;
  d := case c.kind when 'amount' then c.value when 'percent' then (p_subtotal * least(c.value, 100) / 100) else p_ship end;
  if c.kind = 'percent' and c.max_discount > 0 then d := least(d, c.max_discount); end if;
  d := least(d, case when c.kind = 'ship' then p_ship else p_subtotal end);
  return jsonb_build_object('ok', true, 'code', c.code, 'name', c.name, 'kind', c.kind, 'discount', d);
end $$;

create or replace function public.bistra_coupon_check(p_code text, p_subtotal int, p_phone text default '') returns jsonb
language sql stable security definer set search_path = public as $$ select public.bistra_coupon_eval(p_code, p_subtotal, 0, p_phone) $$;

-- restore stock for items that are still active, mark them cancelled
create or replace function public.bistra_release_items(p_order uuid, p_item_ids uuid[], p_new_status text) returns int
language plpgsql security definer set search_path = public as $$
declare it record; n int := 0;
begin
  for it in select * from bistra_order_items where order_id = p_order and (p_item_ids is null or id = any(p_item_ids))
             and status not in ('cancelled','returned') for update loop
    if it.product_id is not null then update bistra_products set stock = stock + it.qty, updated_at = now() where id = it.product_id; end if;
    update bistra_order_items set status = p_new_status where id = it.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- derive the order-level status from its items
create or replace function public.bistra_order_recalc(p_order uuid) returns text
language plpgsql security definer set search_path = public as $$
declare o record; total int; act int; s text;
begin
  select * into o from bistra_orders where id = p_order for update;
  if not found then return null; end if;
  select count(*), count(*) filter (where status not in ('cancelled','returned')) into total, act from bistra_order_items where order_id = p_order;
  if total = 0 then return o.status; end if;
  if act = 0 then
    s := case when o.refunded_amount > 0 or exists (select 1 from bistra_order_items where order_id = p_order and status = 'returned') then 'refunded' else 'cancelled' end;
  elsif o.status = 'pending' then s := 'pending';
  elsif not exists (select 1 from bistra_order_items where order_id = p_order and status not in ('cancelled','returned','confirmed')) then s := 'confirmed';
  elsif not exists (select 1 from bistra_order_items where order_id = p_order and status not in ('cancelled','returned','confirmed','delivered')) then s := 'delivered';
  elsif exists (select 1 from bistra_order_items where order_id = p_order and status in ('shipped','delivered','confirmed')) then s := 'shipped';
  elsif exists (select 1 from bistra_order_items where order_id = p_order and status = 'preparing') then s := 'preparing';
  else s := 'paid';
  end if;
  if s is distinct from o.status then
    update bistra_orders set status = s,
      delivered_at = case when s = 'delivered' and delivered_at is null then now() else delivered_at end,
      confirmed_at = case when s = 'confirmed' and confirmed_at is null then now() else confirmed_at end,
      cancelled_at = case when s in ('cancelled','refunded') and cancelled_at is null then now() else cancelled_at end
    where id = p_order;
  end if;
  return s;
end $$;

-- housekeeping: expire unpaid orders, auto-confirm delivered items (cheap, called from several RPCs)
create or replace function public.bistra_maintain() returns void
language plpgsql security definer set search_path = public as $$
declare m jsonb; o record;
begin
  select value into m from bistra_settings where key = 'mall';
  for o in select id from bistra_orders where status = 'pending' and pay_method = 'toss' and pay_status = 'ready'
             and expires_at is not null and expires_at < now() limit 50 for update skip locked loop
    perform bistra_release_items(o.id, null, 'cancelled');
    update bistra_orders set pay_status = 'expired', status = 'cancelled', cancelled_at = now() where id = o.id;
  end loop;
  for o in select id from bistra_orders where status = 'pending' and pay_status in ('ready','waiting_deposit')
             and (pay_method = 'bank' or pay_status = 'waiting_deposit')
             and coalesce(expires_at, created_at + make_interval(days => coalesce((m->>'bank_expire_days')::int, 3))) < now() limit 50 for update skip locked loop
    perform bistra_release_items(o.id, null, 'cancelled');
    update bistra_orders set pay_status = 'expired', status = 'cancelled', cancelled_at = now() where id = o.id;
  end loop;
  for o in select distinct oi.order_id id from bistra_order_items oi join bistra_shipments s on s.id = oi.shipment_id
             where oi.status = 'delivered' and s.delivered_at < now() - make_interval(days => coalesce((m->>'confirm_days')::int, 7))
               and not exists (select 1 from bistra_claims c where c.order_id = oi.order_id and c.status in ('requested','approved','collecting','collected'))
             limit 50 loop
    update bistra_order_items set status = 'confirmed' where order_id = o.id and status = 'delivered';
    perform bistra_order_recalc(o.id);
  end loop;
end $$;

-- ---------- place order v3 ----------
create or replace function public.bistra_place_order3(p_items jsonb, p_buyer jsonb, p_pay text default 'bank', p_coupon text default '', p_lang text default 'ko')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  m jsonb; it jsonb; pr record; qty int; sub int := 0; fee int; rfee int; disc int := 0; cp jsonb; no text; oid uuid; oname text; cnt int := 0;
  phone text := left(trim(coalesce(p_buyer->>'phone','')), 30); lines jsonb := '[]'::jsonb; first_name text;
begin
  perform bistra_maintain();
  select value into m from bistra_settings where key = 'mall';
  if m is null or coalesce((m->>'open')::boolean, false) = false then raise exception 'mall closed'; end if;
  if p_pay not in ('bank','toss') then raise exception 'bad pay'; end if;
  if p_pay = 'bank' and not coalesce((m->>'pay_bank')::boolean, true) then raise exception 'pay disabled'; end if;
  if p_pay = 'toss' and not (coalesce((m->>'pay_toss')::boolean, false) and coalesce(m->>'toss_client_key','') <> '') then raise exception 'pay disabled'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then raise exception 'bad items'; end if;
  if length(trim(coalesce(p_buyer->>'name',''))) < 1 or length(public.bistra_digits(phone)) < 9
     or length(trim(coalesce(p_buyer->>'address',''))) < 3 or length(public.bistra_digits(p_buyer->>'zip')) <> 5 then raise exception 'bad buyer'; end if;
  if coalesce((p_buyer->>'consent')::boolean, false) = false then raise exception 'consent required'; end if;
  if (select count(*) from bistra_orders where public.bistra_digits(buyer_phone) = public.bistra_digits(phone) and created_at > now() - interval '10 minutes') >= 5 then raise exception 'too many requests'; end if;
  no := 'BM-' || to_char(now() at time zone 'Asia/Seoul', 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));
  insert into bistra_orders(order_no, buyer_name, buyer_phone, buyer_email, zip, address, address2, memo, depositor, items, lang, customer_id, pay_method, pay_status, expires_at)
  values (no, left(trim(p_buyer->>'name'), 60), phone, left(coalesce(p_buyer->>'email',''), 160), left(public.bistra_digits(p_buyer->>'zip'), 5),
          left(trim(p_buyer->>'address'), 200), left(coalesce(p_buyer->>'address2',''), 120), left(coalesce(p_buyer->>'memo',''), 300),
          left(coalesce(nullif(trim(p_buyer->>'depositor'),''), trim(p_buyer->>'name')), 60), '[]'::jsonb, left(coalesce(p_lang,'ko'), 5), auth.uid(), p_pay, 'ready',
          case when p_pay = 'toss' then now() + interval '30 minutes' else now() + make_interval(days => coalesce((m->>'bank_expire_days')::int, 3)) end)
  returning id into oid;
  for it in select * from jsonb_array_elements(p_items) loop
    qty := greatest(1, least(coalesce((it->>'qty')::int, 1), 99));
    select * into pr from bistra_products where id = (it->>'id')::uuid and status = 'live' for update;
    if not found then raise exception 'product unavailable'; end if;
    if pr.stock < qty then raise exception 'out of stock: %', pr.name; end if;
    update bistra_products set stock = stock - qty, updated_at = now() where id = pr.id;
    insert into bistra_order_items(order_id, product_id, merchant_id, sku, name, option, image, price, qty, amount)
    values (oid, pr.id, pr.merchant_id, pr.sku, pr.name, left(coalesce(it->>'option',''), 80), pr.image, pr.price, qty, pr.price * qty);
    lines := lines || jsonb_build_object('id', pr.id, 'merchant_id', pr.merchant_id, 'sku', pr.sku, 'name', pr.name, 'option', left(coalesce(it->>'option',''), 80), 'price', pr.price, 'qty', qty, 'amount', pr.price * qty);
    sub := sub + pr.price * qty; cnt := cnt + 1;
    if first_name is null then first_name := pr.name; end if;
  end loop;
  fee := case when coalesce((m->>'free_over')::int, 0) > 0 and sub >= (m->>'free_over')::int then 0 else coalesce((m->>'ship_fee')::int, 0) end;
  rfee := public.bistra_remote_fee(p_buyer->>'zip');
  if coalesce(p_coupon,'') <> '' then
    cp := public.bistra_coupon_eval(p_coupon, sub, fee, phone);
    if not coalesce((cp->>'ok')::boolean, false) then raise exception 'coupon %', cp->>'error'; end if;
    disc := (cp->>'discount')::int;
    update bistra_coupons set used_count = used_count + 1 where code = cp->>'code';
  end if;
  oname := left(first_name, 40) || case when cnt > 1 then ' 외 ' || (cnt - 1) || '건' else '' end;
  update bistra_orders set items = lines, subtotal = sub, ship_fee = fee, remote_fee = rfee, discount = disc,
         total = sub + fee + rfee - disc, coupon_code = coalesce(cp->>'code',''), order_name = oname,
         pay_status = case when p_pay = 'bank' then 'waiting_deposit' else 'ready' end
   where id = oid;
  return jsonb_build_object('order_no', no, 'order_name', oname, 'total', sub + fee + rfee - disc, 'subtotal', sub, 'ship_fee', fee, 'remote_fee', rfee, 'discount', disc,
                            'pay', p_pay, 'bank', m->>'bank', 'account', m->>'account', 'holder', m->>'holder',
                            'expires_at', (select expires_at from bistra_orders where id = oid));
end $$;

-- order detail for the buyer (order no + phone, or the signed-in owner)
create or replace function public.bistra_order_detail(p_no text, p_phone text default '') returns jsonb
language plpgsql security definer set search_path = public as $$
declare o record;
begin
  perform bistra_maintain();
  select * into o from bistra_orders where order_no = upper(trim(p_no))
    and ((auth.uid() is not null and customer_id = auth.uid()) or (length(public.bistra_digits(p_phone)) >= 7 and public.bistra_digits(buyer_phone) = public.bistra_digits(p_phone)));
  if not found then return null; end if;
  return jsonb_build_object(
    'order_no', o.order_no, 'status', o.status, 'pay_method', o.pay_method, 'pay_status', o.pay_status,
    'pay_detail', o.pay_detail - 'raw', 'order_name', o.order_name,
    'subtotal', o.subtotal, 'ship_fee', o.ship_fee, 'remote_fee', o.remote_fee, 'discount', o.discount, 'total', o.total, 'refunded', o.refunded_amount,
    'coupon', o.coupon_code, 'created_at', o.created_at, 'paid_at', o.paid_at, 'delivered_at', o.delivered_at, 'confirmed_at', o.confirmed_at, 'expires_at', o.expires_at,
    'buyer', jsonb_build_object('name', o.buyer_name, 'phone', o.buyer_phone, 'email', o.buyer_email),
    'ship', jsonb_build_object('zip', o.zip, 'address', o.address, 'address2', o.address2, 'memo', o.memo),
    'bank', (select jsonb_build_object('bank', value->>'bank', 'account', value->>'account', 'holder', value->>'holder') from bistra_settings where key = 'mall'),
    'items', (select coalesce(jsonb_agg(jsonb_build_object('id', i.id, 'product_id', i.product_id, 'name', i.name, 'option', i.option, 'image', i.image, 'price', i.price, 'qty', i.qty,
                'amount', i.amount, 'status', i.status, 'shipment', i.shipment_id) order by i.created_at), '[]') from bistra_order_items i where i.order_id = o.id),
    'shipments', (select coalesce(jsonb_agg(jsonb_build_object('id', s.id, 'kind', s.kind, 'courier', s.courier, 'tracking', s.tracking, 'status', s.status, 'shipped_at', s.shipped_at, 'delivered_at', s.delivered_at) order by s.shipped_at), '[]') from bistra_shipments s where s.order_id = o.id),
    'claims', (select coalesce(jsonb_agg(jsonb_build_object('claim_no', c.claim_no, 'kind', c.kind, 'status', c.status, 'reason_code', c.reason_code, 'reason', c.reason, 'items', c.items,
                'fee', c.claim_fee, 'fee_payer', c.fee_payer, 'refund', c.refund_amount, 'reject_reason', c.reject_reason, 'pickup_courier', c.pickup_courier, 'pickup_tracking', c.pickup_tracking,
                'created_at', c.created_at, 'completed_at', c.completed_at) order by c.created_at), '[]') from bistra_claims c where c.order_id = o.id)
  );
end $$;

create or replace function public.bistra_my_orders() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('order_no', o.order_no, 'status', o.status, 'pay_status', o.pay_status, 'order_name', o.order_name, 'total', o.total,
           'created_at', o.created_at, 'image', (select image from bistra_order_items i where i.order_id = o.id order by created_at limit 1),
           'open_claims', (select count(*) from bistra_claims c where c.order_id = o.id and c.status in ('requested','approved','collecting','collected'))) order by o.created_at desc), '[]')
  from bistra_orders o where auth.uid() is not null and o.customer_id = auth.uid() and o.pay_status not in ('expired')
$$;

-- buyer: cancel / return / exchange request
create or replace function public.bistra_claim_request(p_no text, p_phone text, p_kind text, p_items jsonb, p_reason_code text, p_reason text,
                                                      p_photos text[] default '{}', p_refund jsonb default '{}'::jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o record; m jsonb; it jsonb; oi record; ids uuid[] := '{}'; sel jsonb := '[]'::jsonb; amt int := 0; payer text; fee int := 0; cno text; cid uuid;
  seller_reasons text[] := array['defect','wrong_item','damaged','late'];
begin
  perform bistra_maintain();
  select * into o from bistra_orders where order_no = upper(trim(p_no))
    and ((auth.uid() is not null and customer_id = auth.uid()) or (length(public.bistra_digits(p_phone)) >= 7 and public.bistra_digits(buyer_phone) = public.bistra_digits(p_phone)))
    for update;
  if not found then raise exception 'order not found'; end if;
  if p_kind not in ('cancel','return','exchange') then raise exception 'bad kind'; end if;
  if (select count(*) from bistra_claims where order_id = o.id and created_at > now() - interval '1 hour') >= 5 then raise exception 'too many requests'; end if;
  select value into m from bistra_settings where key = 'mall';
  for it in select * from jsonb_array_elements(coalesce(p_items,'[]'::jsonb)) loop
    select * into oi from bistra_order_items where id = (it->>'id')::uuid and order_id = o.id;
    if not found then raise exception 'bad item'; end if;
    if exists (select 1 from bistra_claims c, jsonb_array_elements(c.items) x where c.order_id = o.id and c.status in ('requested','approved','collecting','collected') and (x->>'id')::uuid = oi.id) then
      raise exception 'claim in progress';
    end if;
    if p_kind = 'cancel' and oi.status not in ('ordered','preparing') then raise exception 'cannot cancel'; end if;
    if p_kind in ('return','exchange') then
      if oi.status not in ('shipped','delivered') then raise exception 'cannot return'; end if;
      if oi.status = 'delivered' and exists (select 1 from bistra_shipments s where s.id = oi.shipment_id and s.delivered_at < now() - make_interval(days => coalesce((m->>'return_days')::int, 7)))
         and not (p_reason_code = any(seller_reasons)) then raise exception 'return period over'; end if;
    end if;
    ids := ids || oi.id;
    sel := sel || jsonb_build_object('id', oi.id, 'name', oi.name, 'option', oi.option, 'qty', oi.qty, 'amount', oi.amount);
    amt := amt + oi.amount;
  end loop;
  if array_length(ids, 1) is null then raise exception 'no items'; end if;
  cno := 'BC-' || to_char(now() at time zone 'Asia/Seoul', 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 6));

  -- unpaid order: cancel immediately, nothing to refund
  if p_kind = 'cancel' and o.status = 'pending' then
    perform bistra_release_items(o.id, ids, 'cancelled');
    insert into bistra_claims(claim_no, order_id, kind, status, reason_code, reason, items, completed_at)
    values (cno, o.id, 'cancel', 'completed', left(coalesce(p_reason_code,''), 30), left(coalesce(p_reason,''), 1000), sel, now());
    if not exists (select 1 from bistra_order_items where order_id = o.id and status not in ('cancelled','returned')) then
      update bistra_orders set pay_status = 'cancelled' where id = o.id;
    else
      update bistra_orders set subtotal = subtotal - amt, total = greatest(0, total - amt) where id = o.id;
    end if;
    perform bistra_order_recalc(o.id);
    return jsonb_build_object('claim_no', cno, 'status', 'completed');
  end if;

  payer := case when p_reason_code = any(seller_reasons) then 'seller' else 'customer' end;
  if p_kind = 'return' and payer = 'customer' then fee := coalesce((m->>'return_fee')::int, 0)
      + case when not exists (select 1 from bistra_order_items where order_id = o.id and status not in ('cancelled','returned') and not (id = any(ids))) and o.ship_fee = 0 then coalesce((m->>'ship_fee')::int, 0) else 0 end;
  elsif p_kind = 'exchange' and payer = 'customer' then fee := coalesce((m->>'exchange_fee')::int, 0);
  end if;
  insert into bistra_claims(claim_no, order_id, kind, reason_code, reason, photos, items, fee_payer, claim_fee, refund_amount, refund_account)
  values (cno, o.id, p_kind, left(coalesce(p_reason_code,''), 30), left(coalesce(p_reason,''), 1000), coalesce(p_photos[1:5], '{}'), sel, payer, fee,
          case when p_kind = 'exchange' then 0 else greatest(0, amt
               - case when o.subtotal > 0 then (o.discount * amt / o.subtotal) else 0 end
               + case when p_kind = 'cancel' and not exists (select 1 from bistra_order_items where order_id = o.id and status not in ('cancelled','returned') and not (id = any(ids))) then o.ship_fee + o.remote_fee else 0 end
               - case when p_kind = 'return' then fee else 0 end) end,
          case when o.pay_method = 'bank' or o.pay_detail->>'method' = '가상계좌' then
            jsonb_build_object('bank', left(coalesce(p_refund->>'bank',''), 30), 'account', left(coalesce(p_refund->>'account',''), 40), 'holder', left(coalesce(p_refund->>'holder',''), 30))
          else '{}'::jsonb end)
  returning id into cid;
  return jsonb_build_object('claim_no', cno, 'status', 'requested', 'fee', fee, 'fee_payer', payer);
end $$;

create or replace function public.bistra_claim_withdraw(p_no text, p_phone text, p_claim text) returns boolean
language plpgsql security definer set search_path = public as $$
declare o record;
begin
  select * into o from bistra_orders where order_no = upper(trim(p_no))
    and ((auth.uid() is not null and customer_id = auth.uid()) or (length(public.bistra_digits(p_phone)) >= 7 and public.bistra_digits(buyer_phone) = public.bistra_digits(p_phone)));
  if not found then raise exception 'order not found'; end if;
  update bistra_claims set status = 'withdrawn', updated_at = now() where claim_no = upper(trim(p_claim)) and order_id = o.id and status = 'requested';
  return found;
end $$;

-- buyer: purchase confirmation
create or replace function public.bistra_confirm_purchase(p_no text, p_phone text, p_item uuid default null) returns text
language plpgsql security definer set search_path = public as $$
declare o record;
begin
  select * into o from bistra_orders where order_no = upper(trim(p_no))
    and ((auth.uid() is not null and customer_id = auth.uid()) or (length(public.bistra_digits(p_phone)) >= 7 and public.bistra_digits(buyer_phone) = public.bistra_digits(p_phone)));
  if not found then raise exception 'order not found'; end if;
  update bistra_order_items set status = 'confirmed' where order_id = o.id and status in ('shipped','delivered') and (p_item is null or id = p_item);
  return public.bistra_order_recalc(o.id);
end $$;

-- ---------- admin operations ----------
create or replace function public.bistra_admin_mark_paid(p_order uuid) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.bistra_can_edit() then raise exception 'not allowed'; end if;
  update bistra_orders set pay_status = 'paid', paid_at = coalesce(paid_at, now()), expires_at = null where id = p_order and status = 'pending';
  if not found then raise exception 'not pending'; end if;
  update bistra_orders set status = 'paid' where id = p_order;
  return 'paid';
end $$;

create or replace function public.bistra_admin_prepare(p_order uuid) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.bistra_can_edit() then raise exception 'not allowed'; end if;
  update bistra_order_items set status = 'preparing' where order_id = p_order and status = 'ordered'
    and exists (select 1 from bistra_orders where id = p_order and status <> 'pending');
  return public.bistra_order_recalc(p_order);
end $$;

-- ship items (all remaining, or only one merchant's, or a given list)
create or replace function public.bistra_admin_ship(p_order uuid, p_courier text, p_tracking text, p_merchant uuid default null, p_items uuid[] default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare sid uuid;
begin
  if not public.bistra_can_edit() then raise exception 'not allowed'; end if;
  if exists (select 1 from bistra_orders where id = p_order and status = 'pending') then raise exception 'unpaid'; end if;
  if not exists (select 1 from bistra_order_items where order_id = p_order and status in ('ordered','preparing')
                 and (p_merchant is null or merchant_id = p_merchant) and (p_items is null or id = any(p_items))) then raise exception 'nothing to ship'; end if;
  insert into bistra_shipments(order_id, merchant_id, courier, tracking) values (p_order, p_merchant, left(coalesce(p_courier,''), 20), left(trim(coalesce(p_tracking,'')), 40)) returning id into sid;
  update bistra_order_items set status = 'shipped', shipment_id = sid where order_id = p_order and status in ('ordered','preparing')
    and (p_merchant is null or merchant_id = p_merchant) and (p_items is null or id = any(p_items));
  update bistra_orders set shipped_at = coalesce(shipped_at, now()), courier = left(coalesce(p_courier,''), 20), tracking = left(trim(coalesce(p_tracking,'')), 40) where id = p_order;
  perform public.bistra_order_recalc(p_order);
  return sid;
end $$;

-- bulk tracking upload: [{order_no, courier, tracking}]
create or replace function public.bistra_admin_ship_bulk(p_rows jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb; oid uuid; ok int := 0; bad jsonb := '[]'::jsonb;
begin
  if not public.bistra_can_edit() then raise exception 'not allowed'; end if;
  for r in select * from jsonb_array_elements(p_rows) loop
    select id into oid from bistra_orders where order_no = upper(trim(r->>'order_no'));
    begin
      if oid is null then raise exception 'not found'; end if;
      perform public.bistra_admin_ship(oid, r->>'courier', r->>'tracking');
      ok := ok + 1;
    exception when others then bad := bad || jsonb_build_object('order_no', r->>'order_no', 'error', sqlerrm);
    end;
  end loop;
  return jsonb_build_object('ok', ok, 'failed', bad);
end $$;

create or replace function public.bistra_admin_delivered(p_shipment uuid) returns text
language plpgsql security definer set search_path = public as $$
declare oid uuid;
begin
  if not public.bistra_can_edit() then raise exception 'not allowed'; end if;
  update bistra_shipments set status = 'delivered', delivered_at = coalesce(delivered_at, now()) where id = p_shipment returning order_id into oid;
  update bistra_order_items set status = 'delivered' where shipment_id = p_shipment and status = 'shipped';
  return public.bistra_order_recalc(oid);
end $$;

-- claim workflow; 'complete' for refunds of card payments is done by the bistra-pay edge function (service role)
create or replace function public.bistra_claim_finalize(p_claim uuid, p_refund int, p_pay_detail jsonb default null) returns text
language plpgsql security definer set search_path = public as $$
declare c record; ids uuid[];
begin
  if not (public.bistra_can_edit() or coalesce(auth.jwt()->>'role','') = 'service_role') then raise exception 'not allowed'; end if;
  select * into c from bistra_claims where id = p_claim for update;
  if not found or c.status in ('completed','rejected','withdrawn') then raise exception 'claim closed'; end if;
  select array_agg((x->>'id')::uuid) into ids from jsonb_array_elements(c.items) x;
  if c.kind in ('cancel','return') then
    perform bistra_release_items(c.order_id, ids, case when c.kind = 'cancel' then 'cancelled' else 'returned' end);
    update bistra_orders set refunded_amount = refunded_amount + greatest(0, coalesce(p_refund, c.refund_amount)),
           pay_status = case when pay_method = 'toss' and p_pay_detail is not null then
                          case when not exists (select 1 from bistra_order_items where order_id = c.order_id and status not in ('cancelled','returned')) then 'cancelled' else 'partial_cancelled' end
                        else pay_status end,
           pay_detail = case when p_pay_detail is not null then pay_detail || jsonb_build_object('cancels', coalesce(pay_detail->'cancels','[]'::jsonb) || p_pay_detail) else pay_detail end
     where id = c.order_id;
  end if;
  update bistra_claims set status = 'completed', refund_amount = case when c.kind = 'exchange' then 0 else greatest(0, coalesce(p_refund, c.refund_amount)) end,
         completed_at = now(), updated_at = now() where id = p_claim;
  perform bistra_order_recalc(c.order_id);
  return 'completed';
end $$;

create or replace function public.bistra_claim_set(p_claim uuid, p_status text, p_memo text default null, p_reject text default null,
                                                  p_refund int default null, p_fee int default null, p_payer text default null,
                                                  p_pickup_courier text default null, p_pickup_tracking text default null) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not public.bistra_can_edit() then raise exception 'not allowed'; end if;
  if p_status not in ('requested','approved','collecting','collected','rejected') then raise exception 'bad status'; end if;
  update bistra_claims set status = p_status, admin_memo = coalesce(p_memo, admin_memo), reject_reason = coalesce(p_reject, reject_reason),
         refund_amount = coalesce(p_refund, refund_amount), claim_fee = coalesce(p_fee, claim_fee), fee_payer = coalesce(p_payer, fee_payer),
         pickup_courier = coalesce(p_pickup_courier, pickup_courier), pickup_tracking = coalesce(p_pickup_tracking, pickup_tracking), updated_at = now()
   where id = p_claim and status not in ('completed','withdrawn');
  if not found then raise exception 'claim closed'; end if;
  return p_status;
end $$;

-- exchange: send the replacement and close the claim
create or replace function public.bistra_claim_exchange_ship(p_claim uuid, p_courier text, p_tracking text) returns text
language plpgsql security definer set search_path = public as $$
declare c record;
begin
  if not public.bistra_can_edit() then raise exception 'not allowed'; end if;
  select * into c from bistra_claims where id = p_claim and kind = 'exchange' for update;
  if not found or c.status in ('completed','rejected','withdrawn') then raise exception 'claim closed'; end if;
  insert into bistra_shipments(order_id, kind, courier, tracking) values (c.order_id, 'exchange', left(coalesce(p_courier,''),20), left(trim(coalesce(p_tracking,'')),40));
  update bistra_claims set status = 'completed', completed_at = now(), updated_at = now() where id = p_claim;
  return 'completed';
end $$;

-- direct status edits by staff keep items/stock consistent
create or replace function public.bistra_order_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    if new.status in ('cancelled','refunded') and old.status not in ('cancelled','refunded') then
      if exists (select 1 from bistra_order_items where order_id = old.id) then
        perform bistra_release_items(old.id, null, case when new.status = 'refunded' then 'returned' else 'cancelled' end);
      end if;
      new.cancelled_at := coalesce(new.cancelled_at, now());
    end if;
    if new.status = 'paid' and old.paid_at is null then new.paid_at := now(); new.pay_status := case when new.pay_status in ('ready','waiting_deposit') then 'paid' else new.pay_status end; end if;
    if new.status = 'shipped' and old.shipped_at is null then new.shipped_at := now(); end if;
  end if;
  return new;
end $$;

-- settlements now read order items (net of cancels / returns)
create or replace function public.bistra_settle_generate(p_start date, p_end date)
returns int language plpgsql security definer set search_path = public as $$
declare r record; n int := 0;
begin
  if not public.bistra_can_edit() then raise exception 'not allowed'; end if;
  for r in
    with li as (
      select i.merchant_id mid, o.order_no, i.status, i.amount amt, i.name pname, i.qty
      from bistra_order_items i join bistra_orders o on o.id = i.order_id
      where (coalesce(o.paid_at, o.created_at) at time zone 'Asia/Seoul')::date between p_start and p_end
        and o.pay_status in ('paid','partial_cancelled','cancelled') and o.paid_at is not null and i.merchant_id is not null
    )
    select m.id, m.commission_rate,
           coalesce(sum(li.amt) filter (where li.status not in ('cancelled','returned')), 0) gross,
           coalesce(sum(li.amt) filter (where li.status = 'returned'), 0) refunds,
           count(distinct li.order_no) filter (where li.status not in ('cancelled','returned')) cnt,
           coalesce(jsonb_agg(jsonb_build_object('order_no', li.order_no, 'name', li.pname, 'qty', li.qty, 'amount', li.amt, 'status', li.status)), '[]') lines
    from bistra_merchants m join li on li.mid = m.id
    group by m.id, m.commission_rate
  loop
    insert into bistra_settlements(merchant_id, period_start, period_end, gross, refunds, commission_rate, commission, payout, orders_count, lines)
    values (r.id, p_start, p_end, r.gross, r.refunds, r.commission_rate, round(r.gross * r.commission_rate / 100), r.gross - round(r.gross * r.commission_rate / 100), r.cnt, r.lines)
    on conflict (merchant_id, period_start, period_end) do update
      set gross = excluded.gross, refunds = excluded.refunds, commission_rate = excluded.commission_rate, commission = excluded.commission,
          payout = excluded.gross - excluded.commission - bistra_settlements.ad_spend - bistra_settlements.ship_cost + bistra_settlements.adjust,
          orders_count = excluded.orders_count, lines = excluded.lines, updated_at = now()
      where bistra_settlements.status = 'draft';
    n := n + 1;
  end loop;
  return n;
end $$;

-- admin dashboard counters for the commerce side
create or replace function public.bistra_admin_counts() returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not public.bistra_is_admin() then raise exception 'admin only'; end if;
  perform bistra_maintain();
  return jsonb_build_object(
    'waiting_deposit', (select count(*) from bistra_orders where status = 'pending' and pay_status = 'waiting_deposit'),
    'to_ship', (select count(distinct order_id) from bistra_order_items i join bistra_orders o on o.id = i.order_id where i.status in ('ordered','preparing') and o.status <> 'pending'),
    'shipping', (select count(*) from bistra_shipments where status = 'shipped'),
    'claims', (select count(*) from bistra_claims where status in ('requested','approved','collecting','collected')));
end $$;

-- ---------- grants ----------
grant select, insert, update, delete on public.bistra_customers, public.bistra_addresses, public.bistra_carts to authenticated;
grant select, insert, update, delete on public.bistra_coupons to authenticated;
grant select, update on public.bistra_order_items, public.bistra_shipments, public.bistra_claims to authenticated;
revoke all on public.bistra_coupons, public.bistra_order_items, public.bistra_shipments, public.bistra_claims, public.bistra_customers, public.bistra_addresses, public.bistra_carts from anon;
revoke execute on function public.bistra_place_order(jsonb, jsonb, text) from anon, authenticated, public;
revoke execute on function public.bistra_release_items(uuid, uuid[], text), public.bistra_order_recalc(uuid), public.bistra_coupon_eval(text, int, int, text) from anon, authenticated, public;
grant execute on function public.bistra_place_order3(jsonb, jsonb, text, text, text), public.bistra_order_detail(text, text), public.bistra_coupon_check(text, int, text),
  public.bistra_claim_request(text, text, text, jsonb, text, text, text[], jsonb), public.bistra_claim_withdraw(text, text, text),
  public.bistra_confirm_purchase(text, text, uuid), public.bistra_remote_fee(text) to anon, authenticated;
grant execute on function public.bistra_my_orders() to authenticated;
revoke execute on function public.bistra_admin_mark_paid(uuid), public.bistra_admin_prepare(uuid), public.bistra_admin_ship(uuid, text, text, uuid, uuid[]),
  public.bistra_admin_ship_bulk(jsonb), public.bistra_admin_delivered(uuid), public.bistra_claim_set(uuid, text, text, text, int, int, text, text, text),
  public.bistra_claim_exchange_ship(uuid, text, text), public.bistra_admin_counts(), public.bistra_maintain() from anon, public;
grant execute on function public.bistra_admin_mark_paid(uuid), public.bistra_admin_prepare(uuid), public.bistra_admin_ship(uuid, text, text, uuid, uuid[]),
  public.bistra_admin_ship_bulk(jsonb), public.bistra_admin_delivered(uuid), public.bistra_claim_set(uuid, text, text, text, int, int, text, text, text),
  public.bistra_claim_exchange_ship(uuid, text, text), public.bistra_admin_counts(), public.bistra_claim_finalize(uuid, int, jsonb) to authenticated;
revoke execute on function public.bistra_claim_finalize(uuid, int, jsonb) from anon, public;
grant execute on function public.bistra_claim_finalize(uuid, int, jsonb) to service_role;

select 'bistra v3 ready' as status;
