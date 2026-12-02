# Follow App - Backend

Follow App es una API REST de gestión educativa para instituciones secundarias.
Permite administrar usuarios con roles (administrador, preceptor, docente, alumno y tutor), cursos, materias e inscripciones.
Registra clases, asistencias, justificaciones, períodos, instancias de evaluación y calificaciones con reglas de condición.
Incluye autenticación JWT con refresh tokens, autorización por rol y recurso, auditoría e idempotencia.
Suma importación masiva de alumnos por CSV con procesamiento en worker threads y notificaciones asíncronas.

## Índice de `docs/`

| Área | Documento | Contenido |
| --- | --- | --- |
| API | [api.md](docs/api.md) | Contrato HTTP, esquemas, errores y ejemplos de request/response. |
| Modelo | [modelo.md](docs/modelo.md) | Entidades, relaciones, estados y transiciones del dominio. |
| Seguridad | [ataque.md](docs/ataque.md) | Matriz de ataque, hipótesis, evidencia, bitácoras y plantilla de hallazgos. |
| Medición | [INFORME-MEDICIONES.md](docs/INFORME-MEDICIONES.md) | Baselines de `/health`, importación CSV y efectos sobre el event loop. |
| Medición | [resumen.json](docs/mediciones/resumen.json) | Resumen de datos de las corridas de medición. |
| Colección | [follow-up-api.postman_collection.json](docs/postman/follow-up-api.postman_collection.json) | Requests y scripts para ejecutar la API desde Postman. |
| ADR | [README.md](docs/adr/README.md) | Convenciones e índice de decisiones de arquitectura. |
| ADR | [0001-node-typescript-esm.md](docs/adr/0001-node-typescript-esm.md) | Node.js 22 + TypeScript estricto + ESM. |
| ADR | [0002-postgresql-sql-node-pg-migrate.md](docs/adr/0002-postgresql-sql-node-pg-migrate.md) | PostgreSQL con SQL directo y `node-pg-migrate`, sin ORM. |
| ADR | [0003-jwt-refresh-autorizacion-por-recurso.md](docs/adr/0003-jwt-refresh-autorizacion-por-recurso.md) | JWT de acceso corto, refresh tokens y autorización por recurso. |
| ADR | [0004-bloqueo-pesimista-cierre-calificaciones.md](docs/adr/0004-bloqueo-pesimista-cierre-calificaciones.md) | Bloqueo pesimista y transacciones para cierre de calificaciones. |
| ADR | [0005-worker-threads-importacion-csv.md](docs/adr/0005-worker-threads-importacion-csv.md) | `worker_threads` para la importación CSV. |
| ADR | [0006-idempotencia-errores-uniformes.md](docs/adr/0006-idempotencia-errores-uniformes.md) | Idempotencia y manejo uniforme de errores. |
| ADR | [0007-documentgenerator-eximido.md](docs/adr/0007-documentgenerator-eximido.md) | Exención explícita de `DocumentGenerator`. |
| ADR | [0008-integracion-api-reportes-externa.md](docs/adr/0008-integracion-api-reportes-externa.md) | Fachada HTTP hacia la API externa de reportes Django. |

## Alcance y limitaciones conocidas

### Alcance

- Backend de la API REST `/api/v1` para Follow App: identidad con JWT y refresh tokens, autorización por rol y recurso, administración académica, asistencias, calificaciones, condiciones, importación CSV con `worker_threads`, auditoría e idempotencia.
- Endpoints operativos: `GET /health`, `GET /ready` y métricas internas protegidas por loopback o token.
- Persistencia en PostgreSQL 16 con SQL parametrizado y migraciones `node-pg-migrate`; datos de prueba provistos por el seed local.
- Fachada HTTP hacia la API externa de reportes Django para reportes, certificados y documentos; Node valida JWT, roles e idempotencia y no genera PDF/XLSX.
- Contrato HTTP, modelo de dominio y decisiones de arquitectura documentados en [docs/api.md](docs/api.md), [docs/modelo.md](docs/modelo.md) y [docs/adr/README.md](docs/adr/README.md).

Fuera de alcance: frontend, despliegue de producción, soporte multi-institución y la generación local de documentos. La generación PDF/XLSX queda delegada al servicio Django separado.

