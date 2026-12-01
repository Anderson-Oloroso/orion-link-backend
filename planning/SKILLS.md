# SKILLS — Habilidades Implementadas a los Agentes (`orion-link-backend`)

Catálogo de habilidades (`skills`) activadas y ejecutadas por los agentes durante el desarrollo, pruebas, despliegue y documentación de **`orion-link-backend`**.

---

| Skill | Categoría | Roles que la Aplicaron | Resultado Concreto en `orion-link-backend` |
|---|---|---|---|
| **`idea-refine`** | Concepción y Producto | Líder de Ingeniería | Refinamiento de la idea CRM ISP FTTH: definición del alcance OLT → Caja NAP → ONU → Diagnóstico `dBm` → Correlación de fallas masivas (`>= 3` ONUs en `LOS`) → Despacho certificado. |
| **`spec-driven-development`** | Ingeniería por Especificación | Líder de Ingeniería, Revisor de Código | Redacción de [`requirements/requirements.md`](../requirements/requirements.md) con reglas físicas GPON (`-14.00` a `-25.00 dBm`), contratos de API y criterios de los 4 roles previo a codificar endpoints. |
| **`diagram-design`** | Modelado Visual | Arquitecto de Diagramas, Ingeniero de Base de Datos | Creación de diagramas HTML + SVG inline para el esquema InnoDB de 13 tablas (`database/diagram/orion-link-db-schema.html`), arquitectura y flujo multi-rol (`docs/diagrams/`). |
| **`performance-optimization`** | Bases de Datos y Consultas | Ingeniero de Base de Datos | Normalización 3NF, índices compuestos (`idx_tickets_contract_status`, `idx_dispatches_crew_status`), `SELECT DISTINCT` en `DispatchRepository` y purga de scripts SQL duplicados. |
| **`git-workflow-and-versioning`** | Control de Versiones | Líder de Entrega | Estructura Gitflow moderna (`feature/*`, `fix/*`, `refactor/*`, `docs/*` → `develop` → `main`), commits atómicos por responsabilidad, merges `--no-ff` y etiquetas SemVer (`v1.0.0` a `v1.5.0`). |
| **`finishing-a-development-branch`** | Integración y Releases | Líder de Entrega | Verificación de pruebas unitarias (`node --test`), fusión ordenada de ramas hacia `develop` y `main`, y sincronización completa con `origin` en GitHub. |
| **`use-railway`** | Infraestructura Cloud | Líder de Ingeniería, Líder de Entrega | Creación del proyecto `orion-link-backend` en Railway, aprovisionamiento de MySQL 8.0 administrado, configuración de variables (`MYSQL*`, `CORS_ORIGIN`, `JWT_*`), dominio público HTTPS y verificación de logs y endpoints en producción. |
| **`codebase-architecture-audit`** | Descubrimiento y Trazabilidad | Revisor de Código, Subagentes de Auditoría | Mapeo sistemático de dependencias entre módulos, detección de código o scripts duplicados y validación estática de importaciones/exportaciones ESM antes de fusionar a `main`. |
