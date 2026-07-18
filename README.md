# Taller 4 - Autenticacion JWT, CRUD MongoDB y OAuth

Sistema de autenticacion con Node.js, Express, TypeScript, MongoDB, JWT, bcrypt y Google OAuth.

## Requisitos

- Node.js >= 18
- MongoDB (local o Atlas)
- npm

## Instalacion

```bash
npm install
```

## Configuracion

Copia el archivo `.env.example` a `.env` y completa los valores:

```bash
cp .env.example .env
```

Variables necesarias:

| Variable | Descripcion |
|---|---|
| `MONGO_URI` | URI de conexion a MongoDB |
| `JWT_SECRET` | Secreto para firmar tokens JWT |
| `JWT_EXPIRES_IN` | Tiempo de expiracion del token (ej: 1h) |
| `GOOGLE_CLIENT_ID` | ID de cliente de Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Secreto de cliente de Google |
| `GOOGLE_CALLBACK_URL` | URL de callback para Google OAuth |

### MongoDB con Docker (opcional)

```bash
docker-compose up -d
```

Esto inicia MongoDB en `mongodb://localhost:27017/auth_db`.

### Google OAuth

1. Ir a [Google Cloud Console](https://console.cloud.google.com)
2. Crear un proyecto o seleccionar uno existente
3. Habilitar la API de Google+
4. Crear credenciales OAuth 2.0
5. Configurar URIs de autorizacion: `http://localhost:3000/api/auth/google/callback`
6. Copiar el Client ID y Client Secret al `.env`

## Ejecucion

```bash
# Desarrollo (con auto-reload)
npm run dev

# Produccion
npm run build
npm start
```

El servidor se inicia en `http://localhost:3000`.

## Endpoints

### Auth

| Metodo | Ruta | Descripcion | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Registrar usuario | No |
| POST | `/api/auth/login` | Iniciar sesion | No |
| GET | `/api/auth/profile` | Ver perfil | Si |
| POST | `/api/auth/change-password` | Cambiar contrasena | Si |
| POST | `/api/auth/logout` | Cerrar sesion | Si |
| GET | `/api/auth/google` | Login con Google | No |

### Users (CRUD)

| Metodo | Ruta | Descripcion | Auth |
|---|---|---|---|
| GET | `/api/users` | Listar todos los usuarios | Si |
| GET | `/api/users/:id` | Obtener usuario por ID | Si |
| PUT | `/api/users/:id` | Actualizar usuario | Si |
| DELETE | `/api/users/:id` | Eliminar usuario | Si |

### Otros

| Metodo | Ruta | Descripcion |
|---|---|---|
| GET | `/health` | Health check del servidor |

## Uso con Postman

1. Importar el archivo `postman_collection.json` en Postman
2. Ejecutar el request de **Registro** o **Login** para obtener el token
3. El token se guarda automaticamente en la variable `token`
4. Los endpoints protegidos envian el header `Authorization: Bearer <token>`

## Estructura del Proyecto

```
src/
  interfaces/         # Tipos e interfaces
  domain/             # Entidades y repositorios
  application/        # Servicios y DTOs
  infrastructure/     # Base de datos, auth, passport
  presentation/       # Controllers, routes, middleware
public/               # Frontend estatico
```

## Deploy

### Frontend - Vercel

```bash
vercel --prod
```

### Backend - Render

1. Crear cuenta en [Render](https://render.com)
2. Crear un **Web Service**
3. Conectar el repositorio de GitHub
4. Configurar:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
5. Agregar las variables de entorno en el dashboard de Render
