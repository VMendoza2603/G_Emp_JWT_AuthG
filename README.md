# 👥 Gestión de Empleados

Sistema full stack para administrar el personal de una empresa, con **roles**, **indicadores** y
autenticación **JWT + Google OAuth**.
Frontend en **Vue 3 + Vite**, API en **Express + TypeScript** con arquitectura por capas y
**MongoDB Atlas**, desplegado en **Vercel**.

> **Pruébalo sin registrarte:** en el login usa **Administrador demo** o **Consulta demo**.
> Las cuentas demo pueden explorar y crear, pero no eliminar, y los datos se restauran cada día.

| Cuenta demo | Email | Contraseña | Puede |
|---|---|---|---|
| Administrador | `admin@demo.com` | `Demo1234` | Ver salarios, crear y editar empleados, ver usuarios |
| Consulta | `consulta@demo.com` | `Demo1234` | Consultar el directorio (sin salarios) |

## Funcionalidades

- **Panel con indicadores**: total de empleados, activos, de vacaciones y nómina mensual.
- **Distribución por departamento** con salario promedio; al hacer clic se filtra la lista.
- **Directorio** con búsqueda, filtros por departamento y estado, orden y paginación.
- **CRUD de empleados** con formularios en ventana modal y validación en cliente y servidor.
- **Control de acceso por roles**: el administrador gestiona; el usuario de consulta solo lee y
  **no ve salarios** (minimización de datos).
- **Gestión de usuarios** para el administrador: cambiar roles y eliminar cuentas.
- **Inicio de sesión con Google** (OAuth 2.0) opcional.
- Diseño responsive: en pantallas pequeñas la tabla se convierte en tarjetas.

## Tecnologías

| Capa | Stack |
|---|---|
| Frontend | Vue 3 (Composition API), Vue Router, Vite, CSS propio |
| Backend | Node.js 20+, Express 4, TypeScript, Mongoose 8, JWT, bcrypt, Passport (Google), Zod, Helmet, express-rate-limit |
| Pruebas | Vitest, Supertest, mongodb-memory-server |
| Infraestructura | Vercel (frontend + API serverless + cron), MongoDB Atlas, GitHub Actions |

## Arquitectura de la API

```
server/src/
├── app.ts                 # App Express (entrada en Vercel)
├── server.ts              # Arranque local
├── config/env.ts          # Configuración y validación del entorno
├── domain/                # Entidades e interfaces de repositorio
├── application/           # Servicios de negocio y DTOs
├── infrastructure/        # Mongoose, repositorios, JWT, bcrypt, Passport, datos demo
└── presentation/          # Rutas, controladores, middlewares y esquemas Zod
```

## Seguridad y calidad

- Roles verificados en el servidor en cada petición, leyendo el rol vigente de la base de datos.
- Validación y lista blanca de campos con Zod; protección contra inyección NoSQL y de regex.
- Contraseñas con bcrypt (coste 12), política de mínimo 8 caracteres y límite de intentos.
- JWT con algoritmo fijado; el token de Google viaja en el fragmento de la URL, no en la query.
- Helmet, CORS restringido y CSP/HSTS en el frontend.

Detalle en [SECURITY.md](SECURITY.md). Evaluación ISO/IEC 25010 y 27001 en
[docs/CALIDAD.md](docs/CALIDAD.md).

La API tiene **52 pruebas automáticas** que se ejecutan en cada push:

```bash
cd server
npm test
```

## Ejecución local

```bash
# API
cd server
cp .env.example .env      # completa MONGO_URI y JWT_SECRET
npm install
npm run seed              # carga datos demo
npm run dev               # http://localhost:3000

# Frontend (otra terminal)
cd client
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

## Despliegue en Vercel

Se crean **dos proyectos de Vercel** desde este repositorio:

1. **API** — Root Directory: `server`. Vercel detecta Express (`src/app.ts`).
   Variables: `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `CRON_SECRET`, `NODE_ENV=production`
   y, si usas Google, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `GOOGLE_CALLBACK_URL`.
2. **Frontend** — Root Directory: `client`. Variables: `VITE_API_URL` y `VITE_GOOGLE_AUTH`.

El cron de `server/vercel.json` restaura los datos demo cada día a las 05:00 UTC.

## Licencia

MIT
