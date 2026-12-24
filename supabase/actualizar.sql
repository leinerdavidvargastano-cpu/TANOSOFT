-- ACTUALIZACIÓN: registro con correo, eliminar chats, fotos de perfil y números de WhatsApp válidos.
-- Trae también lo de actualizar-fotos.sql: basta con correr este.
-- Supabase -> SQL Editor -> pega TODO este archivo -> Run. Se puede correr más de una vez.
-- Correrlo no borra nada: las personas y los chats que ya existen quedan igual.
-- Solo hace falta si ya habías corrido chat.sql; el chat.sql actual ya lo trae.
alter table public.perfiles add column if not exists foto text;

create or replace function public.registrarme(numero text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  limpio text := regexp_replace(coalesce(numero, ''), '[^0-9+]', '', 'g');
begin
  -- Celular de Colombia (con o sin +57) o número de otro país con "+". Misma regla que lib/telefono.js
  if limpio !~ '^(\+57)?3[0-9]{9}$' and (limpio !~ '^\+[1-9][0-9]{7,14}$' or limpio like '+57%') then
    raise exception 'whatsapp_invalido';
  end if;
  insert into public.perfiles (id, nombre, correo, whatsapp, foto, acepto_datos)
  select id,
    coalesce(
      nullif(left(btrim(raw_user_meta_data ->> 'full_name'), 80), ''),
      nullif(left(btrim(raw_user_meta_data ->> 'name'), 80), ''),
      'Sin nombre'),
    email, limpio,
    -- Solo se aceptan fotos alojadas en Google, para que nadie ponga otra dirección
    substring(coalesce(raw_user_meta_data ->> 'avatar_url', raw_user_meta_data ->> 'picture')
      from '^https://lh[0-9]+\.googleusercontent\.com/[A-Za-z0-9_./=-]+$'),
    now()
  from auth.users
  where id = (select auth.uid()) and email_confirmed_at is not null  -- Google, o correo ya confirmado con el código
  on conflict (id) do nothing;
  if not exists (select 1 from public.perfiles where id = (select auth.uid())) then
    raise exception 'confirma_tu_correo';
  end if;
end $$;

-- Pone la foto a quienes ya estaban registrados
update public.perfiles p set foto =
    substring(coalesce(raw_user_meta_data ->> 'avatar_url', raw_user_meta_data ->> 'picture')
      from '^https://lh[0-9]+\.googleusercontent\.com/[A-Za-z0-9_./=-]+$')
from auth.users u where u.id = p.id and p.foto is null;

-- Permiso para eliminar chats: solo el administrador
grant delete on public.mensajes to authenticated;
do $$ begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'mensajes' and policyname = 'eliminar chats si soy admin') then
    create policy "eliminar chats si soy admin" on public.mensajes for delete to authenticated
      using ((select public.es_admin()));
  end if;
end $$;
