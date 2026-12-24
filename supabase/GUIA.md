# Conectar el chat en vivo con Google

Se hace una sola vez y en este orden. Los nombres de los menús pueden cambiar un poco.

## 1. Crear el proyecto en Supabase

1. Entra a [supabase.com](https://supabase.com) y crea tu cuenta gratis.
2. Crea un proyecto (**New project**). Ponle `tanosoft` y elige la región más cercana.
3. Guarda la clave de la base de datos en un lugar seguro. No va en la página.

## 2. Crear las tablas

1. Abre **SQL Editor**.
2. Copia **todo** el archivo `supabase/chat.sql`, pégalo y dale **Run**.

## 3. Pedirle a Google el permiso

1. En Supabase abre **Authentication → Sign In / Providers → Google** y copia la **Callback URL**. Termina en `/auth/v1/callback`.
2. Entra a [console.cloud.google.com](https://console.cloud.google.com) con la cuenta de TANOSOFT y crea un proyecto llamado `TANOSOFT`.
3. Abre **Google Auth Platform** y completa los datos: nombre `TANOSOFT`, tu correo y público **External** (externo).
4. En **Clients → Create client** elige **Web application** y llena:
   - **Authorized JavaScript origins:** `https://tanosoft.onrender.com` y `http://localhost:3000`
   - **Authorized redirect URIs:** la Callback URL que copiaste de Supabase
5. Google te da un **Client ID** y un **Client secret**. Déjalos a mano para el paso 4. Pega también el Client ID en `datos/config.js` → `chat.google` (el secret no).
6. En **Audience** dale **Publish app**, para que pueda entrar cualquier persona y no solo cuentas de prueba.

## 4. Encender Google en Supabase

1. Vuelve a **Authentication → Sign In / Providers → Google**, enciéndelo, pega el Client ID y el Client secret, y guarda.
2. **Email** se enciende en el paso 5, cuando ya esté listo tu correo para enviar los códigos.
3. En **Authentication → URL Configuration** pon:
   - **Site URL:** `https://tanosoft.onrender.com`
   - **Redirect URLs** (una por una): `https://tanosoft.onrender.com/chat`, `https://tanosoft.onrender.com/panel`, `http://localhost:3000/chat` y `http://localhost:3000/panel`

El **Client secret** es privado: solo va en Supabase. No lo pongas en la página ni se lo mandes a nadie.

## 5. Registro con correo y contraseña

Haz los pasos en este orden. Sin el correo propio, Supabase no les envía los códigos a tus clientes.

1. **Clave de aplicación de Gmail.** Entra a [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) con la cuenta de TANOSOFT, escribe `Supabase` y copia la clave de 16 letras. Es privada: solo va en Supabase.
2. **Authentication → Emails → SMTP Settings**, enciende **Enable custom SMTP** y llena:
   - **Sender email** y **Username:** el correo de TANOSOFT
   - **Sender name:** `TANOSOFT`
   - **Host:** `smtp.gmail.com` · **Port:** `465`
   - **Password:** la clave de 16 letras, sin espacios
3. **Authentication → Emails → Templates.** Pega cada diseño completo y cambia el asunto:
   - **Confirm sign up:** `correo/supabase-registro.html` · asunto `Tu código para entrar a TANOSOFT`
   - **Reset password:** `correo/supabase-clave.html` · asunto `Tu código para cambiar la contraseña`
4. **Authentication → Sign In / Providers → Email:** enciéndelo, deja encendido **Confirm email** y pon **Minimum password length** en `8`. No apagues **Confirm email**: es lo que evita que alguien use el correo de otra persona.
5. **SQL Editor:** corre `supabase/actualizar.sql` si tu base es anterior a este cambio.

## 6. Conectar la página

En **Project Settings → API Keys** están los dos datos. Ponlos en `datos/config.js`, en `chat`:

- `url`: la dirección del proyecto, como `https://abcdefgh.supabase.co`
- `llave`: la que empieza por `sb_publishable_`

**Nunca** pongas en la página la que empieza por `sb_secret_`: da acceso a todo.

## 7. Darte permiso para contestar

1. Abre `http://localhost:3000/panel` y entra con la cuenta de Google de TANOSOFT. Te llevará al chat, porque todavía no tienes permiso: es normal.
2. En el **SQL Editor** de Supabase, corre esto con ese correo:

```sql
insert into public.administradores (id)
select id from auth.users where email = 'TU-CORREO';
```

3. Debe decir que se agregó 1 fila. Abre otra vez `/panel` y ya puedes contestar. Desde ahora, al iniciar sesión con esa cuenta llegas solo al panel.

## 8. Usarlo

- Tus clientes entran a `/chat`.
- Tú contestas en `/panel`, desde el computador o el celular.
- Cuando alguien te escribe, llega un aviso a tu correo.

## Preguntas

**Al entrar con Google sale `redirect_uri_mismatch`.** La Callback URL del paso 3 no quedó igual en Google. Cópiala otra vez.

**Después de entrar vuelve al inicio y no al chat.** Falta esa dirección en **Redirect URLs** (paso 4).

**Alguien pide que borre sus datos.** En **Authentication → Users**, borra su usuario. Se eliminan también su registro y sus mensajes.
