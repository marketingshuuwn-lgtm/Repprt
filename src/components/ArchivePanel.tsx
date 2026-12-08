import React, { useMemo, useState } from 'react';
import {
  X,
  Archive,
  Building2,
  Calendar,
  Trash2,
  Upload,
  ChevronDown,
  ChevronLeft,
  Search,
} from 'lucide-react';
import { ArchiveStore, ClientRecord, ArchivedReport } from '../types/archive';
import { ReportData, AspectRatio } from '../types/report';
import { formatArchiveDate } from '../utils/archiveStorage';

interface ArchivePanelProps {
  open: boolean;
  onClose: () => void;
  store: ArchiveStore;
  onLoadReport: (data: ReportData, aspectRatio: AspectRatio) => void;
  onDeleteReport: (clientId: string, reportId: string) => void;
  onDeleteClient: (clientId: string) => void;
}

export const ArchivePanel: React.FC<ArchivePanelProps> = ({
  open,
  onClose,
  store,
  onLoadReport,
  onDeleteReport,
  onDeleteClient,
}) => {
  const [search, setSearch] = useState('');
  const [expandedClientId, setExpandedClientId] = useState<string | null>(null);

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return store.clients;
    return store.clients.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.reports.some((r) => r.periodLabel.toLowerCase().includes(q))
    );
  }, [store.clients, search]);

  const totalReports = store.clients.reduce((sum, c) => sum + c.reports.length, 0);

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex justify-start">
      <div
        className="absolute inset-0 bg-[#202e28]/35 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <aside
        dir="rtl"
        className="relative z-10 flex h-full w-full max-w-[400px] flex-col border-l border-[#dfe5dc] bg-[#fafbf7] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[#dfe5dc] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#194c3c] text-[#d4ef9a]">
              <Archive className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-[14px] font-bold text-[#202e28]">سجل التقارير</h2>
              <p className="text-[11px] text-[#667068]">
                {store.clients.length} عميل • {totalReports} تقرير
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#dfe5dc] bg-white p-2 text-[#667068] transition hover:bg-[#eef2e9] hover:text-[#202e28]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-[#dfe5dc] px-4 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#667068]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="بحث باسم العميل أو الفترة..."
              className="w-full rounded-xl border border-[#dfe5dc] bg-white py-2 pr-9 pl-3 text-[12.5px] text-[#202e28] outline-none transition focus:border-[#194c3c] focus:ring-2 focus:ring-[#194c3c]/10"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {filteredClients.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef2e9] text-[#194c3c]">
                <Archive className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[13px] font-semibold text-[#202e28]">
                  {store.clients.length === 0 ? 'لا توجد تقارير مؤرشفة بعد' : 'لا نتائج للبحث'}
                </p>
                <p className="mt-1 text-[11.5px] text-[#667068]">
                  {store.clients.length === 0
                    ? 'اضغط «أرشفة التقرير» بعد تجهيز البطاقة لحفظها هنا'
                    : 'جرّب كلمة بحث أخرى'}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredClients.map((client) => (
                <ClientGroup
                  key={client.id}
                  client={client}
                  expanded={expandedClientId === client.id}
                  onToggle={() =>
                    setExpandedClientId((prev) => (prev === client.id ? null : client.id))
                  }
                  onLoad={(report) => {
                    onLoadReport(report.data, report.aspectRatio);
                    onClose();
                  }}
                  onDeleteReport={(reportId) => onDeleteReport(client.id, reportId)}
                  onDeleteClient={() => onDeleteClient(client.id)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#dfe5dc] px-4 py-3">
          <p className="text-center text-[10.5px] leading-relaxed text-[#667068]">
            البيانات محفوظة محليًا في متصفحك فقط. لا تُحذف سجل المتصفح إذا أردت الاحتفاظ بالأرشيف.
          </p>
        </div>
      </aside>
    </div>
  );
};

interface ClientGroupProps {
  client: ClientRecord;
  expanded: boolean;
  onToggle: () => void;
  onLoad: (report: ArchivedReport) => void;
  onDeleteReport: (reportId: string) => void;
  onDeleteClient: () => void;
}

function ClientGroup({
  client,
  expanded,
  onToggle,
  onLoad,
  onDeleteReport,
  onDeleteClient,
}: ClientGroupProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#dfe5dc] bg-white">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-3.5 py-3 text-right transition hover:bg-[#eef2e9]/60"
      >
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eef2e9] text-[#194c3c]">
          <Building2 className="h-4 w-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-[#202e28]">{client.name}</p>
          <p className="text-[11px] text-[#667068]">
            {client.reports.length} تقرير
          </p>
        </div>
        {expanded ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#667068]" />
        ) : (
          <ChevronLeft className="h-4 w-4 shrink-0 text-[#667068]" />
        )}
      </button>

      {expanded && (
        <div className="space-y-1.5 border-t border-[#dfe5dc] bg-[#fafbf7] px-2.5 py-2.5">
          {client.reports.map((report) => (
            <div
              key={report.id}
              className="flex items-center gap-2 rounded-xl border border-[#dfe5dc] bg-white px-2.5 py-2"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-medium text-[#202e28]">
                  {report.periodLabel || 'تقرير'}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-[#667068]">
                  <Calendar className="h-3 w-3" />
                  <span>{formatArchiveDate(report.createdAt)}</span>
                  <span className="text-[#dfe5dc]">|</span>
                  <span>{report.aspectRatio}</span>
                </div>
              </div>

              <button
                type="button"
                title="تحميل التقرير في المحرر"
                onClick={() => onLoad(report)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#194c3c] px-2.5 py-1.5 text-[11px] font-semibold text-[#fafbf7] transition hover:bg-[#143d30]"
              >
                <Upload className="h-3 w-3" />
                <span>تحميل</span>
              </button>

              <button
                type="button"
                title="حذف هذا التقرير"
                onClick={() => {
                  if (window.confirm('هل تريد حذف هذا التقرير من الأرشيف؟')) {
                    onDeleteReport(report.id);
                  }
                }}
                className="rounded-lg border border-[#dfe5dc] p-1.5 text-[#667068] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  `هل تريد حذف العميل «${client.name}» وجميع تقاريره (${client.reports.length})؟`
                )
              ) {
                onDeleteClient();
              }
            }}
            className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#dfe5dc] py-1.5 text-[11px] text-[#667068] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-3 w-3" />
            <span>حذف العميل بالكامل</span>
          </button>
        </div>
      )}
    </div>
  );
}
