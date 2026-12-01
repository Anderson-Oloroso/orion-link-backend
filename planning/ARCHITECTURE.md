# ARCHITECTURE — Arquitectura y Árbol de Directorios (`orion-link-backend`)

## 1. Estilo Arquitectónico y Capas OOP

`orion-link-backend` sigue una arquitectura en capas **100% Orientada a Objetos** sobre **Node.js 20+ (ES Modules)** y **Express 5**, aplicando herencia, polimorfismo, encapsulamiento e inyección explícita de dependencias:

```text
HTTP Request
   │
   ▼
[App (src/app.js)] ──▶ SecurityHeadersMiddleware · Logger · CORS · CookieParser · RateLimit · Passport
   │
   ▼
[Aggregated Router (src/routes/index.js)]
   ├── /auth         ──▶ auth.routes.js
   ├── /users        ──▶ user.routes.js
   ├── /plans        ──▶ plan.routes.js
   ├── /contracts    ──▶ contract.routes.js
   ├── /topology     ──▶ topology.routes.js
   ├── /diagnostics  ──▶ diagnostic.routes.js
   ├── /outages      ──▶ outage.routes.js
   ├── /tickets      ──▶ ticket.routes.js
   ├── /crews        ──▶ crew.routes.js
   ├── /dispatches   ──▶ dispatch.routes.js
   └── /dashboard    ──▶ dashboard.routes.js
          │  (instanciados vía DI en src/routes/container.js)
          ▼
[Middlewares & Validators] ──▶ AuthMiddleware (JWT + RBAC + no-store) · BaseValidator subclasses
          │
          ▼
[Controllers (extends BaseController)] ──▶ Manejo async estandarizado (`this.handle('method')`)
          │
          ▼
[Services (extends BaseService)] ──▶ Reglas de negocio, DTO mapping, TokenService (`jti`)
          │
          ▼
[Repositories (extends BaseRepository)] ──▶ SQL parametrizado y llamadas a Stored Procedures
          │
          ▼
[MySQL 8.0 InnoDB] ──▶ 13 tablas 3NF · 6 Triggers · 2 Stored Procedures ACID · DatabaseBootstrapper
          │
[Error Pipeline] ──▶ ErrorMiddleware captura subclases polimórficas de `AppError`
```

---

## 2. Jerarquías de Herencia y Polimorfismo

- **`src/utils/app-error.js`:** `AppError extends Error` → `ValidationError (400)`, `UnauthorizedError (401)`, `ForbiddenError (403)`, `NotFoundError (404)`, `ConflictError (409)`, `DatabaseError` (traduce códigos MySQL y `SQLSTATE '45000'`).
- **`src/core/`:**
  - `BaseRepository`: encapsula el pool de `mysql2/promise`, `execute`, `query` y mapeo de filas.
  - `BaseService`: encapsula el repositorio y la transformación con `DTOClass`.
  - `BaseController`: provee `handle(methodName)`, `ok(...)`, `created(...)` sin repetir `try/catch`.
  - `BaseDTO`: estandariza `from()` y `fromList()`.
  - `BaseValidator`: ejecuta `express-validator` y lanza `ValidationError`.

---

## 3. Árbol Completo de Directorios (`orion-link-backend`)

