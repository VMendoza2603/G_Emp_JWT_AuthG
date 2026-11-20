# Evaluación de calidad y seguridad

Revisión con el modelo de calidad **ISO/IEC 25010:2023** y los controles tecnológicos aplicables de
**ISO/IEC 27001:2022 (Anexo A)**.

> Autoevaluación técnica: la certificación ISO 27001 aplica a sistemas de gestión de una
> organización. Aquí se documenta cómo el software cumple los controles que dependen del código.

## ISO/IEC 25010 — Calidad del producto

| Característica | Cómo se cumple |
|---|---|
| **Adecuación funcional** | CRUD, filtros, estadísticas y gestión de roles cubiertos por pruebas de integración, en casos correctos y de error |
| **Eficiencia de desempeño** | Índices por departamento, estado y fecha; paginación con máximo de 100; agregaciones en la base; conexión reutilizada en serverless |
| **Compatibilidad** | API REST JSON; CORS configurable para varios orígenes; OAuth 2.0 estándar |
| **Capacidad de interacción** | Indicadores, filtros, formularios en modal con validación y mensajes en español; acceso demo en un clic; vista en tarjetas en móvil |
| **Fiabilidad** | Validación en todas las escrituras, errores tipados con códigos HTTP correctos, health check con estado de la base |
| **Seguridad** | Ver la tabla ISO 27001 y [SECURITY.md](../SECURITY.md) |
| **Mantenibilidad** | Arquitectura por capas (dominio, aplicación, infraestructura, presentación); TypeScript estricto; esquemas Zod como única fuente de validación; CI |
| **Flexibilidad** | Configuración por variables de entorno; el mismo código corre en local y en Vercel |
| **Protección** | Las cuentas demo no pueden borrar datos y la demo se restaura cada día |

## ISO/IEC 27001:2022 — Controles del Anexo A aplicados

| Control | Implementación |
|---|---|
| **5.15 / 8.3** Control de acceso | Roles admin y consulta verificados en el servidor; el rol vigente se consulta en cada petición |
| **5.17** Información de autenticación | bcrypt coste 12; política de contraseñas; las cuentas de Google no tienen contraseña |
| **5.18** Derechos de acceso | Solo el administrador asigna roles; nadie puede cambiar su propio rol |
| **8.5** Autenticación segura | JWT con expiración y algoritmo fijado; rate limit; sin enumeración de usuarios |
| **8.9** Gestión de la configuración | Secretos solo por variables de entorno; validación al arrancar |
| **8.11** Enmascaramiento de datos | El rol de consulta no recibe salarios ni la nómina |
| **8.12** Prevención de fuga de datos | Nunca se devuelven contraseñas ni `googleId`; errores 500 sin detalles; token OAuth en el fragmento |
| **8.24** Uso de criptografía | bcrypt, HMAC-SHA256 y HTTPS obligatorio (HSTS) |
| **8.25 / 8.28** Desarrollo y codificación seguros | Validación estricta, lista blanca de campos, consultas saneadas, cabeceras de seguridad |
| **8.29** Pruebas de seguridad | Escalada de privilegios, asignación masiva, inyección NoSQL y de regex, tokens falsificados y `alg: none`, fuerza bruta, CORS |
| **8.8** Vulnerabilidades técnicas | `npm audit` sin hallazgos; auditoría en CI |

## Pruebas (52 de 52 aprobadas)

| Suite | Qué cubre |
|---|---|
| `auth.test.ts` | Registro, normalización de email, política de contraseñas, asignación masiva de rol, login, inyección NoSQL, cuentas de Google, tokens falsificados, usuarios eliminados, cambio de contraseña, fuerza bruta |
| `permissions.test.ts` | Gestión de usuarios solo para admin, autopromoción bloqueada, protección del propio admin, restricciones de la cuenta demo, roles inválidos, listado sin contraseñas |
| `employees.test.ts` | Paginación, orden, filtros, búsqueda literal, límites, operadores en la URL, salarios ocultos para consulta, estadísticas, CRUD, validaciones, duplicados, IDs inválidos |
| `platform.test.ts` | Health check, cabeceras, CORS, 404, JSON inválido, cuerpos grandes, OAuth deshabilitado, cron protegido |
