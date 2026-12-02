import { env } from '../../../config/env.js';
import { Argon2PasswordHasher } from '../../security/password-hasher.js';
import { pool } from '../client.js';

const INSTITUCION_ID = '11111111-1111-4111-8111-111111111111';
const CICLO_ID = '22222222-2222-4222-8222-222222222222';
const PERIODO_ID = '33333333-3333-4333-8333-333333333333';
const REGLA_ID = '88888888-8888-4888-8888-888888888888';
const TUTOR_ALUMNO_ID = '99999999-9999-4999-8999-999999999999';

const ADMIN_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
const PRECEPTOR_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2';
const DOCENTE_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3';
const ALUMNO_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4';
const TUTOR_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5';

const INSTANCIA_PARCIAL_ID = '44444444-4444-4444-8444-444444444441';
const INSTANCIA_TP_ID = '44444444-4444-4444-8444-444444444442';
const CLASE_1_ID = '55555555-5555-4555-8555-555555555551';
const CLASE_2_ID = '55555555-5555-4555-8555-555555555552';
const CLASE_3_ID = '55555555-5555-4555-8555-555555555553';
const ASISTENCIA_1_ID = '66666666-6666-4666-8666-666666666661';
const ASISTENCIA_2_ID = '66666666-6666-4666-8666-666666666662';
const ASISTENCIA_3_ID = '66666666-6666-4666-8666-666666666663';
const CALIFICACION_1_ID = '77777777-7777-4777-8777-777777777771';
const PRECEPTOR_CURSO_1_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1';
const PRECEPTOR_CURSO_2_ID = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';

const CURSO_1_ID = 1;
const CURSO_2_ID = 2;
const CURSO_3_ID = 3;
const CURSO_4_ID = 4;
const CURSO_5_ID = 5;
const MATERIA_MATEMATICA_ID = 1;
const MATERIA_LENGUA_ID = 2;
const MATERIA_HISTORIA_ID = 3;
const INSCRIPCION_MATEMATICA_ID = 1;
const INSCRIPCION_LENGUA_ID = 2;
const PERIODO_CIERRE_ID = 'cccccccc-cccc-4ccc-8ccc-cccccccccc00';

const ALUMNO_PREFIX = 'cccccccc-cccc-4ccc-8ccc';
const TUTOR_PREFIX = 'dddddddd-dddd-4ddd-8ddd';
const TUTOR_ALUMNO_PREFIX = '99999999-9999-4999-8999';
const CLASE_PREFIX = '55555555-5555-4555-8555';
const ASISTENCIA_PREFIX = '66666666-6666-4666-8666';
const CALIFICACION_PREFIX = '77777777-7777-4777-8777';
const INSTANCIA_PREFIX = '44444444-4444-4444-8444';

interface AlumnoExtra {
  firstName: string;
  lastName: string;
  dni: number;
  fechaNacimiento: string;
  cursoId: number;
  tutorFirstName: string;
  tutorLastName: string;
  tutorDni: number;
  tutorTelephone: string;
}