```text
orion-link-backend/
├── bruno/
│   └── orion-link/
│       ├── 01-health.bru
│       ├── 02-auth-login.bru
│       ├── 03-run-diagnostic.bru
│       ├── 04-create-ticket.bru
│       ├── 05-complete-dispatch.bru
│       ├── bruno.json
│       └── environments/
│           └── Local.bru
├── database/
│   ├── ddl/
│   │   └── 01-schema.sql                  # 13 tablas MySQL 8.0 InnoDB en 3NF
│   ├── diagram/
│   │   └── orion-link-db-schema.html      # Diagrama físico interactivo HTML/SVG
│   ├── dml/
│   │   ├── 02-seeds.sql                   # Datos semilla de los 4 roles y topología FTTH
│   │   └── 03-procedures-triggers.sql     # 6 triggers y 2 Stored Procedures transaccionales
│   ├── dql/
│   │   └── 04-queries.sql                 # 5 consultas analíticas NOC y SLA
│   └── README.md
├── docs/
│   ├── assets/
│   │   ├── orion-link-logo.png
│   │   └── orion-link-mark.svg
│   └── diagrams/
│       ├── orion-link-architecture.html
│       ├── orion-link-db-schema.html
│       └── orion-link-role-flow.html
├── requirements/
│   └── requirements.md                    # Requisitos funcionales y reglas GPON dBm
├── src/
│   ├── config/
│   │   ├── database.config.js             # Singleton Pool MySQL 8.0 + withTransaction
│   │   ├── db-bootstrap.js                # Inicialización automática idempotente en Railway/Cloud
│   │   ├── env.config.js                  # Lectura centralizada de variables (incluye MYSQL* de Railway)
│   │   ├── jwt.config.js                  # Opciones de firma JWT y cookie HttpOnly
│   │   ├── passport.js                    # JwtStrategy dual (Cookie + Bearer) con validación de revocación
│   │   ├── swagger.config.js              # Especificación OpenAPI 3.0 en /api-docs
│   │   └── version.config.js              # Metadatos SemVer de la API
│   ├── controllers/
│   │   ├── auth-user.controller.js        # AuthController, UserController
│   │   └── operations.controller.js       # TopologyController, ContractController, OperationsController
│   ├── core/
│   │   ├── base.controller.js
│   │   ├── base.dto.js
│   │   ├── base.repository.js
│   │   ├── base.service.js
│   │   └── base.validator.js
│   ├── dtos/
│   │   ├── contract.dto.js
│   │   ├── diagnostic-outage.dto.js
│   │   ├── ticket-dispatch.dto.js
│   │   ├── topology.dto.js
│   │   └── user.dto.js                    # Excluye password_hash de toda respuesta HTTP
│   ├── middlewares/
│   │   ├── auth.middleware.js             # requireAuth (con cabeceras no-store) y requireRole
│   │   ├── error.middleware.js            # Manejador centralizado AppError + 404
│   │   ├── rate-limit.middleware.js       # Límites global y /auth
│   │   └── security-headers.middleware.js # Cabeceras defensivas HTTP
│   ├── repositories/
│   │   ├── contract.repository.js
│   │   ├── diagnostic-outage.repository.js
│   │   ├── ticket-dispatch.repository.js  # SELECT DISTINCT en join con crew_members
│   │   ├── topology.repository.js
│   │   └── user.repository.js             # Incluye findRepresentativeByEachRole()
│   ├── routes/
│   │   ├── auth.routes.js                 # Sub-router /api/v1/auth
│   │   ├── container.js                   # Contenedor DI (Repositorios → Servicios → Controladores)
│   │   ├── contract.routes.js             # Sub-router /api/v1/contracts
│   │   ├── crew.routes.js                 # Sub-router /api/v1/crews
│   │   ├── dashboard.routes.js            # Sub-router /api/v1/dashboard
│   │   ├── diagnostic.routes.js           # Sub-router /api/v1/diagnostics
│   │   ├── dispatch.routes.js             # Sub-router /api/v1/dispatches
│   │   ├── index.js                       # Agregador que reúne los 11 sub-routers
│   │   ├── outage.routes.js               # Sub-router /api/v1/outages
│   │   ├── plan.routes.js                 # Sub-router /api/v1/plans
│   │   ├── ticket.routes.js               # Sub-router /api/v1/tickets
│   │   ├── topology.routes.js             # Sub-router /api/v1/topology
│   │   └── user.routes.js                 # Sub-router /api/v1/users
│   ├── services/
│   │   ├── auth-user.service.js
│   │   ├── operations.service.js
│   │   ├── token.service.js               # Emisión JWT con jti y registro de revocación en logout
│   │   └── topology-contract.service.js
│   ├── utils/
│   │   ├── app-error.js
│   │   ├── logger.js
│   │   └── optical-classifier.js          # Reglas deterministas GPON en dBm
│   ├── validators/
│   │   └── orion.validators.js            # AuthValidator, OperationsValidator
│   ├── app.js                             # Configuración de Express 5 y montaje de apiRouter
│   └── server.js                          # Arranque HTTP + bootstrap MySQL
├── tests/
│   └── orion-oop.test.js                  # Pruebas unitarias nativas (node:test)
├── planning/
│   ├── AGENTS.md
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md
│   ├── IA_CONTENT.md
│   ├── SECURITY.md
│   ├── SKILLS.md
│   ├── STACK_TECH.md
│   └── TASK.md
├── .dockerignore
├── .env.example                           # Única plantilla de variables permitida para lectura
├── .gitignore
├── CHANGELOG.md
├── docker-compose.yml
├── Dockerfile
├── package.json
└── README.md
```

---

## 4. Esquema de Rutas Modular (`/api/v1`)

| Archivo de Ruta | Prefijo Montado en `index.js` | Controladores Asociados |
|---|---|---|
| `src/routes/auth.routes.js` | `/api/v1/auth` | `AuthController`, `UserController` |
| `src/routes/user.routes.js` | `/api/v1/users` | `UserController`, `AuthController` (`/me`) |
| `src/routes/plan.routes.js` | `/api/v1/plans` | `ContractController` |
| `src/routes/contract.routes.js` | `/api/v1/contracts` | `ContractController` |
| `src/routes/topology.routes.js` | `/api/v1/topology` | `TopologyController` |
| `src/routes/diagnostic.routes.js` | `/api/v1/diagnostics` | `OperationsController` |
| `src/routes/outage.routes.js` | `/api/v1/outages` | `OperationsController` |
| `src/routes/ticket.routes.js` | `/api/v1/tickets` | `OperationsController` |
| `src/routes/crew.routes.js` | `/api/v1/crews` | `OperationsController` |
| `src/routes/dispatch.routes.js` | `/api/v1/dispatches` | `OperationsController` |
| `src/routes/dashboard.routes.js` | `/api/v1/dashboard` | `OperationsController` |
