# ADR-0007: Exención de `DocumentGenerator`

- **Estado:** aceptado
- **Fecha:** 30-11-2026
- **Decisores:** equipo de backend

## Contexto

El plan del TPI permite eximir la generación de documentos cuando el grupo tiene dos integrantes, siempre que la decisión quede registrada explícitamente. Este repositorio entrega una API REST Node/TypeScript para la gestión académica; se explica que existe un servicio Django separado, sobre la misma base PostgreSQL, para producir reportes y certificados en PDF/XLSX. Ese servicio es una referencia de diseño, no código incluido en este proyecto.

Hoy no existe un puerto `DocumentGenerator`, adaptador PDF/XLSX, fake en memoria ni rutas `/api/v1/reportes`, `/api/v1/certificados` o `/api/v1/documentos` en `src/`. La decisión debe cerrar el ítem pendiente T22 sin agregar dependencias ni implementación parcial.

## Decisión

**`DocumentGenerator` se exime: no se implementa en este backend.**

No se agregará el puerto `DocumentGenerator`, adaptadores PDF/XLSX, implementación fake en memoria, tests específicos ni endpoints de reportes, certificados o documentos en esta API. La generación de constancias, boletines, reportes y certificados queda fuera del alcance de la entrega Node.

Si más adelante se decide incorporarla, debe hacerse como servicio separado y registrarse con un ADR nuevo que reemplace esta exención; este ADR permanece inmutable.

## Alternativas consideradas

- **Implementar puerto + adaptador PDF + fake en memoria + tests:** cumple el ítem del plan, pero incorpora dependencias de generación de documentos, plantillas, almacenamiento y verificación de certificados, además de endpoints nuevos, sin ser imprescindible para el alcance acordado del grupo.
- **Generar documentos de forma síncrona dentro de la API Node:** mezcla la fachada pública con un proceso pesado y aleja el diseño de la guía de servicio separado ya documentada.
- **Dejar la decisión implícita:** descartada porque el plan exige una declaración explícita y verificable.

## Consecuencias

**Positivas**

- El alcance de la entrega queda cerrado y verificable en `README.md`.
- No se introducen dependencias de PDF/XLSX ni lógica de certificados en la API principal.
- La guía Django sigue siendo la referencia para una eventual implementación futura sin duplicar decisiones.

**Negativas**

- Los clientes de esta API no pueden solicitar reportes, constancias ni certificados; la funcionalidad no está disponible en la entrega actual.
- La cobertura del TPI queda reducida en este ítem, amparada por la exención declarada.

## Verificación

La decisión se declara en `README.md` (sección "Exención de `DocumentGenerator`"). No hay cambios en `src/domain/shared/ports.ts` ni nuevas rutas en `src/infra/http/routes.ts`.