### Exención de `DocumentGenerator`

**Decisión: `DocumentGenerator` se exime; no se implementa un generador local en este backend.** La generación de constancias, boletines, reportes y certificados queda delegada al servicio Django separado, amparada por la exención permitida para grupos de dos. Node no incluye puerto `DocumentGenerator`, adaptador PDF/XLSX ni lógica de generación.

Node sí expone `/api/v1/reportes`, `/api/v1/certificados` y `/api/v1/documentos` como fachada hacia esa API externa. El gateway está en `src/infra/external/report-client.ts`, la autorización en `src/application/reports-service.ts` y las rutas en `src/infra/http/routes.ts`. La decisión original está en [ADR-0007](docs/adr/0007-documentgenerator-eximido.md) y la integración en [ADR-0008](docs/adr/0008-integracion-api-reportes-externa.md).

### Limitaciones conocidas

- `meta.total` de los listados paginados es `offset + data.length`, no un `COUNT`; no sirve para calcular páginas ([docs/api.md](docs/api.md):416).
- No hay parámetros de orden (`sort`, `order`, etc.); enviarlos devuelve `422 VALIDATION_ERROR` ([docs/api.md](docs/api.md):471).
- Algunos listados devuelven array plano sin `meta`; `GET /materias/:id/inscripciones` ignora `limit`/`offset` y `estado` se filtra en memoria después del `LIMIT/OFFSET` en dos endpoints de inscripciones ([docs/api.md](docs/api.md):422-467).
- `GET /asistencias` sin filtros no aplica alcance por rol y devuelve todas las asistencias; usar siempre `clase_id` o `alumno_id` con `periodo_id` ([docs/api.md](docs/api.md):465).
- Los códigos `PERIOD_CLOSED` y `PERIOD_INCOMPLETE` están declarados pero no se lanzan: los cierres responden `CONFLICT` o devuelven el cierre existente ([docs/api.md](docs/api.md):269).
- La importación larga con la configuración por defecto mostró agotamiento del pool y respuestas `500`; las mediciones de 20.000 filas usaron `DB_POOL_MAX=60`, heartbeat de 120 s y lease de 600 s ([INFORME-MEDICIONES.md](docs/INFORME-MEDICIONES.md):214-245).
- Las mediciones corren en un host compartido, con una sola repetición por escenario de importación, `/health` como techo HTTP sintético y sin RPS bajo carga de importación; los scripts auxiliares de `tmp/` no están versionados ([INFORME-MEDICIONES.md](docs/INFORME-MEDICIONES.md):240-253).

## Requisitos

- Node.js 22 o superior
- PostgreSQL 16 (o Docker para levantar la base)
- npm

## Puesta en marcha

### Clon limpio (desde cero)

1. Verificar requisitos:

```bash
node -v            # debe ser >= 22
npm -v
docker --version   # solo si se usa PostgreSQL en Docker
```

2. Clonar el repositorio y ubicarse en la carpeta:

```bash
git clone https://github.com/follow-up-application/follow-up-backend-node.git
cd follow-up-backend-node
```

3. Crear el archivo de entorno (si el repo ya estaba clonado, empezar por acá):

```bash
Copy-Item .env.example .env        # PowerShell
# cp .env.example .env             # Bash/Git Bash
```

4. Instalar dependencias exactas:

```bash
npm ci
```

5. Levantar PostgreSQL. En un volumen nuevo se crean las bases `follow` y `follow_test` desde `docker/init-test-db.sql`. El `.env.example` apunta a `localhost:55432`, el puerto publicado por el compose:

```bash
docker compose up -d db
```

Para descartar un estado anterior, ejecutar `docker compose down -v` y luego el comando anterior.

6. Aplicar migraciones y cargar datos de prueba:

```bash
npm run setup
```

7. Iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

8. Verificar que la API responda:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/ready
```

En PowerShell, `curl` es un alias de `Invoke-WebRequest`; usar `curl.exe` si se prefiere la sintaxis anterior.

La API queda disponible en la URL base `http://localhost:3000`, con el prefijo `/api/v1` para los endpoints de negocio. Los healthchecks y la colección de requests se detallan en la sección siguiente.

### Arranque conjunto con Reports