const ALUMNOS_EXTRA: AlumnoExtra[] = [
  { firstName: 'Bruno', lastName: 'Gomez', dni: 41000001, fechaNacimiento: '2010-05-14', cursoId: CURSO_1_ID, tutorFirstName: 'Monica', tutorLastName: 'Gomez', tutorDni: 31000001, tutorTelephone: '3415551001' },
  { firstName: 'Carla', lastName: 'Diaz', dni: 41000002, fechaNacimiento: '2010-07-02', cursoId: CURSO_1_ID, tutorFirstName: 'Raul', tutorLastName: 'Diaz', tutorDni: 31000002, tutorTelephone: '3415551002' },
  { firstName: 'Elena', lastName: 'Fernandez', dni: 41000003, fechaNacimiento: '2010-03-21', cursoId: CURSO_3_ID, tutorFirstName: 'Silvia', tutorLastName: 'Fernandez', tutorDni: 31000003, tutorTelephone: '3415551003' },
  { firstName: 'Facundo', lastName: 'Lopez', dni: 41000004, fechaNacimiento: '2010-09-18', cursoId: CURSO_3_ID, tutorFirstName: 'Pablo', tutorLastName: 'Lopez', tutorDni: 31000004, tutorTelephone: '3415551004' },
  { firstName: 'Gabriela', lastName: 'Martinez', dni: 41000005, fechaNacimiento: '2009-04-11', cursoId: CURSO_4_ID, tutorFirstName: 'Nora', tutorLastName: 'Martinez', tutorDni: 31000005, tutorTelephone: '3415551005' },
  { firstName: 'Hugo', lastName: 'Rodriguez', dni: 41000006, fechaNacimiento: '2009-08-27', cursoId: CURSO_4_ID, tutorFirstName: 'Oscar', tutorLastName: 'Rodriguez', tutorDni: 31000006, tutorTelephone: '3415551006' },
  { firstName: 'Ines', lastName: 'Sanchez', dni: 41000007, fechaNacimiento: '2009-02-09', cursoId: CURSO_2_ID, tutorFirstName: 'Marta', tutorLastName: 'Sanchez', tutorDni: 31000007, tutorTelephone: '3415551007' },
  { firstName: 'Joaquin', lastName: 'Romero', dni: 41000008, fechaNacimiento: '2009-11-30', cursoId: CURSO_2_ID, tutorFirstName: 'Daniel', tutorLastName: 'Romero', tutorDni: 31000008, tutorTelephone: '3415551008' },
  { firstName: 'Karina', lastName: 'Silva', dni: 41000009, fechaNacimiento: '2008-06-16', cursoId: CURSO_5_ID, tutorFirstName: 'Alicia', tutorLastName: 'Silva', tutorDni: 31000009, tutorTelephone: '3415551009' },
  { firstName: 'Lucas', lastName: 'Torres', dni: 41000010, fechaNacimiento: '2008-10-05', cursoId: CURSO_5_ID, tutorFirstName: 'Javier', tutorLastName: 'Torres', tutorDni: 31000010, tutorTelephone: '3415551010' },
];

const MATERIAS_EXTRA: Array<{ id: number; nombre: string; descripcion: string; cursoId: number }> = [
  { id: 4, nombre: 'Historia', descripcion: 'Historia de primer anio', cursoId: CURSO_1_ID },
  { id: 5, nombre: 'Matematica', descripcion: 'Matematica de primer anio', cursoId: CURSO_3_ID },
  { id: 6, nombre: 'Lengua', descripcion: 'Lengua y literatura de primer anio', cursoId: CURSO_3_ID },
  { id: 7, nombre: 'Historia', descripcion: 'Historia de primer anio', cursoId: CURSO_3_ID },
  { id: 8, nombre: 'Matematica', descripcion: 'Matematica de segundo anio', cursoId: CURSO_4_ID },
  { id: 9, nombre: 'Lengua', descripcion: 'Lengua y literatura de segundo anio', cursoId: CURSO_4_ID },
  { id: 10, nombre: 'Historia', descripcion: 'Historia de segundo anio', cursoId: CURSO_4_ID },
  { id: 11, nombre: 'Matematica', descripcion: 'Matematica de segundo anio', cursoId: CURSO_2_ID },
  { id: 12, nombre: 'Lengua', descripcion: 'Lengua y literatura de segundo anio', cursoId: CURSO_2_ID },
  { id: 13, nombre: 'Matematica', descripcion: 'Matematica de tercer anio', cursoId: CURSO_5_ID },
  { id: 14, nombre: 'Lengua', descripcion: 'Lengua y literatura de tercer anio', cursoId: CURSO_5_ID },
  { id: 15, nombre: 'Historia', descripcion: 'Historia de tercer anio', cursoId: CURSO_5_ID },
];

const MATERIAS_POR_CURSO: Record<number, number[]> = {
  [CURSO_1_ID]: [MATERIA_MATEMATICA_ID, MATERIA_LENGUA_ID, 4],
  [CURSO_2_ID]: [MATERIA_HISTORIA_ID, 11, 12],
  [CURSO_3_ID]: [5, 6, 7],
  [CURSO_4_ID]: [8, 9, 10],
  [CURSO_5_ID]: [13, 14, 15],
};

