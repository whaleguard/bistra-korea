-- BISTRA schema8 — 관리자 OTP(2단계 인증) 켜기/끄기 (기본: 끔)
insert into public.bistra_settings(key, value, is_public) values ('security', '{"admin_mfa": false}'::jsonb, false)
on conflict (key) do update set value = jsonb_set(public.bistra_settings.value, '{admin_mfa}', 'false'::jsonb), updated_at = now();

create or replace function public.bistra_mfa_required() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select (value->>'admin_mfa')::boolean from public.bistra_settings where key = 'security'), false)
$$;
grant execute on function public.bistra_mfa_required() to anon, authenticated;

-- admin = listed, and (OTP off) or signed in with a second factor (aal2)
create or replace function public.bistra_role() returns text
language sql stable security definer set search_path = public as $$
  select a.role from public.bistra_admins a
  where a.user_id = auth.uid()
    and (not public.bistra_mfa_required() or coalesce(auth.jwt()->>'aal','aal1') = 'aal2')
$$;

create or replace function public.bistra_claim_owner() returns text
language plpgsql security definer set search_path = public as $$
declare v_email text;
begin
  if auth.uid() is null then return 'no-session'; end if;
  if public.bistra_mfa_required() and coalesce(auth.jwt()->>'aal','aal1') <> 'aal2' then return 'need-mfa'; end if;
  if exists (select 1 from public.bistra_admins where user_id = auth.uid()) then return 'already'; end if;
  if exists (select 1 from public.bistra_admins) then return 'not-allowed'; end if;
  select email into v_email from auth.users where id = auth.uid();
  insert into public.bistra_admins(user_id,email,role) values (auth.uid(), coalesce(v_email,''), 'owner');
  return 'owner';
end $$;

-- owner only: turn OTP on/off
create or replace function public.bistra_set_mfa(p_on boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if public.bistra_role() is distinct from 'owner' then raise exception 'owner only'; end if;
  insert into public.bistra_settings(key, value, is_public) values ('security', jsonb_build_object('admin_mfa', p_on), false)
  on conflict (key) do update set value = jsonb_set(public.bistra_settings.value, '{admin_mfa}', to_jsonb(p_on)), updated_at = now();
  return p_on;
end $$;
revoke all on function public.bistra_set_mfa(boolean) from public, anon;
grant execute on function public.bistra_set_mfa(boolean) to authenticated;

select public.bistra_mfa_required() as admin_mfa, (select count(*) from public.bistra_admins) as admins;
