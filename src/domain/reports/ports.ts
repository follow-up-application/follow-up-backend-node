import type {
  CertificateType,
  DocumentFormat,
  DownloadedDocument,
  ReportType,
  ReportsDocument,
} from './entities.js';

export interface CreateReportInput {
  tipo: ReportType;
  formato: DocumentFormat;
  filtros: Record<string, unknown>;
  solicitadoPor: string;
  requestId: string;
  idempotencyKey: string;
}

export interface CreateCertificateInput {
  tipo: CertificateType;
  formato: 'pdf';
  filtros: Record<string, unknown>;
  solicitadoPor: string;
  requestId: string;
  idempotencyKey: string;
}

export interface ReportGateway {
  createReport(input: CreateReportInput): Promise<ReportsDocument>;
  createCertificate(input: CreateCertificateInput): Promise<ReportsDocument>;
  catalog(): Promise<Record<string, unknown>>;
  getDocument(id: string): Promise<ReportsDocument>;
  downloadDocument(id: string): Promise<DownloadedDocument>;
  cancelDocument(id: string, idempotencyKey: string): Promise<ReportsDocument>;
  verifyCertificate(numero: string, hash: string): Promise<Record<string, unknown>>;
  annulCertificate(
    id: string,
    motivo: string,
    idempotencyKey: string,
  ): Promise<Record<string, unknown>>;
}
