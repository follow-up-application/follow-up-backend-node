# ADR-0008: Integración con API externa de reportes

- **Estado:** aceptado
- **Fecha:** 01-12-2026
- **Decisores:** equipo de backend

## Contexto

El ADR-0007 eximió la generación local de documentos y dejó fuera del alcance los endpoints de reportes, certificados y documentos. Ahora existe una API Django separada, sobre la misma base PostgreSQL, que genera los PDF/XLSX y expone su propio contrato con `X-Service-Token` e `Idempotency-Key`.

Node sigue siendo la fachada pública: el cliente no debe conocer el host interno, el token de servicio ni el schema `reportes`.

## Decisión

Se mantiene la exención del generador local de PDF/XLSX. Se agrega una integración por puerto/adaptador con la API externa:

- `ReportGateway` en `src/domain/reports/ports.ts` define el contrato de reportes, certificados y documentos.
- `HttpReportGateway` en `src/infra/external/report-client.ts` implementa `fetch` con timeout, `X-Service-Token` e `Idempotency-Key`.
- `ReportsService` en `src/application/reports-service.ts` aplica roles, alcance de certificados y trazabilidad (`solicitadoPor`, `requestId`).
- Las rutas `/api/v1/reportes`, `/api/v1/certificados` y `/api/v1/documentos` se exponen desde Node y delegan en la API externa.

Node no genera archivos, no lee tablas del schema `reportes` y no migra esa base. La disponibilidad de reportes depende de `REPORTS_API_URL` y `REPORTS_SERVICE_TOKEN`.

## Alternativas consideradas

- **Mantener ADR-0007 sin integración:** no permite que los clientes de Node soliciten reportes aunque el servicio Django ya exista.
- **Generar PDF/XLSX en Node:** duplica el servicio externo y reintroduce dependencias que la exención buscaba evitar.
- **Llamar a Django directamente desde el frontend:** filtraría el host interno y el token de servicio.

## Consecuencias

**Positivas**

- Los clientes mantienen un único contrato HTTP y una única autenticación JWT.
- La generación queda aislada en Django, con Node como fachada de autorización e idempotencia.
- La integración es reemplazable por configuración y testeable con un gateway falso.

**Negativas**

- Node depende de la disponibilidad de la API de reportes para esas rutas.
- La descarga usa el UUID del job como capacidad para usuarios autenticados; no hay una tabla local de ownership de jobs en esta entrega.
- Un cambio de contrato en Django requiere actualizar el gateway y los schemas de Node.

## Verificación

- `src/domain/reports/ports.ts`, `src/infra/external/report-client.ts`, `src/application/reports-service.ts`.
- `src/infra/http/routes.ts` y `src/infra/http/schemas.ts`.
- `tests/domain/reports.test.ts`.
- `README.md`, sección "Integración con la API de reportes (Django)".
