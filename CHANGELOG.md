# CHANGELOG — Historial de Versiones (`orion-link-backend`)

Todos los cambios relevantes de este repositorio se documentan siguiendo el formato [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico (SemVer)](https://semver.org/lang/es/).

---

## [1.5.3] - 2026-12-01

### Cambiado
- Actualizada la URL oficial de producción del repositorio hermano `orion-link-frontend` en Netlify a [`https://orion-link.netlify.app`](https://orion-link.netlify.app) en [`README.md`](./README.md) y [`planning/IA_CONTENT.md`](./planning/IA_CONTENT.md).

---

## [1.5.2] - 2026-12-01

### Añadido
- Propiedad `EnvConfig.trustProxy` (`TRUST_PROXY_HOPS=1` en `.env.example`) para resolver la IP real del cliente detrás de proxies inversos y Docker/Railway.
- Exposición explícita de cabeceras estándar de Rate Limit en `cors()` (`exposedHeaders: ['Retry-After', 'RateLimit-Limit', 'RateLimit-Remaining', 'RateLimit-Reset']`).
- Método estático `RateLimitMiddleware.formatWaitWindow(windowMs)` para calcular dinámicamente mensajes de espera en segundos o minutos.
- Pruebas unitarias deterministas de seguridad/rate-limit en [`tests/orion-oop.test.js`](./tests/orion-oop.test.js) y scripts de operación `docker:*` y `qa:*` en [`package.json`](./package.json).

### Corregido
- Aislamiento por IP cliente en `express-rate-limit` habilitando `app.set('trust proxy', EnvConfig.trustProxy)` en [`src/app.js`](./src/app.js).
- Exención de `/health` y `/api/v1/health` en `RateLimitMiddleware.globalLimiter()` para evitar que sondas de salud consuman cuota de usuarios.
- Eliminación del texto fijo `"Espere 15 minutos."` en [`src/middlewares/rate-limit.middleware.js`](./src/middlewares/rate-limit.middleware.js).

---

## [1.5.1] - 2026-12-01

### Cambiado
- Unificación de los 8 documentos de planificación, arquitectura y gobernanza (`IA_CONTENT.md`, `ARCHITECTURE.md`, `STACK_TECH.md`, `SECURITY.md`, `DECISIONS.md`, `TASK.md`, `AGENTS.md`, `SKILLS.md`) dentro de la carpeta dedicada [`planning/`](./planning/ARCHITECTURE.md), manteniendo `README.md` y `CHANGELOG.md` en la raíz del repositorio y actualizando todos los enlaces cruzados.

---

## [1.5.0] - 2026-11-30

### Añadido
- Contenedor explícito de inyección de dependencias [`src/routes/container.js`](./src/routes/container.js) compartiendo las instancias de repositorios, servicios y controladores.
- Separación completa de rutas en **11 sub-enrutadores independientes por entidad**: `auth.routes.js`, `user.routes.js`, `plan.routes.js`, `contract.routes.js`, `topology.routes.js`, `diagnostic.routes.js`, `outage.routes.js`, `ticket.routes.js`, `crew.routes.js`, `dispatch.routes.js` y `dashboard.routes.js`.
- Suite completa de gobernanza y documentación técnica: [`IA_CONTENT.md`](./planning/IA_CONTENT.md), [`ARCHITECTURE.md`](./planning/ARCHITECTURE.md), [`STACK_TECH.md`](./planning/STACK_TECH.md), [`SECURITY.md`](./planning/SECURITY.md) (con prohibición explícita de lectura sobre `.env`), [`DECISIONS.md`](./planning/DECISIONS.md), [`TASK.md`](./planning/TASK.md), [`AGENTS.md`](./planning/AGENTS.md), [`SKILLS.md`](./planning/SKILLS.md) y este `CHANGELOG.md`.

### Cambiado
- Refactorizado [`src/routes/index.js`](./src/routes/index.js) como agregador limpio que monta los 11 sub-enrutadores sobre `/api/v1`.
- Reacondicionado [`AGENTS.md`](./planning/AGENTS.md) con roles públicos de ingeniería, reglas estrictas del repositorio y modelos de IA empleados.

---

## [1.4.4] - 2026-11-25

### Corregido
- Divisor de sentencias SQL en [`DatabaseBootstrapper.splitStandardSqlStatements`](./src/config/db-bootstrap.js) para partir únicamente por `;` al final de línea y conservar puntos y comas dentro de textos descriptivos de semillas.

---

## [1.4.3] - 2026-11-25

### Añadido
- URLs verificadas de producción en Railway (`orion-link-backend`) y Netlify (`orion-link-frontend`) en [`README.md`](./README.md).

---

## [1.4.2] - 2026-11-25

### Corregido
- Siembra idempotente (`INSERT IGNORE INTO`) para las 13 tablas en `DatabaseBootstrapper` y selección completa de `is_active` en `UserRepository.findRepresentativeByEachRole()`.

---

## [1.4.1] - 2026-11-25

### Corregido
- Reemplazo de la restricción `chk_dispatch_target` por el trigger `trg_before_insert_dispatch_order` compatible con MySQL 8.0 (`ON DELETE SET NULL`), y ajuste de `Dockerfile` a `CMD ["npm", "start"]`.

---

## [1.4.0] - 2026-11-25

### Añadido
- [`DatabaseBootstrapper`](./src/config/db-bootstrap.js) y soporte para variables `MYSQL*` de Railway en [`EnvConfig`](./src/config/env.config.js) para inicialización automática de esquema, semillas y rutinas en producción.
- Endpoint público `GET /api/v1/auth/roles-directory` consultado en tiempo real sobre MySQL InnoDB.
- Soporte CORS dinámico para dominios `*.netlify.app`.

### Eliminado
- Eliminación del conjunto `DEMO_PASSWORDS` en `AuthService`: toda autenticación valida estrictamente con `bcrypt.compare`.

---

## [1.3.0] - 2026-11-25

### Cambiado
- Normalización 3NF reforzada en [`database/ddl/01-schema.sql`](./database/ddl/01-schema.sql): `UNIQUE KEY uq_users_dpi`, restricciones de capacidad/ratio splitter en `nap_boxes` e índice compuesto `idx_tickets_contract_status`.
- Triggers `trg_before_update_onu` y `trg_after_update_onu`, vinculación automática de `id_last_diagnostic` y unificación de umbral óptimo GPON a `-25.00 dBm` en [`database/dml/03-procedures-triggers.sql`](./database/dml/03-procedures-triggers.sql).
- `SELECT DISTINCT` en [`DispatchRepository.BASE_JOIN_SQL`](./src/repositories/ticket-dispatch.repository.js) y Consulta 5 de productividad de cuadrillas en [`database/dql/04-queries.sql`](./database/dql/04-queries.sql).
- Montaje explícito de `ddl/` y `dml/` en [`docker-compose.yml`](./docker-compose.yml).

### Eliminado
- Eliminación de los 3 scripts `.sql` duplicados en la raíz de `database/`.

---

## [1.2.1] - 2026-11-25

### Cambiado
- Unificación al logotipo horizontal oficial [`docs/assets/orion-link-logo.png`](./docs/assets/orion-link-logo.png) y tabla de enlaces cruzados con `orion-link-frontend` en [`README.md`](./README.md).

---

## [1.2.0] - 2026-11-25

### Añadido
- Integración de recursos gráficos oficiales de marca en `docs/assets/` y cabecera visual en `README.md`.

---

## [1.1.0] - 2026-11-25

### Añadido
- Emisión de `jti` único por JWT y registro de revocación en [`TokenService`](./src/services/token.service.js) verificado por `PassportConfig`.
- Cabeceras HTTP `Cache-Control: no-store` en [`AuthMiddleware`](./src/middlewares/auth.middleware.js) y prueba unitaria de revocación.
- Documentación detallada de la operación FTTH real y los 4 roles RBAC en [`README.md`](./README.md).

---

## [1.0.0] - 2026-11-25

### Añadido
- Arquitectura backend 100% OOP (`src/core/`, `AppError`, controladores, servicios, repositorios, DTOs y validadores), MySQL 8.0 InnoDB de 13 tablas, Swagger UI, colección Bruno, Docker Compose y estructura Gitflow inicial.
