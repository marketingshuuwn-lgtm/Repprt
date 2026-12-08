import { useEffect, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  Download,
  Printer,
  Code2,
  RectangleVertical,
  Square,
  PanelRightClose,
  PanelRightOpen,
  Check,
  Maximize2,
  Minimize2,
  Archive,
  History,
  X,
  Building2,
  Plus,
} from 'lucide-react';
import { AspectRatio, DEFAULT_NOVEMBER_REPORT, ReportData } from './types/report';
import { ReportCard } from './components/ReportCard';
import { EditorPanel } from './components/EditorPanel';
import { NaqrahLogo } from './components/NaqrahLogo';
import { ArchivePanel } from './components/ArchivePanel';
import { generateStandaloneHtml } from './utils/exportHtml';
import {
  ArchiveStore,
  loadArchive,
  archiveReport,
  deleteReport,
  deleteClient,
} from './utils/archiveStorage';

export function App() {
  const [data, setData] = useState<ReportData>(() => ({
    ...DEFAULT_NOVEMBER_REPORT,
    current: { ...DEFAULT_NOVEMBER_REPORT.current },
    baseline: { ...DEFAULT_NOVEMBER_REPORT.baseline },
    campaign: { ...DEFAULT_NOVEMBER_REPORT.campaign },
  }));
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('3:4');
  const [showEditor, setShowEditor] = useState<boolean>(true);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [isExportingPng, setIsExportingPng] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(1);

  const [archiveStore, setArchiveStore] = useState<ArchiveStore>(() => loadArchive());
  const [showArchivePanel, setShowArchivePanel] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [archiveClientName, setArchiveClientName] = useState('');

  const cardRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const cardWidth = aspectRatio === '1:1' ? 680 : 600;
  const cardHeight =
    aspectRatio === '1:1'
      ? data.campaign?.enabled
        ? 800
        : 680
      : data.campaign?.enabled
        ? 920
        : 800;

  useEffect(() => {
    const updateScale = () => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      const availW = Math.max(280, rect.width - 48);
      const availH = Math.max(280, rect.height - 48);
      const nextScale = Math.min(1, availW / cardWidth, availH / cardHeight);
      setScale(Math.max(0.42, nextScale));
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    if (stageRef.current) observer.observe(stageRef.current);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [cardWidth, cardHeight, showEditor, focusMode]);

  const showToastMessage = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleExportPng = async () => {
    if (!cardRef.current || isExportingPng) return;
    setIsExportingPng(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        width: cardWidth,
        height: cardHeight,
        style: { transform: 'none', margin: '0' },
      });
      const link = document.createElement('a');
      const safeName =
        (data.companyName || 'report').replace(/[^\u0600-\u06FFa-zA-Z0-9-_ ]/g, '').trim() || 'report';
      link.download = `تقرير-${safeName}-${aspectRatio.replace(':', 'x')}.png`;
      link.href = dataUrl;
      link.click();
      showToastMessage('تم تحميل صورة البطاقة بجودة عالية (PNG)');
    } catch {
      showToastMessage('تعذر تصدير الصورة — يمكنك استخدام الطباعة أو لقطة الشاشة');
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleDownloadHtml = () => {
    const html = generateStandaloneHtml(data, aspectRatio);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName =
      (data.companyName || 'report').replace(/[^\u0600-\u06FFa-zA-Z0-9-_ ]/g, '').trim() || 'report';
    link.download = `قالب-تقرير-${safeName}-${aspectRatio.replace(':', 'x')}.html`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    showToastMessage('تم تحميل ملف HTML جاهز للطباعة والتعديل');
  };

  const handlePrint = () => {
    window.print();
  };

  const openArchiveModal = () => {
    setArchiveClientName(data.companyName?.trim() || '');
    setShowArchiveModal(true);
  };

  const handleConfirmArchive = () => {
    const name = archiveClientName.trim() || data.companyName.trim() || 'عميل بدون اسم';
    const result = archiveReport(archiveStore, name, data, aspectRatio);
    setArchiveStore(result.store);
    setShowArchiveModal(false);
    showToastMessage(`تم أرشفة التقرير تحت «${name}»`);
  };

  const handleLoadFromArchive = (loaded: ReportData, ratio: AspectRatio) => {
    setData({
      ...loaded,
      current: { ...loaded.current },
      baseline: { ...loaded.baseline },
      campaign: loaded.campaign
        ? { ...loaded.campaign }
        : { ...DEFAULT_NOVEMBER_REPORT.campaign },
    });
    setAspectRatio(ratio);
    showToastMessage('تم تحميل التقرير من الأرشيف');
  };

  const handleDeleteReport = (clientId: string, reportId: string) => {
    setArchiveStore((prev) => deleteReport(prev, clientId, reportId));
    showToastMessage('تم حذف التقرير من الأرشيف');
  };

  const handleDeleteClient = (clientId: string) => {
    setArchiveStore((prev) => deleteClient(prev, clientId));
    showToastMessage('تم حذف العميل من الأرشيف');
  };

  const existingClientNames = archiveStore.clients.map((c) => c.name);

  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-[#eef2e9] text-[#202e28]">
      {!focusMode && (
        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#dfe5dc] bg-[#fafbf7]/95 px-4 py-2.5 backdrop-blur-md lg:px-6">
          <div className="flex items-center gap-2.5">
            <NaqrahLogo size={32} />
            <div className="leading-tight">
              <h1 className="text-[13.5px] font-bold text-[#202e28]">بطاقة تقرير الملف التجاري</h1>
              <p className="text-[11px] text-[#667068]">قالب متغير المعطيات • وكالة نقرة</p>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-[#dfe5dc] bg-[#eef2e9] p-1">
            <button
              type="button"
              onClick={() => setAspectRatio('3:4')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition ${
                aspectRatio === '3:4'
                  ? 'bg-[#194c3c] text-[#fafbf7] shadow-xs'
                  : 'text-[#667068] hover:text-[#202e28]'
              }`}
            >
              <RectangleVertical className="h-3.5 w-3.5" />
              <span>مقاس 3:4</span>
            </button>
            <button
              type="button"
              onClick={() => setAspectRatio('1:1')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition ${
                aspectRatio === '1:1'
                  ? 'bg-[#194c3c] text-[#fafbf7] shadow-xs'
                  : 'text-[#667068] hover:text-[#202e28]'
              }`}
            >
              <Square className="h-3.5 w-3.5" />
              <span>مقاس 1:1</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEditor((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe5dc] bg-white px-3 py-1.5 text-[12px] font-medium text-[#202e28] transition hover:bg-[#eef2e9]"
            >
              {showEditor ? (
                <>
                  <PanelRightClose className="h-3.5 w-3.5 text-[#194c3c]" />
                  <span className="hidden sm:inline">إخفاء المعطيات</span>
                </>
              ) : (
                <>
                  <PanelRightOpen className="h-3.5 w-3.5 text-[#194c3c]" />
                  <span className="hidden sm:inline">تعديل المعطيات</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setFocusMode(true)}
              title="عرض نظيف لالتقاط لقطة شاشة"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe5dc] bg-white px-3 py-1.5 text-[12px] font-medium text-[#202e28] transition hover:bg-[#eef2e9]"
            >
              <Maximize2 className="h-3.5 w-3.5 text-[#194c3c]" />
              <span className="hidden md:inline">وضع الالتقاط</span>
            </button>

            <button
              type="button"
              onClick={() => setShowArchivePanel(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe5dc] bg-white px-3 py-1.5 text-[12px] font-medium text-[#202e28] transition hover:border-[#194c3c]/30 hover:bg-[#eef2e9]"
            >
              <History className="h-3.5 w-3.5 text-[#194c3c]" />
              <span className="hidden sm:inline">سجل التقارير</span>
              {archiveStore.clients.length > 0 && (
                <span className="mr-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#194c3c] px-1 text-[10px] font-bold text-[#fafbf7]">
                  {archiveStore.clients.reduce((s, c) => s + c.reports.length, 0)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={openArchiveModal}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#194c3c]/30 bg-[#eef2e9] px-3 py-1.5 text-[12px] font-semibold text-[#194c3c] transition hover:bg-[#dfe5dc]"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>أرشفة التقرير</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe5dc] bg-white px-3 py-1.5 text-[12px] font-medium text-[#202e28] transition hover:border-[#194c3c]/30 hover:bg-[#eef2e9]"
            >
              <Code2 className="h-3.5 w-3.5 text-[#194c3c]" />
              <span>ملف HTML</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe5dc] bg-white px-3 py-1.5 text-[12px] font-medium text-[#202e28] transition hover:bg-[#eef2e9]"
            >
              <Printer className="h-3.5 w-3.5 text-[#194c3c]" />
              <span>طباعة</span>
            </button>

            <button
              type="button"
              onClick={handleExportPng}
              disabled={isExportingPng}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#194c3c] px-3.5 py-1.5 text-[12px] font-semibold text-[#fafbf7] shadow-xs transition hover:bg-[#143d30] disabled:opacity-60"
            >
              <Download className="h-3.5 w-3.5 text-[#d4ef9a]" />
              <span>{isExportingPng ? 'جاري الحفظ...' : 'تحميل PNG'}</span>
            </button>
          </div>
        </header>
      )}

      <div className="flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {!focusMode && showEditor && (
          <div className="no-print w-full shrink-0 lg:h-[calc(100vh-57px)] lg:w-[360px] xl:w-[385px]">
            <EditorPanel data={data} onChange={setData} />
          </div>
        )}

        <main
          ref={stageRef}
          className={`print-stage studio-grid relative flex flex-1 flex-col items-center justify-center overflow-auto p-6 ${
            focusMode ? 'min-h-screen bg-[#fafbf7]' : 'min-h-[620px] lg:h-[calc(100vh-57px)]'
          }`}
        >
          {focusMode && (
            <div className="no-print fixed top-4 left-4 z-40 flex items-center gap-2 rounded-2xl border border-[#dfe5dc] bg-[#fafbf7]/95 p-1.5 shadow-lg backdrop-blur-md">
              <button
                type="button"
                onClick={() => setAspectRatio(aspectRatio === '3:4' ? '1:1' : '3:4')}
                className="rounded-xl px-2.5 py-1.5 text-[11.5px] font-semibold text-[#194c3c] hover:bg-[#eef2e9]"
              >
                تبديل إلى {aspectRatio === '3:4' ? '1:1' : '3:4'}
              </button>
              <button
                type="button"
                onClick={handleExportPng}
                className="inline-flex items-center gap-1 rounded-xl bg-[#194c3c] px-3 py-1.5 text-[11.5px] font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5 text-[#d4ef9a]" />
                <span>PNG</span>
              </button>
              <button
                type="button"
                onClick={() => setFocusMode(false)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#dfe5dc] bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-[#202e28] hover:bg-[#eef2e9]"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                <span>رجوع</span>
              </button>
            </div>
          )}

          <div
            className="flex items-center justify-center transition-all duration-200"
            style={{
              width: `${Math.round(cardWidth * scale)}px`,
              height: `${Math.round(cardHeight * scale)}px`,
            }}
          >
            <div
              style={{
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'center center',
              }}
            >
              <ReportCard data={data} aspectRatio={aspectRatio} cardRef={cardRef} />
            </div>
          </div>

          {!focusMode && (
            <div className="no-print mt-3 flex items-center gap-2 rounded-full border border-[#dfe5dc] bg-[#fafbf7]/90 px-3 py-1 text-[11px] text-[#667068] tabular-nums">
              <span>المقاس الحالي:</span>
              <strong className="text-[#194c3c]">{aspectRatio}</strong>
              <span className="text-[#dfe5dc]">|</span>
              <span>
                {cardWidth} × {cardHeight} px
              </span>
            </div>
          )}
        </main>
      </div>

      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-[#194c3c] px-4 py-2.5 text-[12.5px] font-medium text-[#fafbf7] shadow-xl">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4ef9a] text-[#202e28]">
            <Check className="h-3.5 w-3.5" />
          </span>
          <span>{toast}</span>
        </div>
      )}

      {showArchiveModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#202e28]/40 backdrop-blur-[2px]" onClick={() => setShowArchiveModal(false)} />
          <div dir="rtl" className="relative z-10 w-full max-w-[400px] rounded-2xl border border-[#dfe5dc] bg-[#fafbf7] p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#194c3c] text-[#d4ef9a]">
                  <Archive className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-[#202e28]">أرشفة التقرير</h3>
                  <p className="text-[11px] text-[#667068]">احفظ التقرير تحت سجل العميل</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                className="rounded-xl border border-[#dfe5dc] bg-white p-1.5 text-[#667068] hover:bg-[#eef2e9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-[11.5px] font-medium text-[#667068]">اسم العميل</label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667068]" />
                  <input
                    type="text"
                    value={archiveClientName}
                    onChange={(e) => setArchiveClientName(e.target.value)}
                    placeholder="مثال: مطعم أفق"
                    autoFocus
                    className="w-full rounded-xl border border-[#dfe5dc] bg-white py-2.5 pr-10 pl-3 text-[13px] font-medium text-[#202e28] outline-none transition focus:border-[#194c3c] focus:ring-2 focus:ring-[#194c3c]/10"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleConfirmArchive();
                    }}
                  />
                </div>
              </div>

              {existingClientNames.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-medium text-[#667068]">أو اختر من العملاء الموجودين:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {existingClientNames.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setArchiveClientName(name)}
                        className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition ${
                          archiveClientName.trim() === name
                            ? 'border-[#194c3c] bg-[#194c3c] text-white'
                            : 'border-[#dfe5dc] bg-white text-[#202e28] hover:border-[#194c3c]/40 hover:bg-[#eef2e9]'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#dfe5dc] bg-[#eef2e9] px-3 py-2.5 text-[11.5px] text-[#667068]">
                <span className="font-medium text-[#202e28]">الفترة:</span>{' '}
                {data.currentPeriodLabel || `${data.dateFrom} — ${data.dateTo}`}
                <span className="mx-1.5 text-[#dfe5dc]">|</span>
                <span className="font-medium text-[#202e28]">المقاس:</span> {aspectRatio}
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                className="flex-1 rounded-xl border border-[#dfe5dc] bg-white py-2.5 text-[12.5px] font-medium text-[#202e28] transition hover:bg-[#eef2e9]"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmArchive}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#194c3c] py-2.5 text-[12.5px] font-semibold text-[#fafbf7] transition hover:bg-[#143d30]"
              >
                <Plus className="h-4 w-4" />
                <span>حفظ في الأرشيف</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ArchivePanel
        open={showArchivePanel}
        onClose={() => setShowArchivePanel(false)}
        store={archiveStore}
        onLoadReport={handleLoadFromArchive}
        onDeleteReport={handleDeleteReport}
        onDeleteClient={handleDeleteClient}
      />
    </div>
  );
}

export default App;