const CURSO_POR_MATERIA = new Map<number, number>([
  [MATERIA_MATEMATICA_ID, CURSO_1_ID],
  [MATERIA_LENGUA_ID, CURSO_1_ID],
  [MATERIA_HISTORIA_ID, CURSO_2_ID],
  [4, CURSO_1_ID],
  [5, CURSO_3_ID],
  [6, CURSO_3_ID],
  [7, CURSO_3_ID],
  [8, CURSO_4_ID],
  [9, CURSO_4_ID],
  [10, CURSO_4_ID],
  [11, CURSO_2_ID],
  [12, CURSO_2_ID],
  [13, CURSO_5_ID],
  [14, CURSO_5_ID],
  [15, CURSO_5_ID],
]);

const FECHAS_CLASES = ['2026-04-06', '2026-04-13', '2026-04-20', '2026-04-27', '2026-05-04', '2026-05-11'];
const ESTADOS_ASISTENCIA = ['presente', 'presente', 'ausente', 'justificada', 'tarde', 'presente'] as const;
const NOTAS_BASE = [8.5, 7, 6.5, 9, 5.5, 8, 7.5, 4.5, 9.5, 6, 8];

const ALUMNOS_SEED = [
  { id: ALUMNO_ID, cursoId: CURSO_1_ID },
  ...ALUMNOS_EXTRA.map((alumno, index) => ({
    id: seedUuid(ALUMNO_PREFIX, index + 1),
    cursoId: alumno.cursoId,
  })),
];

function seedUuid(prefix: string, index: number): string {
  return `${prefix}-${index.toString().padStart(12, '0')}`;
}

function instanciaId(materiaId: number, numero: number): string {
  if (materiaId === MATERIA_MATEMATICA_ID) {
    return numero === 1 ? INSTANCIA_PARCIAL_ID : INSTANCIA_TP_ID;
  }
  return seedUuid(INSTANCIA_PREFIX, 1000 + materiaId * 10 + numero);
}

