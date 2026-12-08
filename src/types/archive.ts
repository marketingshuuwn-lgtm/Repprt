import { AspectRatio, ReportData } from './report';

export interface ArchivedReport {
  id: string;
  createdAt: string; // ISO
  periodLabel: string;
  data: ReportData;
  aspectRatio: AspectRatio;
}

export interface ClientRecord {
  id: string;
  name: string;
  createdAt: string;
  reports: ArchivedReport[];
}

export interface ArchiveStore {
  clients: ClientRecord[];
  version: 1;
}

export const ARCHIVE_STORAGE_KEY = 'naqrah-report-archive-v1';