Para usar las rutas de reportes y certificados no alcanza con Node: también deben estar activos Django, Redis y un worker de Celery. En el repositorio hermano `follow-up-backend-python`:

```powershell
cd ..\follow-up-backend-python
.\.venv\Scripts\Activate.ps1
python manage.py migrate
python manage.py runserver 8000
```

En otra terminal, levantar Redis si no está corriendo y el worker de Celery:

```powershell
docker run -d --name follow-up-reports-redis -p 6379:6379 redis:7-alpine
cd ..\follow-up-backend-python
.\.venv\Scripts\Activate.ps1
celery -A config worker --pool=solo -l info
```

Antes de iniciar Node, `REPORTS_SERVICE_TOKEN` de Node debe ser idéntico al `SERVICE_TOKEN` de Django. La guía completa de Django está en `follow-up-backend-python/README.md`.

Validación opcional después del arranque:

```bash
npm run typecheck
npm test
```

`npm run test:security` usa `DATABASE_TEST_URL` y la base `follow_test` creada en el paso 5.

## URL base, healthchecks y colección de requests

| Concepto | Valor |
| --- | --- |
| URL base | `http://localhost:3000` |
| Prefijo de la API | `http://localhost:3000/api/v1` |
| Healthcheck de disponibilidad | `GET /health` → `200` con `{"status":"ok"}`. No consulta la base. |
| Healthcheck de preparación | `GET /ready` → `200` cuando PostgreSQL y las migraciones están listos; `503` si la base no responde. |
| Colección Postman | [docs/postman/follow-up-api.postman_collection.json](docs/postman/follow-up-api.postman_collection.json) (v2.1, sin environment separado). |

La variable `baseUrl` de la colección viene precargada con `http://localhost:3000`. Para verificar los healthchecks desde PowerShell:

```bash
curl.exe http://localhost:3000/health
curl.exe http://localhost:3000/ready
```

## Integración con la API de reportes (Django)

Node y la API de reportes comparten PostgreSQL, pero no las tablas: Node usa el schema `public` y Reports usa `reportes`. Node no debe ejecutar migraciones de Reports, leer sus tablas ni usar `manage.py migrate --database=follow`.

### Variables de Node

| Variable | Valor local | Uso |
| --- | --- | --- |
| `REPORTS_API_URL` | `http://localhost:8000/api/v1` | URL interna de Reports. En Docker, `http://reports:8000/api/v1` si el servicio se llama `reports`. |
| `REPORTS_SERVICE_TOKEN` | Igual a `SERVICE_TOKEN` de Django | Se envía en el header `X-Service-Token`. No es un JWT de usuario. |
| `REPORTS_TIMEOUT_MS` | `10000` | Timeout para llamadas internas a Reports. |
| `INTERNAL_NODE_TO_DJANGO_SECRET` | Compartido con Django | Secreto para callbacks internos Node→Django. No reemplaza a `REPORTS_SERVICE_TOKEN`. |
| `INTERNAL_DJANGO_TO_NODE_SECRET` | Compartido con Django | Secreto para callbacks internos Django→Node. No se expone al cliente. |

### Colección Postman

La carpeta `09 - Reportes y certificados (Node)` de [docs/postman/follow-up-api.postman_collection.json](docs/postman/follow-up-api.postman_collection.json) llama a la fachada Node con `baseUrl=http://localhost:3000` y `Bearer {{accessToken}}`. No requiere `serviceToken`: Node agrega `X-Service-Token` del lado servidor usando `REPORTS_SERVICE_TOKEN`.

Los endpoints de creación requieren `Content-Type: application/json`, el Bearer de Node e `Idempotency-Key` de al menos 8 caracteres. Los cuerpos usan `formato` y los IDs/filtros del reporte; `solicitadoPor` y `requestId` son inyectados por Node.

Para depurar Django de forma directa existe la colección local `docs/reports/follow-reports.postman_collection.json`, con su environment `docs/reports/follow-reports.postman_environment.json` que contiene secretos y no se versiona. Esa colección apunta a `http://localhost:8000` y sí requiere `X-Service-Token`.

