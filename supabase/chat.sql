-- BASE DE DATOS DEL CHAT EN VIVO (Supabase)
-- Cómo usarlo: Supabase -> SQL Editor -> pega TODO este archivo -> Run. Se corre una sola vez.
-- La seguridad vive aquí: aunque alguien modifique la página en su navegador, la base de datos
-- solo le deja ver y escribir lo suyo.

-- ---------- 1. TABLAS ----------
-- Quién puede contestar. Solo se llena desde el SQL Editor (paso 6 de la guía).
create table public.administradores (
  id uuid primary key references auth.users (id) on delete cascade
);

-- Personas registradas: entraron con Google y autorizaron el uso de sus datos
create table public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null,
  correo text not null,
  whatsapp text not null,
  foto text,                             -- la de su cuenta de Google, si tiene
  acepto_datos timestamptz not null,     -- cuándo autorizó el uso de sus datos (Ley 1581)
  creado timestamptz not null default now()
);

-- Cada persona tiene una sola conversación con TANOSOFT
create table public.mensajes (
  id bigint generated always as identity primary key,
  persona uuid not null references public.perfiles (id) on delete cascade,
  de_admin boolean not null default false,   -- true: lo escribió TANOSOFT
  texto text not null check (char_length(btrim(texto)) between 1 and 1000),
  leido boolean not null default false,
  creado timestamptz not null default now()
);
create index mensajes_persona on public.mensajes (persona, id);

-- ---------- 2. FUNCIONES ----------
-- ¿Quien pregunta es administrador?
create function public.es_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.administradores where id = (select auth.uid())) $$;

-- Termina el registro de quien entró con Google. El nombre y el correo salen de su cuenta,
-- no de la página, para que nadie se registre con el correo de otra persona.
create function public.registrarme(numero text) returns void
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

-- Freno contra el abuso: máximo 10 mensajes por minuto por persona
create function public.frenar_mensajes() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if not new.de_admin and (
    select count(*) from public.mensajes
    where persona = new.persona and not de_admin and creado > now() - interval '1 minute'
  ) >= 10 then
    raise exception 'demasiados_mensajes';
  end if;
  return new;
end $$;
create trigger frenar before insert on public.mensajes
  for each row execute function public.frenar_mensajes();

revoke execute on function public.es_admin(), public.registrarme(text), public.frenar_mensajes() from public, anon, authenticated;
grant execute on function public.es_admin(), public.registrarme(text) to authenticated;

-- ---------- 3. PERMISOS ----------
-- Sin iniciar sesión no se ve nada. Con sesión, solo lo que dicen las reglas de abajo.
revoke all on public.administradores, public.perfiles, public.mensajes from anon, authenticated;
grant select on public.perfiles, public.mensajes to authenticated;
grant insert (persona, de_admin, texto) on public.mensajes to authenticated;  -- la fecha la pone la base
grant update (leido) on public.mensajes to authenticated;                     -- nadie edita un texto enviado
grant delete on public.mensajes to authenticated;                             -- la regla de abajo lo deja solo al admin

alter table public.administradores enable row level security;
alter table public.perfiles enable row level security;
alter table public.mensajes enable row level security;

create policy "ver mi perfil, o todos si soy admin" on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or (select public.es_admin()));

create policy "ver mi chat, o todos si soy admin" on public.mensajes for select to authenticated
  using (persona = (select auth.uid()) or (select public.es_admin()));

create policy "escribir en mi chat, o contestar si soy admin" on public.mensajes for insert to authenticated
  with check (
    (persona = (select auth.uid()) and not de_admin)
    or (de_admin and (select public.es_admin()))
  );

create policy "marcar como leido lo que recibo" on public.mensajes for update to authenticated
  using ((persona = (select auth.uid()) and de_admin) or (not de_admin and (select public.es_admin())))
  with check ((persona = (select auth.uid()) and de_admin) or (not de_admin and (select public.es_admin())));

create policy "eliminar chats si soy admin" on public.mensajes for delete to authenticated
  using ((select public.es_admin()));

-- ---------- 4. EN VIVO ----------
-- Avisa a la página cuando hay un mensaje nuevo (respeta los permisos de arriba)
alter publication supabase_realtime add table public.mensajes;
