-- BISTRA KOREA · v5: KSNET (KSPayWeb V1.4) card payment — test mode for demos
alter table public.bistra_orders drop constraint if exists bistra_orders_pay_check;
alter table public.bistra_orders add constraint bistra_orders_pay_check
  check (pay_method in ('bank','toss','ksnet') and pay_status in ('ready','waiting_deposit','paid','partial_cancelled','cancelled','failed','expired'));

update public.bistra_settings set value = value || jsonb_build_object(
  'pay_ksnet', true, 'ksnet_store_id', '2999199999', 'ksnet_store_pw', 'kspay', 'ksnet_mode', 'test',
  'open', true, 'pay_bank', true,
  'bank', case when coalesce(value->>'bank','') = '' then '시연용 은행' else value->>'bank' end,
  'account', case when coalesce(value->>'account','') = '' then '000-0000-0000 (시연용 · 입금 금지)' else value->>'account' end,
  'holder', case when coalesce(value->>'holder','') = '' then 'BISTRA KOREA' else value->>'holder' end,
  'notice', case when coalesce(value->>'notice','') = '' then '시연용 몰입니다. 카드 결제는 KSNET 테스트 모드로 실제 청구되지 않으며, 무통장 계좌는 시연용입니다.' else value->>'notice' end)
where key = 'mall';

-- allow 'ksnet' in place_order3 and expire unpaid card orders after 30 minutes
create or replace function public.bistra_pay_allowed(p_pay text) returns boolean
language sql stable security definer set search_path = public as $$
  select case p_pay
    when 'bank' then coalesce((value->>'pay_bank')::boolean, true)
    when 'toss' then coalesce((value->>'pay_toss')::boolean, false) and coalesce(value->>'toss_client_key','') <> ''
    when 'ksnet' then coalesce((value->>'pay_ksnet')::boolean, false) and coalesce(value->>'ksnet_store_id','') <> ''
    else false end
  from bistra_settings where key = 'mall'
$$;

do $$
declare src text;
begin
  select pg_get_functiondef('public.bistra_place_order3(jsonb,jsonb,text,text,text)'::regprocedure) into src;
  src := replace(src, $q$if p_pay not in ('bank','toss') then raise exception 'bad pay'; end if;$q$, $q$if p_pay not in ('bank','toss','ksnet') then raise exception 'bad pay'; end if;
  if not public.bistra_pay_allowed(p_pay) then raise exception 'pay disabled'; end if;$q$);
  src := replace(src, $q$case when p_pay = 'toss' then now() + interval '30 minutes'$q$, $q$case when p_pay in ('toss','ksnet') then now() + interval '30 minutes'$q$);
  execute src;
  select pg_get_functiondef('public.bistra_maintain()'::regprocedure) into src;
  src := replace(src, $q$where status = 'pending' and pay_method = 'toss' and pay_status = 'ready'$q$, $q$where status = 'pending' and pay_method in ('toss','ksnet') and pay_status = 'ready'$q$);
  execute src;
end $$;

-- service-role only: record a KSNET result
create or replace function public.bistra_ksnet_result(p_order text, p_detail jsonb, p_paid boolean) returns text
language plpgsql security definer set search_path = public as $$
declare o record;
begin
  if coalesce(auth.jwt()->>'role','') <> 'service_role' then raise exception 'not allowed'; end if;
  select * into o from bistra_orders where order_no = upper(trim(p_order)) and pay_method = 'ksnet' for update;
  if not found then return 'not found'; end if;
  if o.status <> 'pending' then return o.pay_status; end if;
  if p_paid then
    update bistra_orders set pay_status = 'paid', status = 'paid', paid_at = now(), expires_at = null, pay_detail = p_detail where id = o.id;
    return 'paid';
  end if;
  update bistra_orders set pay_detail = pay_detail || jsonb_build_object('lastError', p_detail) where id = o.id;
  return 'failed';
end $$;
revoke execute on function public.bistra_ksnet_result(text, jsonb, boolean) from anon, authenticated, public;
grant execute on function public.bistra_ksnet_result(text, jsonb, boolean) to service_role;
grant execute on function public.bistra_pay_allowed(text) to anon, authenticated;

select 'bistra v5 ready' as status, (select pg_get_functiondef('public.bistra_place_order3(jsonb,jsonb,text,text,text)'::regprocedure) like '%ksnet%') patched;
