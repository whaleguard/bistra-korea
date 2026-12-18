-- BISTRA schema9 — 관리자 바로 추가(이메일+비밀번호, 가입 절차 없이) · 비밀번호 재설정 (owner 전용)
create or replace function public.bistra_admin_create(p_email text, p_password text, p_role text) returns text
language plpgsql security definer set search_path = public, extensions, auth as $$
declare v_id uuid; v_email text := lower(trim(p_email));
begin
  if coalesce(public.bistra_role(),'') <> 'owner' then raise exception 'owner only'; end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'bad email'; end if;
  if p_role not in ('owner','manager','viewer') then raise exception 'bad role'; end if;
  select id into v_id from auth.users where lower(email) = v_email;
  if v_id is null then
    if length(coalesce(p_password,'')) < 8 then raise exception 'password 8+'; end if;
    v_id := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change)
    values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
      extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb, now(), now(), '', '', '', '');
    insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_id::text, v_id,
      jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), 'email', now(), now(), now());
  end if;  -- an existing account keeps its own password
  insert into public.bistra_admins(user_id,email,role) values (v_id, v_email, p_role)
  on conflict (user_id) do update set role = excluded.role, email = excluded.email;
  return 'ok';
end $$;
revoke all on function public.bistra_admin_create(text,text,text) from public, anon;
grant execute on function public.bistra_admin_create(text,text,text) to authenticated;

-- owner: reset a staff member's password
create or replace function public.bistra_admin_password(p_email text, p_password text) returns text
language plpgsql security definer set search_path = public, extensions, auth as $$
declare v_id uuid;
begin
  if coalesce(public.bistra_role(),'') <> 'owner' then raise exception 'owner only'; end if;
  if length(coalesce(p_password,'')) < 8 then raise exception 'password 8+'; end if;
  select a.user_id into v_id from public.bistra_admins a where lower(a.email) = lower(trim(p_email));
  if v_id is null then return 'no-admin'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now() where id = v_id;
  return 'ok';
end $$;
revoke all on function public.bistra_admin_password(text,text) from public, anon;
grant execute on function public.bistra_admin_password(text,text) to authenticated;

select count(*) as admins from public.bistra_admins;
