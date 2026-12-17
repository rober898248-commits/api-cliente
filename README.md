# Backend — API de Clientes (Next.js + Prisma + PostgreSQL)

API REST construida con **Next.js (App Router)**, **TypeScript**, **Prisma ORM**, **PostgreSQL**, **JWT (`jose`)** y **Zod**.

## Requisitos
- Node.js 20+
- PostgreSQL corriendo en local (con una base de datos llamada `clientes_db`) o en la nube (AWS RDS, Neon, Supabase, etc.)

## 1. Variables de entorno
Asegúrate de tener el archivo `.env` en esta carpeta (puedes basarte en `.env.example`):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/clientes_db?schema=public"
JWT_SECRET="cambia-esta-clave-secreta-por-una-larga-y-segura-en-produccion"
FRONTEND_URL="http://localhost:5173"
```

## 2. Instalación y base de datos
```powershell
npm install
npx prisma migrate dev --name init
npm run db:seed
```

### Usuarios creados por el seed
- **Administrador (`ADMIN`)**: `admin@clientes.com` / `Admin123!` *(puede ver, crear, editar y eliminar clientes)*
- **Usuario (`USER`)**: `usuario@clientes.com` / `User123!` *(solo lectura)*

## 3. Levantar el servidor en desarrollo
```powershell
npm run dev
```
La API quedará disponible en `http://localhost:3000`.

## 4. Build de producción
```powershell
npm run build
npm run start
```

## 5. Endpoints disponibles
- `GET /api/health` — Estado del servicio
- `POST /api/auth/login` — Iniciar sesión (`email`, `password`)
- `POST /api/auth/register` — Registrar usuario con rol `USER`
- `GET /api/auth/me` — Obtener usuario autenticado (requiere `Bearer <token>`)
- `GET /api/clients?nombre=...` — Listar clientes con filtro opcional por nombre
- `POST /api/clients` — Crear cliente (solo `ADMIN`)
- `PUT /api/clients/:id` — Editar cliente (solo `ADMIN`)
- `DELETE /api/clients/:id` — Eliminar cliente (solo `ADMIN`)

## Despliegue en AWS Amplify
1. Conecta el repositorio en AWS Amplify indicando `backend` como directorio raíz.
2. Configura las variables de entorno en Amplify:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `FRONTEND_URL` (URL de tu frontend en Amplify)
