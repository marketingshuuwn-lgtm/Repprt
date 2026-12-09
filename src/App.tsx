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
  Layers,
} from 'lucide-react';
import { AspectRatio, DEFAULT_NOVEMBER_REPORT, ReportData } from './types/report';
import { ReportCard } from './components/ReportCard';
import { ReportCardBack } from './components/ReportCardBack';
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
    showKpiCosts: DEFAULT_NOVEMBER_REPORT.showKpiCosts,
    showKpiChannelShare: DEFAULT_NOVEMBER_REPORT.showKpiChannelShare,
    showKpiInsight: DEFAULT_NOVEMBER_REPORT.showKpiInsight,
    kpiInsightText: DEFAULT_NOVEMBER_REPORT.kpiInsightText,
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
  const [cardFace, setCardFace] = useState<'front' | 'back'>('front');
  const [showExportModal, setShowExportModal] = useState(false);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const cardWidth = aspectRatio === '1:1' ? 680 : 600;
  const hasCampaign = Boolean(data.campaign?.enabled);
  const cardHeight = (() => {
    if (cardFace === 'back') {
      if (aspectRatio === '1:1') return hasCampaign && data.showKpiCosts ? 760 : 680;
      return hasCampaign && data.showKpiCosts ? 880 : 800;
    }
    if (aspectRatio === '1:1') return hasCampaign ? 800 : 680;
    return hasCampaign ? 920 : 800;
  })();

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

  const exportOneFace = async (
    el: HTMLDivElement | null,
    face: 'front' | 'back',
    width: number,
    height: number
  ) => {
    if (!el) throw new Error('no element');
    const dataUrl = await toPng(el, {
      cacheBust: true,
      pixelRatio: 2.5,
      width,
      height,
      style: { transform: 'none', margin: '0' },
    });
    const link = document.createElement('a');
    const safeName =
      (data.companyName || 'report').replace(/[^\u0600-\u06FFa-zA-Z0-9-_ ]/g, '').trim() || 'report';
    const faceLabel = face === 'front' ? 'تقرير' : 'مؤشرات';
    link.download = `${faceLabel}-${safeName}-${aspectRatio.replace(':', 'x')}.png`;
    link.href = dataUrl;
    link.click();
  };

  const getFaceHeight = (face: 'front' | 'back') => {
    if (face === 'back') {
      if (aspectRatio === '1:1') return hasCampaign && data.showKpiCosts ? 760 : 680;
      return hasCampaign && data.showKpiCosts ? 880 : 800;
    }
    if (aspectRatio === '1:1') return hasCampaign ? 800 : 680;
    return hasCampaign ? 920 : 800;
  };

  const handleExportPng = async (mode: 'front' | 'back' | 'both' = 'front') => {
    if (isExportingPng) return;
    setIsExportingPng(true);
    setShowExportModal(false);
    const previousFace = cardFace;
    try {
      const waitFace = async (face: 'front' | 'back') => {
        setCardFace(face);
        await new Promise((r) => setTimeout(r, 150));
      };

      if (mode === 'front' || mode === 'both') {
        await waitFace('front');
        await exportOneFace(cardRef.current, 'front', cardWidth, getFaceHeight('front'));
      }
      if (mode === 'back' || mode === 'both') {
        await waitFace('back');
        await exportOneFace(cardRef.current, 'back', cardWidth, getFaceHeight('back'));
      }

      if (mode === 'both') showToastMessage('تم تحميل الوجهين (تقرير + مؤشرات)');
      else if (mode === 'front') showToastMessage('تم تحميل وجه التقرير (PNG)');
      else showToastMessage('تم تحميل وجه المؤشرات (PNG)');
    } catch {
      showToastMessage('تعذر تصدير الصورة — يمكنك استخدام الطباعة أو لقطة الشاشة');
    } finally {
      setCardFace(previousFace);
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

  const handlePrint = () => window.print();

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
      showKpiCosts: loaded.showKpiCosts ?? true,
      showKpiChannelShare: loaded.showKpiChannelShare ?? true,
      showKpiInsight: loaded.showKpiInsight ?? true,
      kpiInsightText: loaded.kpiInsightText ?? '',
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

            <div className="flex items-center gap-1 rounded-xl border border-[#dfe5dc] bg-white p-1">
              <button
                type="button"
                onClick={() => setCardFace('front')}
                className={`rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
                  cardFace === 'front'
                    ? 'bg-[#194c3c] text-[#fafbf7]'
                    : 'text-[#667068] hover:text-[#202e28]'
                }`}
              >
                التقرير
              </button>
              <button
                type="button"
                onClick={() => setCardFace('back')}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
                  cardFace === 'back'
                    ? 'bg-[#194c3c] text-[#fafbf7]'
                    : 'text-[#667068] hover:text-[#202e28]'
                }`}
              >
                <Layers className="h-3 w-3" />
                <span>المؤشرات</span>
              </button>
            </div>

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
              onClick={() => setShowExportModal(true)}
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
                onClick={() => handleExportPng(cardFace)}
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
              {cardFace === 'front' ? (
                <ReportCard data={data} aspectRatio={aspectRatio} cardRef={cardRef} />
              ) : (
                <ReportCardBack data={data} aspectRatio={aspectRatio} cardRef={cardRef} />
              )}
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
              <span className="text-[#dfe5dc]">|</span>
              <span>{cardFace === 'front' ? 'وجه التقرير' : 'وجه المؤشرات'}</span>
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
                  <p className="text-[11px] text-[#667068]">يحفظ بيانات الوجهين معًا تحت سجل العميل</p>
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

      {showExportModal && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-[#202e28]/40 backdrop-blur-[2px]"
            onClick={() => setShowExportModal(false)}
          />
          <div
            dir="rtl"
            className="relative z-10 w-full max-w-[380px] rounded-2xl border border-[#dfe5dc] bg-[#fafbf7] p-5 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-[14px] font-bold text-[#202e28]">تحميل PNG</h3>
                <p className="text-[11px] text-[#667068]">اختر الوجه أو الوجهين معًا</p>
              </div>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="rounded-xl border border-[#dfe5dc] bg-white p-1.5 text-[#667068] hover:bg-[#eef2e9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleExportPng('front')}
                className="flex w-full items-center justify-between rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-[13px] font-semibold text-[#202e28] transition hover:border-[#194c3c]/40 hover:bg-[#eef2e9]"
              >
                <span>وجه التقرير فقط</span>
                <Download className="h-4 w-4 text-[#194c3c]" />
              </button>
              <button
                type="button"
                onClick={() => handleExportPng('back')}
                className="flex w-full items-center justify-between rounded-xl border border-[#dfe5dc] bg-white px-4 py-3 text-[13px] font-semibold text-[#202e28] transition hover:border-[#194c3c]/40 hover:bg-[#eef2e9]"
              >
                <span>وجه المؤشرات فقط</span>
                <Download className="h-4 w-4 text-[#194c3c]" />
              </button>
              <button
                type="button"
                onClick={() => handleExportPng('both')}
                className="flex w-full items-center justify-between rounded-xl bg-[#194c3c] px-4 py-3 text-[13px] font-semibold text-[#fafbf7] transition hover:bg-[#143d30]"
              >
                <span>الوجهان معًا</span>
                <Layers className="h-4 w-4 text-[#d4ef9a]" />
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
