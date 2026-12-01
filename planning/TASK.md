# TASK — Registro de Tareas Realizadas (`orion-link-backend`)

Seguimiento de tareas ejecutadas a partir de las decisiones arquitectónicas (`DECISIONS.md`), ordenadas por hito de entrega.

---

## Hitos Integrados y Publicados en GitHub / Railway

### `v1.5.0` · Separación de Rutas por Entidad, Gobernanza Documental y Changelog
- [x] **T-019 (ADR-009):** Extraer la instanciación de repositorios, servicios y controladores a [`src/routes/container.js`](../src/routes/container.js).
- [x] **T-020 (ADR-009):** Crear los 11 módulos de rutas independientes por entidad (`auth.routes.js`, `user.routes.js`, `plan.routes.js`, `contract.routes.js`, `topology.routes.js`, `diagnostic.routes.js`, `outage.routes.js`, `ticket.routes.js`, `crew.routes.js`, `dispatch.routes.js`, `dashboard.routes.js`).
- [x] **T-021 (ADR-009):** Refactorizar [`src/routes/index.js`](../src/routes/index.js) como agregador único de los 11 sub-enrutadores sobre `/api/v1`.
- [x] **T-022:** Validar sintaxis (`node --check`), pruebas unitarias (`tests/orion-oop.test.js` 3/3) e integridad estática de importaciones/exportaciones ESM en `src/routes/`.
- [x] **T-023 (ADR-010):** Generar la suite documental completa (`README.md`, `IA_CONTENT.md`, `ARCHITECTURE.md`, `STACK_TECH.md`, `SECURITY.md` con prohibición explícita de `.env`, `DECISIONS.md`, `TASK.md`, `SKILLS.md`).
- [x] **T-024 (ADR-010):** Reacondicionar [`AGENTS.md`](./AGENTS.md) para uso público del proyecto (sin referencias de memoria personal) e incorporar [`CHANGELOG.md`](../CHANGELOG.md).

### `v1.4.0` – `v1.4.4` · Despliegue en Railway, Arranque Idempotente y Cero Datos Demo
- [x] **T-015 (ADR-008):** Implementar [`DatabaseBootstrapper`](../src/config/db-bootstrap.js) y soporte para variables `MYSQL*` de Railway en [`env.config.js`](../src/config/env.config.js) y `Dockerfile` (`CMD ["npm", "start"]`).
- [x] **T-016 (ADR-004):** Reemplazar `chk_dispatch_target` por `trg_before_insert_dispatch_order` compatible con MySQL 8.0 (`ON DELETE SET NULL`) y corregir divisor de sentencias SQL para conservar `;` dentro de literales de texto.
- [x] **T-017 (ADR-007):** Eliminar `DEMO_PASSWORDS` de `AuthService` y añadir `GET /api/v1/auth/roles-directory` (`UserRepository.findRepresentativeByEachRole`) consultado desde MySQL.
- [x] **T-018 (ADR-001):** Desplegar servicio `orion-link-backend` + `MySQL` en Railway, configurar CORS con Netlify y documentar URLs en producción en `README.md`.

### `v1.3.0` · Normalización 3NF y Limpieza de Scripts SQL
- [x] **T-012 (ADR-005):** Eliminar los 3 archivos SQL duplicados en la raíz de `database/` y montar `ddl/` + `dml/` explícitamente en [`docker-compose.yml`](../docker-compose.yml).
- [x] **T-013 (ADR-003):** Añadir unicidad `uq_users_dpi`, restricciones 3NF en `nap_boxes`, triggers `trg_before_update_onu` / `trg_after_update_onu` y unificar el umbral óptimo GPON a `-25.00 dBm` en `sp_run_remote_diagnostic`.
- [x] **T-014:** Aplicar `SELECT DISTINCT` en `DispatchRepository.BASE_JOIN_SQL` y añadir Consulta 5 de productividad de cuadrillas en [`database/dql/04-queries.sql`](../database/dql/04-queries.sql).

### `v1.1.0` – `v1.2.1` · Seguridad de Sesión, Identidad Visual y Cross-Links
- [x] **T-009 (ADR-006):** Implementar emisión JWT con `jti` y lista de revocación en [`TokenService`](../src/services/token.service.js), verificación en `PassportConfig` y cabeceras `no-store` en `AuthMiddleware`.
- [x] **T-010:** Incorporar logotipo oficial en [`docs/assets/`](../docs/assets/orion-link-logo.png) y enlaces cruzados al repositorio hermano `orion-link-frontend`.
- [x] **T-011:** Explicar en `README.md` el funcionamiento real FTTH/GPON y la función operativa de los 4 roles RBAC.

### `v1.0.0` · Fundación Específica, Esquema InnoDB y Backend OOP
- [x] **T-001 – T-008 (ADR-002 / ADR-003 / ADR-010):** Especificación V1 (`requirements/requirements.md`), diagramas HTML/SVG, esquema de 13 tablas, capas base OOP, validadores, Swagger UI, colección Bruno, tests `node:test`, repositorio remoto en GitHub e historial Gitflow atómico.
