# Taller 4 - Frontend (Vue.js)

Frontend con Vue.js 3 y Vite para el sistema de autenticación con JWT.

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm run dev
```

Se inicia en `http://localhost:5173`.

## Configuración del API

Por defecto se conecta a `http://localhost:3000/api`. Para cambiar la URL del backend, abre la consola del navegador y ejecuta:

```javascript
localStorage.setItem('apiUrl', 'https://tu-backend-en-render.onrender.com/api');
location.reload()
```

## Deploy en Vercel

1. Subir este repositorio a GitHub
2. Conectar en Vercel
3. Build Command: `npm run build`
4. Output Directory: `dist`
