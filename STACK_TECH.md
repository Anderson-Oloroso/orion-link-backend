# STACK_TECH — Stack Tecnológico (`orion-link-backend`)

## 1. Lenguajes y Runtime

| Tecnología | Versión / Especificación | Rol en el Proyecto |
|---|---|---|
| **JavaScript (ES2022+ / ESM)** | `"type": "module"` en `package.json` | Lenguaje principal de toda la lógica OOP en `src/` y pruebas en `tests/`. |
| **Node.js** | `>= 20.0.0` (Docker `node:20-alpine`) | Runtime del servidor HTTP, ejecución nativa de pruebas con `node --test` y módulos ES. |
| **SQL (MySQL Dialect)** | **MySQL 8.0 (`InnoDB`)** | DDL de 13 tablas 3NF, DML de semillas/triggers/stored procedures y DQL analítico. |
| **YAML / Dockerfile / Markdown** | Docker Compose v2, Alpine, GFM | Contenerización, infraestructura reproducible y documentación técnica. |

---

## 2. Dependencias de Producción (`package.json`)

| Paquete | Versión | Propósito |
|---|---|---|
| **`express`** | `^5.1.0` | Framework HTTP REST con enrutadores modulares por entidad y soporte nativo de promesas. |
| **`mysql2`** | `^3.14.0` | Cliente MySQL 8.0 (`mysql2/promise`) con Connection Pool, prepared statements (`execute`) y stored procedures (`query`). |
| **`bcrypt`** | `^5.1.1` | Hash irreversible de contraseñas (10 salt rounds) y verificación estricta en login. |
| **`jsonwebtoken`** | `^9.0.2` | Firma HS256 y decodificación de JWTs con identificador único `jti`. |
| **`passport`** | `^0.7.0` | Middleware de autenticación extensible. |
| **`passport-jwt`** | `^4.0.1` | Estrategia de extracción dual (Cookie `orion_access_token` o header `Authorization: Bearer`). |
| **`cookie-parser`** | `^1.4.7` | Lectura de cookies entrantes para extraer el token `HttpOnly`. |
| **`cors`** | `^2.8.5` | Política de orígenes cruzados con soporte `credentials: true` para desarrollo local y Netlify. |
| **`dotenv`** | `^16.4.7` | Carga de variables de entorno en tiempo de ejecución sin hardcodear secretos. |
| **`express-rate-limit`** | `^7.5.0` | Protección contra fuerza bruta y abuso en rutas globales y de autenticación (`/auth`). |
| **`express-validator`** | `^7.2.1` | Validación declarativa de DPI (13 dígitos), teléfono (8 dígitos), rangos `dBm` y payloads JSON. |
| **`semver`** | `^7.7.1` | Control semántico de versión de la API (`version.config.js`). |
| **`swagger-ui-express`** | `^5.0.1` | Interfaz interactiva OpenAPI 3.0 servida en `/api-docs` y `/api-docs.json`. |

---

## 3. Dependencias de Desarrollo, Calidad y Operaciones

| Herramienta | Versión / Tipo | Uso |
|---|---|---|
| **`nodemon`** | `^3.1.10` *(devDependency)* | Recarga automática en desarrollo (`npm run dev`). |
| **`node:test` + `node:assert/strict`** | Nativo de Node.js 20+ | Suite unitaria `tests/orion-oop.test.js` (`AppError`, `OpticalTelemetryClassifier`, `BaseDTO`). |
| **Docker & Docker Compose** | `Dockerfile`, `docker-compose.yml` | Levanta localmente `mysql:8.0` (InnoDB + scripts `ddl/` y `dml/`) y la API Node.js. |
| **Railway Cloud** | Servicio Node.js + MySQL 8.0 gestionado | Despliegue continuo desde la rama `main` conectado al volumen `mysql-volume`. |
| **Bruno** | Colección HTTP en `bruno/orion-link/` | Pruebas reproducibles de endpoints (`/health`, login, diagnósticos, tickets, despachos). |
