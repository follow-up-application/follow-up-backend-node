import type { AppContainer } from './container.js';
import { requireRole, type RequestContext } from './shared/context.js';
import type { CertificateType, DocumentFormat, ReportType } from '../domain/reports/entities.js';
import { ForbiddenError } from '../domain/shared/errors.js';
import type { Actor } from '../domain/shared/types.js';

const RESERVED_FIELDS = new Set(['formato', 'solicitadoPor', 'requestId']);

function filtersOf(body: Record<string, unknown>): Record<string, unknown> {
  const filters: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(body)) {
    if (!RESERVED_FIELDS.has(key)) filters[key] = value;
  }
  return filters;
}

function reportFormat(body: Record<string, unknown>): DocumentFormat {
  return body.formato === 'pdf' ? 'pdf' : 'xlsx';
}

export class ReportsService {
  constructor(private readonly c: AppContainer) {}

  async createReport(
    actor: Actor,
    tipo: ReportType,
    body: Record<string, unknown>,
    ctx: RequestContext,
    idempotencyKey: string,
  ) {
    requireRole(actor, 'administrador', 'preceptor', 'docente');
    return this.c.reports.createReport({
      tipo,
      formato: reportFormat(body),
      filtros: filtersOf(body),
      solicitadoPor: actor.id,
      requestId: ctx.requestId,
      idempotencyKey,
    });
  }

  async createCertificate(
    actor: Actor,
    tipo: CertificateType,
    body: Record<string, unknown>,
    ctx: RequestContext,
    idempotencyKey: string,
  ) {
    await this.assertCertificateAccess(actor, String(body.alumnoId ?? ''));
    return this.c.reports.createCertificate({
      tipo,
      formato: 'pdf',
      filtros: filtersOf(body),
      solicitadoPor: actor.id,
      requestId: ctx.requestId,
      idempotencyKey,
    });
  }

  async catalog() {
    return this.c.reports.catalog();
  }

  async getDocument(id: string) {
    return this.c.reports.getDocument(id);
  }

  async downloadDocument(id: string) {
    return this.c.reports.downloadDocument(id);
  }

  async cancelDocument(actor: Actor, id: string, idempotencyKey: string) {
    requireRole(actor, 'administrador', 'preceptor', 'docente');
    return this.c.reports.cancelDocument(id, idempotencyKey);
  }

  async verifyCertificate(numero: string, hash: string) {
    return this.c.reports.verifyCertificate(numero, hash);
  }

  async annulCertificate(actor: Actor, id: string, motivo: string, idempotencyKey: string) {
    requireRole(actor, 'administrador');
    return this.c.reports.annulCertificate(id, motivo, idempotencyKey);
  }

  private async assertCertificateAccess(actor: Actor, alumnoId: string): Promise<void> {
    if (actor.role === 'administrador' || actor.role === 'preceptor' || actor.role === 'docente') {
      return;
    }
    if (actor.role === 'alumno' && actor.id === alumnoId) return;
    if (actor.role === 'tutor') {
      const links = await this.c.tutorAlumno.findByTutor(actor.id, true);
      if (links.some((link) => link.alumnoId === alumnoId)) return;
    }
    throw new ForbiddenError('Solo puede solicitar certificados propios o de sus alumnos a cargo.');
  }
}
