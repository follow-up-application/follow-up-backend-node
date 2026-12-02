import type {
  CreateCertificateInput,
  CreateReportInput,
  ReportGateway,
} from '../../domain/reports/ports.js';
import type { DownloadedDocument, ReportsDocument } from '../../domain/reports/entities.js';
import {
  DomainError,
  NotFoundError,
  RateLimitedError,
  ServiceUnavailableError,
} from '../../domain/shared/errors.js';
import { logger } from '../logging/logger.js';

interface HttpReportGatewayConfig {
  baseUrl: string;
  serviceToken?: string;
  timeoutMs: number;
}

interface RequestOptions {
  method: 'GET' | 'POST';
  body?: unknown;
  idempotencyKey?: string;
  authenticated?: boolean;
}

interface UpstreamError {
  code: string;
  message: string;
  details?: unknown;
}

export class HttpReportGateway implements ReportGateway {
  constructor(private readonly config: HttpReportGatewayConfig) {}

  async createReport(input: CreateReportInput): Promise<ReportsDocument> {
    return this.json<ReportsDocument>(`/reportes/${input.tipo}`, {
      method: 'POST',
      idempotencyKey: input.idempotencyKey,
      body: {
        formato: input.formato,
        ...input.filtros,
        solicitadoPor: input.solicitadoPor,
        requestId: input.requestId,
      },
    });
  }

  async createCertificate(input: CreateCertificateInput): Promise<ReportsDocument> {
    return this.json<ReportsDocument>(`/certificados/${input.tipo}`, {
      method: 'POST',
      idempotencyKey: input.idempotencyKey,
      body: {
        formato: input.formato,
        ...input.filtros,
        solicitadoPor: input.solicitadoPor,
        requestId: input.requestId,
      },
    });
  }

  async catalog(): Promise<Record<string, unknown>> {
    return this.json<Record<string, unknown>>('/documentos/tipos', { method: 'GET' });
  }

  async getDocument(id: string): Promise<ReportsDocument> {
    return this.json<ReportsDocument>(`/documentos/${encodeURIComponent(id)}`, { method: 'GET' });
  }

  async downloadDocument(id: string): Promise<DownloadedDocument> {
    const response = await this.send(`/documentos/${encodeURIComponent(id)}/descargar`, {
      method: 'GET',
    });
    if (!response.ok) await this.throwUpstream(response);
    return {
      body: Buffer.from(await response.arrayBuffer()),
      contentType: response.headers.get('content-type') ?? 'application/octet-stream',
      contentDisposition: response.headers.get('content-disposition'),
    };
  }

  async cancelDocument(id: string, idempotencyKey: string): Promise<ReportsDocument> {
    return this.json<ReportsDocument>(`/documentos/${encodeURIComponent(id)}/cancelar`, {
      method: 'POST',
      idempotencyKey,
    });
  }

  async verifyCertificate(numero: string, hash: string): Promise<Record<string, unknown>> {
    const query = new URLSearchParams({ numero, hash }).toString();
    return this.json<Record<string, unknown>>(`/certificados/verificar?${query}`, {
      method: 'GET',
      authenticated: false,
    });
  }

  async annulCertificate(
    id: string,
    motivo: string,
    idempotencyKey: string,
  ): Promise<Record<string, unknown>> {
    return this.json<Record<string, unknown>>(`/certificados/${encodeURIComponent(id)}/anular`, {
      method: 'POST',
      idempotencyKey,
      body: { motivo },
    });
  }

  private async json<T>(path: string, options: RequestOptions): Promise<T> {
    const response = await this.send(path, options);
    if (!response.ok) await this.throwUpstream(response);
    return (await response.json()) as T;
  }

  private async send(path: string, options: RequestOptions): Promise<Response> {
    const authenticated = options.authenticated ?? true;
    const token = this.config.serviceToken;
    if (authenticated && !token) {
      throw new ServiceUnavailableError('La API de reportes no está configurada.');
    }

    const headers: Record<string, string> = { accept: 'application/json' };
    if (options.body !== undefined) headers['content-type'] = 'application/json';
    if (authenticated && token) headers['x-service-token'] = token;
    if (options.idempotencyKey) headers['idempotency-key'] = options.idempotencyKey;

    try {
      return await fetch(`${this.config.baseUrl.replace(/\/$/, '')}${path}`, {
        method: options.method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: AbortSignal.timeout(this.config.timeoutMs),
      });
    } catch (error) {
      logger.error({ err: error, path }, 'No se pudo contactar la API de reportes.');
      throw new ServiceUnavailableError('No se pudo contactar la API de reportes.');
    }
  }

  private async throwUpstream(response: Response): Promise<never> {
    const payload = await this.errorPayload(response);
    if (response.status === 401 || response.status === 403) {
      throw new ServiceUnavailableError('La API de reportes rechazó la autenticación interna.');
    }
    if (response.status === 404) throw new NotFoundError('Documento');
    if (response.status === 429) throw new RateLimitedError();
    if (response.status >= 500) throw new ServiceUnavailableError(payload.message);
    throw new DomainError(payload.code, response.status, payload.message, payload.details);
  }

  private async errorPayload(response: Response): Promise<UpstreamError> {
    const fallback = `La API de reportes respondió ${response.status}.`;
    try {
      const body = (await response.json()) as {
        error?: { code?: unknown; message?: unknown; details?: unknown };
        message?: unknown;
      };
      const error = body.error;
      return {
        code: typeof error?.code === 'string' ? error.code : 'REPORTS_API_ERROR',
        message:
          typeof error?.message === 'string'
            ? error.message
            : typeof body.message === 'string'
              ? body.message
              : fallback,
        details: error?.details,
      };
    } catch {
      return { code: 'REPORTS_API_ERROR', message: fallback };
    }
  }
}
