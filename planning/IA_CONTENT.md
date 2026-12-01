# IA_CONTENT — Contexto Integral de Orion Link Backend (`orion-link-backend`)

Este documento sintetiza el conocimiento funcional, técnico y operativo del repositorio **`orion-link-backend`** para orientar tanto a ingenieros humanos como a agentes de IA en futuras iteraciones sin necesidad de explorar todo el historial.

---

## 1. ¿Qué es Orion Link?

**Orion Link** es un Sistema CRM de Soporte Técnico y Operaciones ISP especializado en redes de fibra óptica hasta el hogar (**FTTH / GPON**). Resuelve la desconexión clásica entre la mesa de ayuda y la planta externa, permitiendo saber en segundos si una falla reportada por un suscriptor corresponde a:

1. Un problema local de red Wi-Fi o energía del domicilio (resolución remota N1).
2. Una degradación física de última milla en la acometida drop (`-25.01` a `-27.99 dBm`, requiere despacho individual).
3. Una **falla masiva de planta externa** en una **Caja NAP** o cabecera **OLT** (`>= 3` ONUs de la misma Caja NAP en pérdida de señal `LOS <= -28.00 dBm`).

---

## 2. Flujo Operativo End-to-End (FTTH / GPON)

```text
[1] OLT (Cabecera) ──▶ [2] Caja NAP (Splitter 1:8 / 1:16) ──▶ [3] Terminal ONU ──▶ [4] Contrato Suscriptor
                                                                         │
                                                                         ▼
[5] Diagnóstico Óptico Remoto (`sp_run_remote_diagnostic`)
     ├── -14.00 a -25.00 dBm  ──▶ online (optimal)      ──▶ Ticket N1 remoto (Wi-Fi)
     ├── -25.01 a -27.99 dBm  ──▶ high_attenuation      ──▶ Revisión de conector/drop
     └── <= -28.00 dBm        ──▶ los (critical)
                                     │
                                     ▼ (si >= 3 ONUs en esa NAP están en `los`)
[6] Correlación Automática de Falla Masiva (`mass_outages`) + Vinculación de Tickets
                                     │
                                     ▼
[7] Despacho de Cuadrilla (`dispatch_orders`) ──▶ Estado `en_route` ──▶ `on_site`
                                     │
                                     ▼
[8] Cierre Certificado (`sp_complete_dispatch_order`)
     └── Exige lectura OPM entre -14.00 y -25.00 dBm + metraje de fibra:
         Restaura ONU(s) → Caja NAP (`operational`) → Falla Masiva → Tickets → Cuadrilla (`available`)
```

---

## 3. Roles Autenticados del Sistema (RBAC)

| Rol (`users.role`) | Actor | Alcance en el Backend |
|---|---|---|
| **`admin`** | Administrador / Ingeniero NOC | Control total: OLTs, Cajas NAP, declaración/resolución de fallas masivas, contratos, tickets, despachos, auditoría de usuarios (`/users`) y cierre de órdenes. |
| **`support_agent`** | Agente de Soporte Técnico N1/N2 | Lectura de topología/contratos/usuarios, diagnóstico óptico remoto (con simulación dBm), triaje/resolución de tickets y despacho de cuadrillas. |
| **`field_tech`** | Técnico de Cuadrilla en Campo | Consulta de topología y cuadrillas, visualización filtrada de las órdenes asignadas a su cuadrilla, transición a `en_route` / `on_site` y cierre certificado en `dBm`. |
| **`customer`** | Cliente Suscriptor FTTH | Aislamiento estricto por propiedad: consulta sus contratos (`/contracts/me`), ejecuta autodiagnóstico sin inyección simulada, abre/consulta sus tickets (`/tickets`) y ve alertas masivas de su sector. |

---

## 4. Ecosistema de Repositorios y Despliegues en Vivo

| Componente | Repositorio GitHub | URL en Producción |
|---|---|---|
| **Backend (`orion-link-backend`)** | [github.com/Anderson-Oloroso/orion-link-backend](https://github.com/Anderson-Oloroso/orion-link-backend) | [`https://orion-link-backend-production.up.railway.app/api/v1/health`](https://orion-link-backend-production.up.railway.app/api/v1/health) · Swagger: [`/api-docs`](https://orion-link-backend-production.up.railway.app/api-docs) |
| **Frontend (`orion-link-frontend`)** | [github.com/Anderson-Oloroso/orion-link-frontend](https://github.com/Anderson-Oloroso/orion-link-frontend) | [`https://orion-link-frontend.netlify.app`](https://orion-link-frontend.netlify.app) |