async function seed(): Promise<void> {
  if (env().NODE_ENV === 'production') {
    throw new Error('Los seeds no se ejecutan en producción.');
  }

  const hasher = new Argon2PasswordHasher();
  const adminHash = await hasher.hash('Admin1234!');
  const preceptorHash = await hasher.hash('30111222');
  const docenteHash = await hasher.hash('30222333');
  const alumnoHash = await hasher.hash('40123456');
  const tutorHash = await hasher.hash('Tutor1234!');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(
      `INSERT INTO instituciones (id, nombre, cue, direccion, telefono, email)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [INSTITUCION_ID, 'Escuela Técnica N° 1', '123456789', 'Av. Siempre Viva 742', '3415550000', 'escuela@example.com'],
    );

    await client.query(
      `INSERT INTO ciclos_lectivos (id, institucion_id, anio, fecha_inicio, fecha_fin, estado)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [CICLO_ID, INSTITUCION_ID, 2026, '2026-03-01', '2026-12-15', 'activo'],
    );

    const users: Array<{
      id: string;
      firstName: string;
      lastName: string;
      dni: number;
      username: string;
      email: string | null;
      passwordHash: string;
      role: string;
      mustChangePassword: boolean;
    }> = [
      {
        id: ADMIN_ID,
        firstName: 'Administrador',
        lastName: 'Demo',
        dni: 30000001,
        username: 'admin',
        email: 'admin@example.com',
        passwordHash: adminHash,
        role: 'administrador',
        mustChangePassword: false,
      },
      {
        id: PRECEPTOR_ID,
        firstName: 'Paula',
        lastName: 'Preceptora',
        dni: 30111222,
        username: 'PRE-30111222-2026',
        email: 'preceptor@example.com',
        passwordHash: preceptorHash,
        role: 'preceptor',
        mustChangePassword: true,
      },
      {
        id: DOCENTE_ID,
        firstName: 'Diego',
        lastName: 'Docente',
        dni: 30222333,
        username: 'DOC-30222333-2024',
        email: 'docente@example.com',
        passwordHash: docenteHash,
        role: 'docente',
        mustChangePassword: true,
      },
      {
        id: ALUMNO_ID,
        firstName: 'Ana',
        lastName: 'Pérez',
        dni: 40123456,
        username: 'EST-40123456-2026',
        email: null,
        passwordHash: alumnoHash,
        role: 'alumno',
        mustChangePassword: true,
      },
      {
        id: TUTOR_ID,
        firstName: 'Laura',
        lastName: 'Pérez',
        dni: 30123456,
        username: 'laura@example.com',
        email: 'laura@example.com',
        passwordHash: tutorHash,
        role: 'tutor',
        mustChangePassword: false,
      },
    ];

    for (const user of users) {
      await client.query(
        `INSERT INTO users
           (id, first_name, last_name, dni, username, email, password_hash, role, must_change_password)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         ON CONFLICT (id) DO NOTHING`,
        [
          user.id,
          user.firstName,
          user.lastName,
          user.dni,
          user.username,
          user.email,
          user.passwordHash,
          user.role,
          user.mustChangePassword,
        ],
      );
    }

    await client.query(
      `INSERT INTO curso_division_turno (id, ciclo_lectivo_id, curso, division, turno, capacidad_maxima)
       VALUES ($1, $2, $3, $4, $5, $6), ($7, $2, $8, $9, $10, $6)
       ON CONFLICT (id) DO NOTHING`,
      [CURSO_1_ID, CICLO_ID, 1, 'A', 'Mañana', 30, CURSO_2_ID, 2, 'B', 'Tarde'],
    );

    await client.query(
      `INSERT INTO curso_division_turno (id, ciclo_lectivo_id, curso, division, turno, capacidad_maxima)
       VALUES ($1, $4, 1, 'B', 'Mañana', 30),
              ($2, $4, 2, 'A', 'Tarde', 30),
              ($3, $4, 3, 'A', 'Mañana', 30)
       ON CONFLICT (id) DO NOTHING`,
      [CURSO_3_ID, CURSO_4_ID, CURSO_5_ID, CICLO_ID],
    );

    await client.query(
      `INSERT INTO alumnos (id, fecha_nacimiento, curso_division_turno_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (id) DO NOTHING`,
      [ALUMNO_ID, '2010-03-12', CURSO_1_ID],
    );

    for (const [index, alumno] of ALUMNOS_EXTRA.entries()) {
      const alumnoId = seedUuid(ALUMNO_PREFIX, index + 1);
      const tutorId = seedUuid(TUTOR_PREFIX, index + 1);
      const tutorEmail = `tutor.${alumno.tutorDni}@example.com`;

      await client.query(
        `INSERT INTO users
           (id, first_name, last_name, dni, username, email, password_hash, role, must_change_password)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'alumno', true)
         ON CONFLICT (id) DO NOTHING`,
        [alumnoId, alumno.firstName, alumno.lastName, alumno.dni, `EST-${alumno.dni}-2026`, null, alumnoHash],
      );

      await client.query(
        `INSERT INTO users
           (id, first_name, last_name, dni, username, email, password_hash, role, must_change_password)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'tutor', false)
         ON CONFLICT (id) DO NOTHING`,
        [tutorId, alumno.tutorFirstName, alumno.tutorLastName, alumno.tutorDni, tutorEmail, tutorEmail, tutorHash],
      );

      await client.query(
        `INSERT INTO alumnos (id, fecha_nacimiento, curso_division_turno_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (id) DO NOTHING`,
        [alumnoId, alumno.fechaNacimiento, alumno.cursoId],
      );

      await client.query(
        `INSERT INTO tutores (id, telephone)
         VALUES ($1, $2)
         ON CONFLICT (id) DO NOTHING`,
        [tutorId, alumno.tutorTelephone],
      );

      await client.query(
        `INSERT INTO tutor_alumno
           (id, alumno_id, tutor_id, relationship, codigo_institucional, estado_registro, registered_at)
         VALUES ($1, $2, $3, 'madre', $4, 'registrado', now())
         ON CONFLICT (id) DO NOTHING`,
        [seedUuid(TUTOR_ALUMNO_PREFIX, 1000 + index), alumnoId, tutorId, `SEED-TUTOR-${String(index + 2).padStart(4, '0')}`],
      );
    }

    await client.query(
      `INSERT INTO docentes (id, telephone, fecha_ingreso, curso_division_turno_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING`,
      [DOCENTE_ID, '3415553333', '2024-03-01', CURSO_1_ID],
    );

    await client.query(
      `INSERT INTO tutores (id, telephone)
       VALUES ($1, $2)
       ON CONFLICT (id) DO NOTHING`,
      [TUTOR_ID, '3415551234'],
    );

    await client.query(
      `INSERT INTO preceptores (id, telephone, employee_code)
       VALUES ($1, $2, $3)
       ON CONFLICT (id) DO NOTHING`,
      [PRECEPTOR_ID, '3415552222', 'PRE-001'],
    );

    await client.query(
      `INSERT INTO tutor_alumno
         (id, alumno_id, tutor_id, relationship, codigo_institucional, estado_registro, registered_at)
       VALUES ($1, $2, $3, 'madre', 'SEED-TUTOR-0001', 'registrado', now())
       ON CONFLICT (id) DO NOTHING`,
      [TUTOR_ALUMNO_ID, ALUMNO_ID, TUTOR_ID],
    );

    await client.query(
      `INSERT INTO preceptor_curso (id, preceptor_id, curso_division_turno_id, activo)
       VALUES ($1, $2, $3, true), ($4, $2, $5, true)
       ON CONFLICT (id) DO NOTHING`,
      [PRECEPTOR_CURSO_1_ID, PRECEPTOR_ID, CURSO_1_ID, PRECEPTOR_CURSO_2_ID, CURSO_2_ID],
    );

    await client.query(
      `INSERT INTO materias (id, nombre, descripcion, curso_division_turno_id, docente_id)
       VALUES
         ($1, 'Matemática', 'Matemática de primer año', $4, $6),
         ($2, 'Lengua', 'Lengua y literatura de primer año', $4, $6),
         ($3, 'Historia', 'Historia de segundo año', $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [
        MATERIA_MATEMATICA_ID,
        MATERIA_LENGUA_ID,
        MATERIA_HISTORIA_ID,
        CURSO_1_ID,
        CURSO_2_ID,
        DOCENTE_ID,
      ],
    );

    await client.query(
      `INSERT INTO inscripciones (id, alumno_id, materia_id, fecha_inscripcion, estado)
       VALUES ($1, $2, $3, $4, 'aprobado'), ($5, $2, $6, $4, 'aprobado')
       ON CONFLICT (id) DO NOTHING`,
      [INSCRIPCION_MATEMATICA_ID, ALUMNO_ID, MATERIA_MATEMATICA_ID, '2026-03-05', INSCRIPCION_LENGUA_ID, MATERIA_LENGUA_ID],
    );

    await client.query(
      `INSERT INTO periodos (id, ciclo_lectivo_id, nombre, tipo, fecha_inicio, fecha_fin, estado)
       VALUES ($1, $2, $3, $4, $5, $6, 'abierto')
       ON CONFLICT (id) DO NOTHING`,
      [PERIODO_ID, CICLO_ID, 'Primer trimestre', 'trimestre', '2026-03-01', '2026-06-30'],
    );

    await client.query(
      `INSERT INTO reglas_condicion (id, periodo_id, materia_id, nombre, config, activa)
       VALUES ($1, $2, NULL, $3, $4::jsonb, true)
       ON CONFLICT (id) DO NOTHING`,
      [
        REGLA_ID,
        PERIODO_ID,
        'Regla por defecto',
        JSON.stringify({
          asistencia_minima_pct: 75,
          nota_minima_regular: 6,
          nota_minima_promocion: 7,
          condicion_sin_datos: 'libre',
        }),
      ],
    );

    await client.query(
      `INSERT INTO instancias_evaluacion
         (id, materia_id, periodo_id, nombre, tipo, peso, fecha, created_by)
       VALUES ($1, $3, $4, 'Parcial 1', 'parcial', 50.00, '2026-04-15', $5),
              ($2, $3, $4, 'TP 1', 'tp', 50.00, '2026-05-15', $5)
       ON CONFLICT (id) DO NOTHING`,
      [INSTANCIA_PARCIAL_ID, INSTANCIA_TP_ID, MATERIA_MATEMATICA_ID, PERIODO_ID, DOCENTE_ID],
    );

    await client.query(
      `INSERT INTO clases (id, materia_id, fecha, hora_inicio, hora_fin, tema, estado, created_by)
       VALUES
         ($1, $4, '2026-04-01', '08:00', '09:00', 'Números enteros', 'dictada', $5),
         ($2, $4, '2026-04-08', '08:00', '09:00', 'Fracciones', 'dictada', $5),
         ($3, $4, '2026-04-15', '08:00', '09:00', 'Repaso y parcial', 'dictada', $5)
       ON CONFLICT (id) DO NOTHING`,
      [CLASE_1_ID, CLASE_2_ID, CLASE_3_ID, MATERIA_MATEMATICA_ID, DOCENTE_ID],
    );

    await client.query(
      `INSERT INTO asistencias (id, clase_id, alumno_id, estado, registrada_por)
       VALUES ($1, $4, $7, 'presente', $8),
              ($2, $5, $7, 'ausente', $8),
              ($3, $6, $7, 'presente', $8)
       ON CONFLICT (id) DO NOTHING`,
      [
        ASISTENCIA_1_ID,
        ASISTENCIA_2_ID,
        ASISTENCIA_3_ID,
        CLASE_1_ID,
        CLASE_2_ID,
        CLASE_3_ID,
        ALUMNO_ID,
        DOCENTE_ID,
      ],
    );

    await client.query(
      `INSERT INTO calificaciones
         (id, instancia_id, alumno_id, valor, estado, created_by, updated_by)
       VALUES ($1, $2, $3, 8.50, 'activa', $4, $4)
       ON CONFLICT (id) DO NOTHING`,
      [CALIFICACION_1_ID, INSTANCIA_PARCIAL_ID, ALUMNO_ID, DOCENTE_ID],
    );

    for (const materia of MATERIAS_EXTRA) {
      await client.query(
        `INSERT INTO materias (id, nombre, descripcion, curso_division_turno_id, docente_id)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [materia.id, materia.nombre, materia.descripcion, materia.cursoId, DOCENTE_ID],
      );
    }

    await client.query(
      `INSERT INTO inscripciones (alumno_id, materia_id, fecha_inscripcion, estado)
       VALUES ($1, $2, $3, 'aprobado')
       ON CONFLICT DO NOTHING`,
      [ALUMNO_ID, 4, '2026-03-05'],
    );

    for (const [index, alumno] of ALUMNOS_EXTRA.entries()) {
      const alumnoId = seedUuid(ALUMNO_PREFIX, index + 1);
      for (const materiaId of MATERIAS_POR_CURSO[alumno.cursoId] ?? []) {
        await client.query(
          `INSERT INTO inscripciones (alumno_id, materia_id, fecha_inscripcion, estado)
           VALUES ($1, $2, $3, 'aprobado')
           ON CONFLICT DO NOTHING`,
          [alumnoId, materiaId, '2026-03-05'],
        );
      }
    }

    const instancias = [
      { numero: 1, nombre: 'Parcial 1', tipo: 'parcial', peso: 50, fecha: '2026-04-15' },
      { numero: 2, nombre: 'TP 1', tipo: 'tp', peso: 50, fecha: '2026-05-15' },
    ];

    for (const materiaId of CURSO_POR_MATERIA.keys()) {
      for (const instancia of instancias) {
        await client.query(
          `INSERT INTO instancias_evaluacion
             (id, materia_id, periodo_id, nombre, tipo, peso, fecha, created_by)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT DO NOTHING`,
          [
            instanciaId(materiaId, instancia.numero),
            materiaId,
            PERIODO_ID,
            instancia.nombre,
            instancia.tipo,
            instancia.peso,
            instancia.fecha,
            DOCENTE_ID,
          ],
        );
      }
    }

    const clases: Array<{ id: string; materiaId: number }> = [
      { id: CLASE_1_ID, materiaId: MATERIA_MATEMATICA_ID },
      { id: CLASE_2_ID, materiaId: MATERIA_MATEMATICA_ID },
      { id: CLASE_3_ID, materiaId: MATERIA_MATEMATICA_ID },
    ];

    for (const materiaId of CURSO_POR_MATERIA.keys()) {
      for (const [fechaIndex, fecha] of FECHAS_CLASES.entries()) {
        const claseId = seedUuid(CLASE_PREFIX, materiaId * 100 + fechaIndex + 1);
        clases.push({ id: claseId, materiaId });
        await client.query(
          `INSERT INTO clases (id, materia_id, fecha, hora_inicio, hora_fin, tema, estado, created_by)
           VALUES ($1, $2, $3, '09:00', '10:00', $4, 'dictada', $5)
           ON CONFLICT DO NOTHING`,
          [claseId, materiaId, fecha, `Clase ${fechaIndex + 1}`, DOCENTE_ID],
        );
      }
    }

    for (const [claseIndex, clase] of clases.entries()) {
      const cursoId = CURSO_POR_MATERIA.get(clase.materiaId);
      if (!cursoId) continue;
      const alumnos = ALUMNOS_SEED.filter((alumno) => alumno.cursoId === cursoId);
      for (const [alumnoIndex, alumno] of alumnos.entries()) {
        const estado = ESTADOS_ASISTENCIA[
          (claseIndex + alumnoIndex) % ESTADOS_ASISTENCIA.length
        ] as string;
        const justificacion = estado === 'justificada' ? 'Certificado medico presentado' : null;
        await client.query(
          `INSERT INTO asistencias
             (id, clase_id, alumno_id, estado, justificacion, registrada_por)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT DO NOTHING`,
          [
            seedUuid(ASISTENCIA_PREFIX, 10000 + claseIndex * 100 + alumnoIndex),
            clase.id,
            alumno.id,
            estado,
            justificacion,
            DOCENTE_ID,
          ],
        );
      }
    }

    for (const [alumnoIndex, alumno] of ALUMNOS_SEED.entries()) {
      for (const materiaId of MATERIAS_POR_CURSO[alumno.cursoId] ?? []) {
        for (const numero of [1, 2]) {
          const base = NOTAS_BASE[(alumnoIndex + materiaId) % NOTAS_BASE.length] as number;
          const valor = Math.min(10, Math.max(0, base + numero * 0.25));
          await client.query(
            `INSERT INTO calificaciones
               (id, instancia_id, alumno_id, valor, estado, created_by, updated_by)
             VALUES ($1, $2, $3, $4, 'activa', $5, $5)
             ON CONFLICT DO NOTHING`,
            [
              seedUuid(CALIFICACION_PREFIX, 10000 + alumnoIndex * 1000 + materiaId * 10 + numero),
              instanciaId(materiaId, numero),
              alumno.id,
              valor.toFixed(2),
              DOCENTE_ID,
            ],
          );
        }
      }
    }

    const totalCondiciones = ALUMNOS_SEED.reduce(
      (total, alumno) => total + (MATERIAS_POR_CURSO[alumno.cursoId]?.length ?? 0),
      0,
    );

    await client.query(
      `INSERT INTO periodo_cierres
         (id, periodo_id, ejecutado_por, ejecutado_en, total_alumnos, total_condiciones, resumen)
       VALUES ($1, $2, $3, '2026-07-01 12:00:00+00', $4, $5, $6::jsonb)
       ON CONFLICT (periodo_id) DO NOTHING`,
      [
        PERIODO_CIERRE_ID,
        PERIODO_ID,
        ADMIN_ID,
        ALUMNOS_SEED.length,
        totalCondiciones,
        JSON.stringify({ origen: 'seed' }),
      ],
    );

    const cierre = await client.query<{ id: string }>(
      `SELECT id FROM periodo_cierres WHERE periodo_id = $1`,
      [PERIODO_ID],
    );
    const cierreId = cierre.rows[0]?.id ?? PERIODO_CIERRE_ID;

    await client.query(
      `UPDATE periodos SET estado = 'cerrado' WHERE id = $1 AND estado <> 'cerrado'`,
      [PERIODO_ID],
    );

    for (const [alumnoIndex, alumno] of ALUMNOS_SEED.entries()) {
      for (const materiaId of MATERIAS_POR_CURSO[alumno.cursoId] ?? []) {
        const base = NOTAS_BASE[(alumnoIndex + materiaId) % NOTAS_BASE.length] as number;
        const promedio = Math.min(10, Math.max(0, base + 0.25));
        const porcentaje = 62 + ((alumnoIndex * 7 + materiaId * 11) % 36);
        const condicion =
          promedio >= 7 && porcentaje >= 75
            ? 'promocionado'
            : promedio >= 6 && porcentaje >= 75
              ? 'regular'
              : 'libre';
        await client.query(
          `INSERT INTO condiciones_alumno
             (periodo_id, alumno_id, materia_id, condicion, promedio, porcentaje_asistencia, detalle, calculada_en, cierre_id)
           VALUES ($1, $2, $3, $4, $5, $6, '{}'::jsonb, '2026-07-01 12:00:00+00', $7)
           ON CONFLICT DO NOTHING`,
          [
            PERIODO_ID,
            alumno.id,
            materiaId,
            condicion,
            promedio.toFixed(2),
            porcentaje.toFixed(2),
            cierreId,
          ],
        );
      }
    }

    const eventosAuditoria = [
      { entidad: 'users', entidadId: ALUMNO_ID, accion: 'crear', actorId: ADMIN_ID, actorRole: 'administrador', motivo: 'Alta de alumno seed', ocurridoEn: '2026-03-02 10:00:00+00' },
      { entidad: 'curso_division_turno', entidadId: String(CURSO_1_ID), accion: 'crear', actorId: ADMIN_ID, actorRole: 'administrador', motivo: 'Alta de curso seed', ocurridoEn: '2026-03-02 10:05:00+00' },
      { entidad: 'materias', entidadId: String(MATERIA_MATEMATICA_ID), accion: 'crear', actorId: ADMIN_ID, actorRole: 'administrador', motivo: 'Alta de materia seed', ocurridoEn: '2026-03-02 10:10:00+00' },
      { entidad: 'inscripciones', entidadId: String(INSCRIPCION_MATEMATICA_ID), accion: 'crear', actorId: ADMIN_ID, actorRole: 'administrador', motivo: 'Inscripcion seed', ocurridoEn: '2026-03-05 09:00:00+00' },
      { entidad: 'clases', entidadId: CLASE_1_ID, accion: 'crear', actorId: DOCENTE_ID, actorRole: 'docente', motivo: 'Clase seed', ocurridoEn: '2026-04-01 08:00:00+00' },
      { entidad: 'asistencias', entidadId: ASISTENCIA_1_ID, accion: 'registrar', actorId: DOCENTE_ID, actorRole: 'docente', motivo: 'Asistencia seed', ocurridoEn: '2026-04-01 09:00:00+00' },
      { entidad: 'calificaciones', entidadId: CALIFICACION_1_ID, accion: 'crear', actorId: DOCENTE_ID, actorRole: 'docente', motivo: 'Calificacion seed', ocurridoEn: '2026-04-15 11:00:00+00' },
      { entidad: 'periodos', entidadId: PERIODO_ID, accion: 'cerrar', actorId: ADMIN_ID, actorRole: 'administrador', motivo: 'Cierre de periodo seed', ocurridoEn: '2026-07-01 12:00:00+00' },
    ];

    for (const [index, evento] of eventosAuditoria.entries()) {
      await client.query(
        `INSERT INTO auditoria
           (entidad, entidad_id, accion, actor_id, actor_role, motivo, despues, request_id, ocurrido_en)
         SELECT $1, $2, $3, $4::uuid, $5, $6, '{}'::jsonb, $7::varchar(100), $8::timestamptz
          WHERE NOT EXISTS (SELECT 1 FROM auditoria WHERE request_id = $7::varchar(100))`,
        [
          evento.entidad,
          evento.entidadId,
          evento.accion,
          evento.actorId,
          evento.actorRole,
          evento.motivo,
          `seed-audit-${index + 1}`,
          evento.ocurridoEn,
        ],
      );
    }

    for (const table of ['curso_division_turno', 'materias', 'inscripciones']) {
      await client.query(
        `SELECT setval(pg_get_serial_sequence($1, 'id'), GREATEST((SELECT COALESCE(MAX(id), 0) FROM ${table}), 1))`,
        [table],
      );
    }

    await client.query('COMMIT');
    process.stdout.write(
      'Seed completado: institución, ciclo, cinco roles, cinco cursos, quince materias, once alumnos, clases, asistencias, notas, condiciones y auditoría.\n',
    );
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

seed()
  .then(() => pool.end())
  .catch((error: unknown) => {
    process.stderr.write(`Error al ejecutar el seed: ${error instanceof Error ? error.message : String(error)}\n`);
    void pool.end().finally(() => process.exit(1));
  });
