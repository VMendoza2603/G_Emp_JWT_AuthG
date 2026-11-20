# Política de seguridad

## Reportar una vulnerabilidad

No abras un issue público. Escríbeme por
[LinkedIn](https://www.linkedin.com/in/victor-mendoza-a7ba6914a) con los pasos para reproducirla.
Respondo en un máximo de 7 días.

## Controles implementados

| Riesgo (OWASP Top 10) | Control |
|---|---|
| A01 Control de acceso roto | `requireRole("admin")` en todas las escrituras y en la gestión de usuarios; el rol se lee de la base en cada petición (un token viejo no conserva privilegios); el admin no puede quitarse su rol ni eliminarse; las cuentas demo no pueden eliminar ni cambiar roles |
| A02 Fallos criptográficos | bcrypt con coste 12; JWT HS256 con algoritmo fijado; secreto de 32+ caracteres obligatorio en producción; HSTS |
| A03 Inyección | Esquemas Zod (tipos estrictos y lista blanca), `sanitizeFilter` de Mongoose, parser de query simple, búsqueda con regex escapada |
| A04 Diseño inseguro | Minimización de datos: el rol de consulta no recibe salarios; las cuentas de Google no tienen contraseña utilizable |
| A05 Configuración insegura | Helmet, CORS con lista de orígenes, `x-powered-by` desactivado, CSP y cabeceras en el frontend, errores 500 sin detalles |
| A06 Componentes vulnerables | `npm audit` sin hallazgos en la revisión; auditoría en CI |
| A07 Fallos de autenticación | Rate limit en login, registro y cambio de contraseña; sin enumeración de usuarios (mismo mensaje y tiempo); política de contraseñas |
| A08 Integridad de datos | Validación también en las ediciones (antes se aceptaban salarios negativos); emails únicos |
| A09 Registro y monitoreo | Logs de errores del servidor en Vercel |

## Hallazgos críticos corregidos

1. **Cualquier usuario registrado podía cambiar el rol de otro (incluido el suyo, a admin), editar o
   eliminar cualquier cuenta.** Ahora `/api/users` es exclusivo de administradores.
2. **Cualquier usuario podía crear, editar y borrar empleados.** Ahora solo el administrador.
3. El token de Google viajaba en la query string (queda en el historial y en los logs). Ahora va en
   el fragmento `#`.
4. Las cuentas de Google se guardaban con la contraseña literal `"google-oauth"`.
5. CORS aceptaba cualquier origen (`*`) por defecto.

## Limitaciones conocidas

- El rate limit se guarda en memoria por instancia; para un límite global se necesita Redis/Upstash.
- El token se guarda en `localStorage`, mitigado con una CSP estricta. Usar cookies `httpOnly`
  requiere servir el frontend y la API en el mismo dominio.