| Grupo | Endpoints |
| --- | --- |
| Sistema | `GET /health`, `GET /ready` |
| Catálogo | `GET /api/v1/documentos/tipos` |
| Reportes | `POST /api/v1/reportes/{asistencia,calificaciones,condiciones,inscripciones,auditoria}` |
| Certificados | `POST /api/v1/certificados/{regularidad,calificaciones,asistencia,inscripcion}`, `GET /api/v1/certificados/verificar`, `POST /api/v1/certificados/:id/anular` |
| Documentos | `GET /api/v1/documentos/:jobId`, `POST /api/v1/documentos/:jobId/cancelar`, `GET /api/v1/documentos/:jobId/descargar` |

La colección versionada valida el flujo real: el cliente llama a Node, y Node valida el JWT de usuario, aplica roles e idempotencia y reenvía a Reports con `X-Service-Token` solo del lado servidor. El cliente nunca recibe el token de servicio, URLs internas ni acceso al schema `reportes`.

### Rutas expuestas por Node

Las rutas usan el JWT normal de Node, no `X-Service-Token`. Las mutaciones requieren `Idempotency-Key`; Node conserva esa cabecera y la reenvía a Reports.

| Método | Ruta | Rol | Body / respuesta |
| --- | --- | --- | --- |
| `POST` | `/api/v1/reportes/:tipo` | `administrador`, `preceptor`, `docente` | Body de reporte; devuelve el job de Reports. |
| `POST` | `/api/v1/certificados/:tipo` | Staff; `alumno` solo propio; `tutor` solo alumnos vinculados | Body de certificado; fuerza `formato: pdf`. |
| `GET` | `/api/v1/certificados/verificar` | Público | Query `numero` y `hash`; valida un certificado. |
| `POST` | `/api/v1/certificados/:id/anular` | `administrador` | Body `motivo`; anula el certificado. |
| `GET` | `/api/v1/documentos/tipos` | Cualquier autenticado | Catálogo de tipos de documento. |
| `GET` | `/api/v1/documentos/:id` | Cualquier autenticado | Estado del job. |
| `GET` | `/api/v1/documentos/:id/descargar` | Cualquier autenticado | Proxy binario del archivo; conserva `Content-Type`/`Content-Disposition`. |
| `POST` | `/api/v1/documentos/:id/cancelar` | Staff | Cancela el job. |

`:tipo` acepta `asistencia`, `calificaciones`, `condiciones`, `inscripciones` o `auditoria` para reportes, y `regularidad`, `calificaciones`, `asistencia` o `inscripcion` para certificados. `solicitadoPor` y `requestId` pueden venir en el body por compatibilidad, pero Node los ignora y los reemplaza por el actor y el `requestId` del request. La descarga de documentos usa el UUID del job como capacidad para usuarios autenticados; no hay tabla local de ownership de jobs en esta entrega.

### Schema y permisos

Reports es dueño del schema `reportes` y lee las tablas académicas de `public`. El `.env.example` de Django usa dos roles: `reports_reader` para leer `public` y `reports_writer` para escribir `reportes`.

Si usás la PostgreSQL del compose de este repositorio (usuario `follow`, puerto `55432`), crear los roles y el schema antes de migrar Django:

```sql
CREATE ROLE reports_reader LOGIN PASSWORD 'reports_reader';
CREATE ROLE reports_writer LOGIN PASSWORD 'reports_writer';

GRANT CONNECT ON DATABASE follow TO reports_reader, reports_writer;

GRANT USAGE ON SCHEMA public TO reports_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO reports_reader;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO reports_reader;

CREATE SCHEMA IF NOT EXISTS reportes AUTHORIZATION reports_writer;
GRANT USAGE, CREATE ON SCHEMA reportes TO reports_writer;
```

También se puede usar un único usuario `follow` para ambas conexiones de Django en desarrollo. En ese caso, crear el schema así:

```sql
CREATE SCHEMA IF NOT EXISTS reportes AUTHORIZATION follow;
GRANT USAGE, CREATE ON SCHEMA reportes TO follow;
```

Luego, en el proyecto Django:

```bash
python manage.py migrate
```

No usar `--database=follow`: el router de Reports solo aplica migraciones de `reports` sobre la conexión `default`, y `auth`/`contenttypes` no crean tablas en ese schema. La migración `0002_documentjob_kind` es necesaria para distinguir reportes de certificados cuando comparten el mismo nombre de tipo.

## Comandos disponibles

### Desarrollo y ejecución

