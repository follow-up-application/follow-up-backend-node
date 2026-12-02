export const REPORT_TYPES = [
  'asistencia',
  'calificaciones',
  'condiciones',
  'inscripciones',
  'auditoria',
] as const;

export type ReportType = (typeof REPORT_TYPES)[number];

export const CERTIFICATE_TYPES = [
  'regularidad',
  'calificaciones',
  'asistencia',
  'inscripcion',
] as const;

export type CertificateType = (typeof CERTIFICATE_TYPES)[number];

export type DocumentFormat = 'pdf' | 'xlsx';

export interface ReportsDocument {
  id: string;
  estado?: string;
  progreso?: number;
  formato?: string;
  nombreArchivo?: string;
  checksum?: string;
  totalFilas?: number;
  url?: string;
  expiresAt?: string;
  [key: string]: unknown;
}

export interface DownloadedDocument {
  body: Buffer;
  contentType: string;
  contentDisposition: string | null;
}
