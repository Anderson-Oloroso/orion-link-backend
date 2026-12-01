# SECURITY — Seguridad, Control de Acceso y Reglas de Secretos (`orion-link-backend`)

---

> [!CAUTION]
> ## REGLA EXPLÍCITA Y OBLIGATORIA: PROHIBICIÓN ABSOLUTA SOBRE `.env`
>
> **ESTÁ TERMINANTEMENTE PROHIBIDO LEER, ABRIR, IMPRIMIR, INDEXAR, COPIAR O EXPONER EL ARCHIVO `.env`.**
>
> Esta prohibición aplica de manera absoluta a **todo agente de IA, subagente, herramienta automatizada, script de diagnóstico o colaborador**.
>
> - **ÚNICAMENTE está permitido leer el archivo [`.env.example`](../.env.example)** para consultar nombres de variables, puertos de referencia y estructura de configuración.
> - El archivo `.env` está excluido explícitamente en `.gitignore` y `.dockerignore` y jamás debe aparecer en commits, logs, prompts, respuestas ni documentación.

---

## 1. Autenticación Dual y Revocación Real de Sesión (`TokenService` + `Passport`)

1. **Emisión Dual (`Cookie HttpOnly` + `Bearer`):**
   - `AuthController.login` y `register` emiten simultáneamente una cookie `HttpOnly` (`orion_access_token`, con `sameSite: 'none'` y `secure: true` en producción HTTPS) y el campo `accessToken` en la respuesta JSON (`HS256`).
2. **Revocación Inmediata en Logout (`jti`):**
   - `TokenService.createAccessToken()` asigna un identificador único `jti` (`crypto.randomUUID()`) a cada JWT.
   - Al ejecutar `POST /api/v1/auth/logout`, `AuthController.logout` extrae el token (de cookie o header `Authorization`), llama a `TokenService.revokeToken(rawToken)` para invalidar el token y su `jti`, limpia la cookie con los mismos atributos y envía `Cache-Control: no-store`.
   - `PassportConfig` (`passReqToCallback: true`) rechaza cualquier token revocado con `401 Unauthorized`, evitando reutilización tras cierre de sesión.
3. **Hashing Estricto de Contraseñas:**
   - `AuthService` verifica exclusivamente mediante `bcrypt.compare(password, user.password_hash)` (cost `10`), sin contraseñas de respaldo ni credenciales demo en código fuente.

---

## 2. Autorización RBAC y Protección Anti-Caché

- **`AuthMiddleware.requireAuth`:** Invoca la estrategia JWT de Passport y, antes de continuar, inyecta cabeceras HTTP anti-caché en toda ruta privada:
  - `Cache-Control: no-store, no-cache, must-revalidate, proxy-revalidate, private`
  - `Pragma: no-cache`
  - `Expires: 0`
- **`AuthMiddleware.requireRole(...roles)`:** Restringe cada endpoint según los 4 roles (`admin`, `support_agent`, `field_tech`, `customer`).
- **Aislamiento por Propiedad:** Los clientes (`customer`) solo consultan `/contracts/me`, ejecutan diagnósticos sobre sus propios contratos y leen/crean comentarios públicos únicamente en sus propios tickets.

---

## 3. Defensa en Profundidad (API, Red y Base de Datos)

| Vector de Riesgo | Mecanismo de Mitigación Implementado | Archivo Responsable |
|---|---|---|
| **Inyección SQL (SQLi)** | Consultas parametrizadas (`?`) vía `mysql2/promise` (`execute` / `query`) en todos los repositorios. | `src/core/base.repository.js`, `src/repositories/*.js` |
| **Fuerza Bruta / DoS** | Limitadores independientes por ventana temporal: límite global (`200 req / 15 min`) y límite estricto en `/auth` (`30 req / 15 min`). | `src/middlewares/rate-limit.middleware.js` |
| **CORS No Autorizado** | Lista blanca en `CORS_ORIGIN` (incluyendo dominio de Netlify y desarrollo local en no-producción) con `credentials: true`. | `src/app.js`, `src/config/env.config.js` |
| **Entradas Malformadas** | Validación previa por esquema (`express-validator`) de DPI de 13 dígitos, teléfono de 8 dígitos, correos y rangos físicos GPON en `dBm`. | `src/validators/orion.validators.js` |
| **Cabeceras HTTP Inseguras** | Middleware dedicado de cabeceras de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, etc.). | `src/middlewares/security-headers.middleware.js` |
| **Fuga de Stack Traces / Hashes** | `UserDTO` excluye `password_hash`; `ErrorMiddleware` serializa errores operacionales (`AppError`) ocultando detalles internos en producción. | `src/dtos/user.dto.js`, `src/middlewares/error.middleware.js` |
| **Exposición de Secretos** | Regla absoluta de no lectura de `.env` (solo `.env.example`) y exclusión en `.gitignore` y `.dockerignore`. | `.gitignore`, `.dockerignore`, `.env.example` |
