import {
  ARCHIVE_STORAGE_KEY,
  ArchiveStore,
  ArchivedReport,
  ClientRecord,
} from '../types/archive';
import { AspectRatio, ReportData } from '../types/report';

function createId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function emptyStore(): ArchiveStore {
  return { clients: [], version: 1 };
}

export function loadArchive(): ArchiveStore {
  try {
    const raw = localStorage.getItem(ARCHIVE_STORAGE_KEY);
    if (!raw) return emptyStore();
    const parsed = JSON.parse(raw) as ArchiveStore;
    if (!parsed || !Array.isArray(parsed.clients)) return emptyStore();
    return {
      version: 1,
      clients: parsed.clients.map((c) => ({
        id: c.id || createId(),
        name: String(c.name || 'عميل بدون اسم'),
        createdAt: c.createdAt || new Date().toISOString(),
        reports: Array.isArray(c.reports)
          ? c.reports.map((r) => ({
              id: r.id || createId(),
              createdAt: r.createdAt || new Date().toISOString(),
              periodLabel: r.periodLabel || '',
              data: r.data,
              aspectRatio: r.aspectRatio === '1:1' ? '1:1' : '3:4',
            }))
          : [],
      })),
    };
  } catch {
    return emptyStore();
  }
}

export function saveArchive(store: ArchiveStore): void {
  try {
    localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // storage full or blocked
  }
}

export function findClientByName(store: ArchiveStore, name: string): ClientRecord | undefined {
  const normalized = name.trim().toLowerCase();
  return store.clients.find((c) => c.name.trim().toLowerCase() === normalized);
}

export function archiveReport(
  store: ArchiveStore,
  clientName: string,
  data: ReportData,
  aspectRatio: AspectRatio
): { store: ArchiveStore; clientId: string; reportId: string } {
  const name = clientName.trim() || data.companyName.trim() || 'عميل بدون اسم';
  const periodLabel =
    data.currentPeriodLabel?.trim() ||
    `${data.dateFrom || ''} — ${data.dateTo || ''}`.trim() ||
    'تقرير';

  const report: ArchivedReport = {
    id: createId(),
    createdAt: new Date().toISOString(),
    periodLabel,
    data: structuredClone
      ? structuredClone(data)
      : JSON.parse(JSON.stringify(data)),
    aspectRatio,
  };

  const existing = findClientByName(store, name);
  let nextClients: ClientRecord[];
  let clientId: string;

  if (existing) {
    clientId = existing.id;
    nextClients = store.clients.map((c) =>
      c.id === existing.id
        ? { ...c, reports: [report, ...c.reports] }
        : c
    );
  } else {
    clientId = createId();
    const newClient: ClientRecord = {
      id: clientId,
      name,
      createdAt: new Date().toISOString(),
      reports: [report],
    };
    nextClients = [newClient, ...store.clients];
  }

  const nextStore: ArchiveStore = { version: 1, clients: nextClients };
  saveArchive(nextStore);
  return { store: nextStore, clientId, reportId: report.id };
}

export function deleteReport(
  store: ArchiveStore,
  clientId: string,
  reportId: string
): ArchiveStore {
  const nextClients = store.clients
    .map((c) => {
      if (c.id !== clientId) return c;
      return {
        ...c,
        reports: c.reports.filter((r) => r.id !== reportId),
      };
    })
    .filter((c) => c.reports.length > 0);

  const nextStore: ArchiveStore = { version: 1, clients: nextClients };
  saveArchive(nextStore);
  return nextStore;
}

export function deleteClient(store: ArchiveStore, clientId: string): ArchiveStore {
  const nextStore: ArchiveStore = {
    version: 1,
    clients: store.clients.filter((c) => c.id !== clientId),
  };
  saveArchive(nextStore);
  return nextStore;
}

export function formatArchiveDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}
