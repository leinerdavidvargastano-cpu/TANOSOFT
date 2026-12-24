-- ACTUALIZACIÓN: solo acepta números de WhatsApp válidos.
-- Supabase -> SQL Editor -> pega TODO este archivo -> Run.
-- No borra nada: las personas y los chats que ya existen quedan igual.
-- Solo hace falta si corriste chat.sql antes de este cambio; el chat.sql actual ya lo trae.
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
  insert into public.perfiles (id, nombre, correo, whatsapp, acepto_datos)
  select id,
    coalesce(
      nullif(left(btrim(raw_user_meta_data ->> 'full_name'), 80), ''),
      nullif(left(btrim(raw_user_meta_data ->> 'name'), 80), ''),
      'Sin nombre'),
    email, limpio, now()
  from auth.users
  where id = (select auth.uid()) and raw_app_meta_data -> 'providers' ? 'google'
  on conflict (id) do nothing;
  if not exists (select 1 from public.perfiles where id = (select auth.uid())) then
    raise exception 'entra_con_google';
  end if;
end $$;
