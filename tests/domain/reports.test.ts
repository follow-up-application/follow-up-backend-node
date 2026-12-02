import { describe, expect, it, vi } from 'vitest';
import type { AppContainer } from '../../src/application/container.js';
import { ReportsService } from '../../src/application/reports-service.js';
import type { RequestContext } from '../../src/application/shared/context.js';
import type { ReportGateway } from '../../src/domain/reports/ports.js';
import { ForbiddenError } from '../../src/domain/shared/errors.js';
import type { Actor, UserId } from '../../src/domain/shared/types.js';

const ctx: RequestContext = {
  actor: {
    id: 'admin-1' as UserId,
    role: 'administrador',
    mustChangePassword: false,
    passwordChangeOnly: false,
  },
  requestId: 'req-1',
  ip: null,
  userAgent: null,
};

function actor(id: string, role: Actor['role']): Actor {
  return { id: id as UserId, role, mustChangePassword: false, passwordChangeOnly: false };
}

function buildService(tutorLinks: Array<{ alumnoId: string }> = []) {
  const gateway = {
    createReport: vi.fn().mockResolvedValue({ id: 'job-1', estado: 'pendiente' }),
    createCertificate: vi.fn().mockResolvedValue({ id: 'cert-1', estado: 'pendiente' }),
    catalog: vi.fn(),
    getDocument: vi.fn(),
    downloadDocument: vi.fn(),
    cancelDocument: vi.fn(),
    verifyCertificate: vi.fn(),
    annulCertificate: vi.fn(),
  } as unknown as ReportGateway;
  const findByTutor = vi.fn().mockResolvedValue(tutorLinks);
  const service = new ReportsService({
    reports: gateway,
    tutorAlumno: { findByTutor },
  } as unknown as AppContainer);
  return { service, gateway, findByTutor };
}

describe('ReportsService', () => {
  it('crea reportes solo para staff y reemplaza la trazabilidad del cliente', async () => {
    const { service, gateway } = buildService();
    await service.createReport(
      actor('admin-1', 'administrador'),
      'asistencia',
      {
        formato: 'pdf',
        cicloLectivoId: '22222222-2222-4222-8222-222222222222',
        desde: '2026-03-01',
        hasta: '2026-06-30',
        solicitadoPor: 'otro-usuario',
        requestId: 'otro-request',
      },
      ctx,
      'idem-1',
    );

    expect(gateway.createReport).toHaveBeenCalledWith({
      tipo: 'asistencia',
      formato: 'pdf',
      filtros: {
        cicloLectivoId: '22222222-2222-4222-8222-222222222222',
        desde: '2026-03-01',
        hasta: '2026-06-30',
      },
      solicitadoPor: 'admin-1',
      requestId: 'req-1',
      idempotencyKey: 'idem-1',
    });
  });

  it('rechaza reportes para roles no staff', async () => {
    const { service } = buildService();
    await expect(
      service.createReport(
        actor('alumno-1', 'alumno'),
        'asistencia',
        { formato: 'pdf' },
        ctx,
        'idem-1',
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('permite certificados propios al alumno y siempre en PDF', async () => {
    const { service, gateway } = buildService();
    await service.createCertificate(
      actor('alumno-1', 'alumno'),
      'regularidad',
      {
        formato: 'pdf',
        alumnoId: 'alumno-1',
        cicloLectivoId: '22222222-2222-4222-8222-222222222222',
      },
      ctx,
      'idem-2',
    );

    expect(gateway.createCertificate).toHaveBeenCalledWith({
      tipo: 'regularidad',
      formato: 'pdf',
      filtros: {
        alumnoId: 'alumno-1',
        cicloLectivoId: '22222222-2222-4222-8222-222222222222',
      },
      solicitadoPor: 'alumno-1',
      requestId: 'req-1',
      idempotencyKey: 'idem-2',
    });
  });

  it('solo deja al tutor pedir certificados de sus alumnos vinculados', async () => {
    const tutor = actor('tutor-1', 'tutor');
    const allowed = buildService([{ alumnoId: 'alumno-1' }]);
    await allowed.service.createCertificate(
      tutor,
      'asistencia',
      {
        formato: 'pdf',
        alumnoId: 'alumno-1',
        cicloLectivoId: '22222222-2222-4222-8222-222222222222',
        desde: '2026-03-01',
        hasta: '2026-06-30',
      },
      { ...ctx, actor: tutor },
      'idem-3',
    );
    expect(allowed.findByTutor).toHaveBeenCalledWith('tutor-1', true);

    const denied = buildService([{ alumnoId: 'alumno-2' }]);
    await expect(
      denied.service.createCertificate(
        tutor,
        'asistencia',
        {
          formato: 'pdf',
          alumnoId: 'alumno-1',
          cicloLectivoId: '22222222-2222-4222-8222-222222222222',
          desde: '2026-03-01',
          hasta: '2026-06-30',
        },
        { ...ctx, actor: tutor },
        'idem-4',
      ),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });

  it('reserva la anulación de certificados al administrador', async () => {
    const { service } = buildService();
    await expect(
      service.annulCertificate(actor('preceptor-1', 'preceptor'), 'cert-1', 'error', 'idem-5'),
    ).rejects.toBeInstanceOf(ForbiddenError);
  });
});
