# AGENTS — Roles de Agentes IA, Reglas del Repositorio y Modelos Utilizados (`orion-link-backend`)

Este documento define las directrices operativas para cualquier agente de IA que colabore en **`orion-link-backend`**, los roles especializados empleados durante la ingeniería del proyecto y los modelos de IA de la suscripción utilizados.

---

## 1. Reglas Operativas para Agentes en este Repositorio

1. **Prohibición Absoluta de Lectura de Secretos (`.env`):**
   - Todo agente tiene **estrictamente prohibido** leer, abrir, imprimir, indexar o copiar `.env`.
   - Para consultar variables de entorno, puertos o formato de configuración solo se permite leer [`.env.example`](../.env.example).
2. **Convenciones de Arquitectura OOP y Rutas:**
   - Respetar las capas `routes (11 módulos *.routes.js + container.js + index.js) → middlewares/validators → controllers → services → repositories → MySQL 8.0 InnoDB`.
   - Toda nueva clase de dominio debe heredar de `src/core/base.*.js` y emitir errores tipados de la jerarquía `AppError`.
3. **Convenciones de Base de Datos (`InnoDB` 3NF):**
   - Separar cualquier cambio SQL en `database/ddl/`, `database/dml/` o `database/dql/`. Prohibido duplicar archivos `.sql` en la raíz de `database/`.
   - Mantener consultas parametrizadas (`?`) y mantener compatibilidad con `DatabaseBootstrapper` para despliegues limpios en Railway.
4. **Flujo de Versionado (Gitflow):**
   - Desarrollar cambios atómicos en ramas `feature/*`, `fix/*`, `refactor/*` o `docs/*`, integrar hacia `develop` con `--no-ff`, validar pruebas (`npm test`) y fusionar a `main` con etiqueta SemVer.

---

## 2. Roles de Agentes Especialistas Empleados

| Rol de Ingeniería | Fase / Alcance | Responsabilidad y Entregables |
|---|---|---|
| **Líder de Ciclo de Ingeniería y Arquitectura** | Concepción, diseño OOP y modularización (`v1.0.0`, `v1.4.0`, `v1.5.0`) | Redactar [`requirements/requirements.md`](../requirements/requirements.md), diseñar la arquitectura 100% OOP (`src/core/`, `AppError`, DI en [`src/routes/container.js`](../src/routes/container.js)) y liderar la separación en 11 módulos de rutas por entidad. |
| **Ingeniero de Bases de Datos y Rendimiento** | Diseño DDL/DML/DQL y normalización 3NF (`v1.0.0`, `v1.3.0`, `v1.4.1`) | Diseñar las 13 tablas InnoDB, triggers y Stored Procedures (`sp_run_remote_diagnostic`, `sp_complete_dispatch_order`), purgar scripts `.sql` duplicados, ajustar `docker-compose.yml`, agregar `SELECT DISTINCT` en `DispatchRepository` y resolver la regla de arco vía `trg_before_insert_dispatch_order`. |
| **Líder de Entrega y Gitflow** | Control de versiones y releases (`v1.0.0` – `v1.5.0`) | Estructurar commits atómicos convencionales por módulo/capa, ejecutar fusiones `--no-ff` (`feature/*` → `develop` → `main`), crear tags SemVer y sincronizar `origin` en GitHub. |
| **Auditor de Seguridad** | Sesiones, RBAC y endurecimiento (`v1.1.0`, `v1.4.0`, `v1.5.0`) | Implementar revocación JWT por `jti` (`TokenService`), cabeceras `Cache-Control: no-store`, eliminar contraseñas demo de `AuthService`, validar CORS/RateLimit y fijar en [`SECURITY.md`](./SECURITY.md) la regla explícita sobre `.env`. |
| **Revisor de Código OOP** | Control de calidad y contratos API | Verificar ausencia de lógica duplicada, saneamiento de `password_hash` en `UserDTO`, invariantes de validación en `orion.validators.js` y limpieza de importaciones ESM. |
| **Arquitecto de Diagramas Técnicos** | Documentación visual (`v1.0.0`) | Construir diagramas interactivos HTML + SVG de esquema de base de datos, arquitectura multicapa y flujo de 4 roles en `database/diagram/` y `docs/diagrams/`. |
| **Subagentes de Auditoría (Solo-Lectura)** | Inspección focalizada (`v1.0.0`, `v1.3.0`) | Auditar higiene de documentos `.md` y detectar duplicidades e índices faltantes en `database/` y `src/repositories/` sin contaminar el contexto de implementación. |

---

## 3. Modelos de IA de la Suscripción Utilizados

Las tareas fueron distribuidas según nivel de complejidad técnica y cognitiva entre los modelos disponibles en la suscripción:

| Nivel de Responsabilidad | Modelo de la Suscripción | Uso Aplicado en `orion-link-backend` |
|---|---|---|
| **Planificación, Arquitectura y Despliegue Cloud** | **Gemini 4 Neon** / **Gemini 4 Argon** | Concepción del dominio FTTH/GPON, planificación por hitos, configuración de Railway MySQL y `DatabaseBootstrapper`, diagnóstico de logs de producción y generación de la suite documental (`README.md`, `ARCHITECTURE.md`, `SECURITY.md`, `DECISIONS.md`, `CHANGELOG.md`). |
| **Refactorización Estructural y Criterio Crítico** | **Claude Opus 5.5** | Definición estricta de planes de refactorización modular de rutas por entidad, auditoría de invariantes y trazabilidad de compatibilidad entre capas. |
| **Subagentes de Investigación y Auditoría Acotada** | **Modelos rápidos / equilibrados de la suscripción** | Recolección de dependencias SQL/ORM, inspección de duplicidad de scripts en `database/` y validación de estructura documental. |
