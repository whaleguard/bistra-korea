-- BISTRA KOREA · v4: shoppable video + live commerce for the mall
alter table public.bistra_products
  add column if not exists video text not null default '',
  add column if not exists images text[] not null default '{}';

create table if not exists public.bistra_lives (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  title_ja text not null default '',
  host text not null default '',
  summary text not null default '',
  platform text not null default 'youtube' check (platform in ('youtube','tiktok','instagram','video','other')),
  url text not null default '',
  replay_url text not null default '',
  thumbnail text not null default '',
  status text not null default 'scheduled' check (status in ('scheduled','live','ended','hidden')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  product_ids uuid[] not null default '{}',
  benefit text not null default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bistra_lives_time on public.bistra_lives(status, starts_at);
alter table public.bistra_lives enable row level security;
drop policy if exists bistra_lives_read on public.bistra_lives;
create policy bistra_lives_read on public.bistra_lives for select using (status <> 'hidden' or public.bistra_is_admin());
drop policy if exists bistra_lives_write on public.bistra_lives;
create policy bistra_lives_write on public.bistra_lives for all using (public.bistra_can_edit()) with check (public.bistra_can_edit());
grant select on public.bistra_lives to anon, authenticated;
grant insert, update, delete on public.bistra_lives to authenticated;

drop view if exists public.bistra_mall_products;
create view public.bistra_mall_products as
  select id, sku, name, name_ja, name_en, brand, category, price, list_price, stock, options, markets, featured, sort, image, images, video,
         summary, summary_ja, detail, detail_ja, is_sample, created_at
  from public.bistra_products where status = 'live';
grant select on public.bistra_mall_products to anon, authenticated;

update public.bistra_products set video = v.video
from (values ('GL-001','tts-live-a.mp4'), ('GL-005','tts-creator.mp4'), ('DM-002','tts-host-jp.mp4'), ('GL-002','tts-live-b.mp4')) v(sku, video)
where bistra_products.sku = v.sku and bistra_products.is_sample and bistra_products.video = '';

insert into public.bistra_lives (title, title_ja, host, summary, platform, url, thumbnail, status, starts_at, ends_at, product_ids, benefit, is_sample)
select * from (values
  ('성수 센터 LIVE · 데일리 K-뷰티 루틴', '聖水センターLIVE・デイリーKビューティー', 'BISTRA 크리에이터', '세럼부터 시트 마스크까지, 방송 중 구매 시 추가 할인', 'video', 'tts-hero.mp4', 'v-tts-hero.jpg', 'live',
     now() - interval '20 minutes', now() + interval '40 minutes',
     (select array_agg(id order by sort) from public.bistra_products where sku in ('GL-001','GL-002','GL-005')), '방송 중 구매 시 무료배송', true),
  ('시부야 센터 LIVE · 리빙 아이템 언박싱', '渋谷センターLIVE・リビングアイテム開封', 'JP 호스트', '일본 시청자와 함께하는 한국 리빙 아이템 소개', 'video', 'tts-studio.mp4', 'v-tts-studio.jpg', 'scheduled',
     date_trunc('day', now()) + interval '1 day 10 hours', null,
     (select array_agg(id order by sort) from public.bistra_products where sku in ('DM-001','DM-002','DM-003')), '', true),
  ('테크 위크 LIVE · 무선 이어폰 비교', 'テックウィークLIVE・ワイヤレスイヤホン比較', 'BISTRA 테크', '노이즈캔슬링 체험과 Q&A', 'video', 'tts-live-c.mp4', 'v-tts-live-c.jpg', 'ended',
     now() - interval '2 days', now() - interval '2 days' + interval '1 hour',
     (select array_agg(id order by sort) from public.bistra_products where sku in ('TB-001','TB-002')), '', true)
) v(title, title_ja, host, summary, platform, url, thumbnail, status, starts_at, ends_at, product_ids, benefit, is_sample)
where not exists (select 1 from public.bistra_lives);

select 'bistra v4 ready' as status;