```bash
npm run dev            # Servidor con recarga automática (tsx watch)
npm run build          # Compilar TypeScript a dist/
npm start              # Ejecutar la versión compilada
```

### Base de datos

```bash
npm run db:migrate     # Aplicar migraciones
npm run db:rollback    # Revertir la última migración
npm run db:seed        # Cargar datos de prueba
npm run db:reset       # Reiniciar esquema, migrar y sembrar
npm run setup          # Esperar la base, migrar y sembrar
```

### Tests

```bash
npm test               # Toda la suite
npm run test:domain    # Tests de dominio
npm run test:integration # Tests de integración
npm run test:security  # Tests de seguridad
npm run test:concurrency # Tests de concurrencia
npm run test:watch     # Tests en modo watch
```

### Calidad de código

```bash
npm run lint           # ESLint
npm run typecheck      # Verificación de tipos
npm run format         # Formatear con Prettier
npm run format:check   # Verificar formato
```

### Medición y carga (opcionales)

```bash
npm run heavy:generate-csv     # Generar CSV de alumnos
npm run heavy:prepare-courses  # Preparar cursos para la prueba
npm run heavy:import:naive     # Importación de referencia (hilo principal)
npm run heavy:import:final     # Importación con el worker
npm run load:health            # Prueba de carga sobre /health
npm run load:import            # Prueba de carga sobre importación
```

## Usuarios de prueba

Creados por `npm run db:seed` (solo en entornos que no sean producción). El login se realiza con `username` y `password` en `POST /api/v1/auth/login`.

| Rol | Username | Contraseña | Observaciones |
| --- | --- | --- | --- |
| Administrador | `admin` | `Admin1234!` | Acceso completo |
| Preceptor | `PRE-30111222-2026` | `30111222` | Debe cambiar la contraseña |
| Docente | `DOC-30222333-2024` | `30222333` | Debe cambiar la contraseña |
| Alumno | `EST-40123456-2026` | `40123456` | Debe cambiar la contraseña |
| Tutor | `laura@example.com` | `Tutor1234!` | El username es el email |

## Colección Postman

La colección está en `docs/postman/follow-up-api.postman_collection.json` (formato v2.1). No requiere un environment separado: todas las variables vienen precargadas en la colección.

### Importar

1. Postman → **Import** → **File** → seleccionar `docs/postman/follow-up-api.postman_collection.json`.
2. Verificar que `baseUrl` sea `http://localhost:3000` (o el endpoint donde corre la API).
3. No hay secretos reales: los tokens arrancan vacíos y las credenciales son las del seed local de la tabla anterior.

### Ejecutar

Con la API levantada (`npm run setup` y `npm run dev`), ejecutar los folders en este orden:

1. `00 - Operativos`: `Health` y `Ready`.
2. `01 - Autenticación y sesión`: `Login` (o su alias) con admin. Guarda `accessToken`/`refreshToken` y `adminAccessToken`/`adminRefreshToken`.
3. `02 - Identidad` → `03 - Académico` → `04 - Asistencia` → `05 - Calificaciones y condiciones` → `06 - Importación CSV` → `07 - Auditoría`.
4. `08 - Casos de error`: ejecutar al final; el caso 403 requiere `Login tutor (para 403)` y el 409 requiere Login admin previo y sus dos requests en orden.

También se puede usar el **Collection Runner** seleccionando la colección completa; los scripts setean los IDs generados en las variables correspondientes.

Para cambiar de rol, copiar `<rol>Username`/`<rol>Password` en `loginUsername`/`loginPassword` y ejecutar `Login` nuevamente. Los tokens por rol quedan en `<rol>AccessToken`/`<rol>RefreshToken`.

### Puntos de atención

- El script de pre-request genera una `Idempotency-Key` por request. Para repetir exactamente el mismo request, setear `reuseIdempotencyKey=true` y luego volver a `false`.
- Para importar CSV, setear `csvPath` con una ruta local o seleccionar el archivo en el Body. `importIdempotencyKey` está explícita; cambiarla para importar otro archivo.
- `tutorCodigo` apunta al código seed ya registrado. Para probar `POST /tutores/register`, setear `tutorCodigoRegistro` con un código pendiente.
- Los casos de error tienen `pm.test` con asserts de 401, 403, 409 y 422.
