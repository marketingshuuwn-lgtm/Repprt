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
} from 'lucide-react';
import { AspectRatio, DEFAULT_NOVEMBER_REPORT, ReportData } from './types/report';
import { ReportCard } from './components/ReportCard';
import { EditorPanel } from './components/EditorPanel';
import { NaqrahLogo } from './components/NaqrahLogo';
import { generateStandaloneHtml } from './utils/exportHtml';

export function App() {
  const [data, setData] = useState<ReportData>(() => ({
    ...DEFAULT_NOVEMBER_REPORT,
    current: { ...DEFAULT_NOVEMBER_REPORT.current },
    baseline: { ...DEFAULT_NOVEMBER_REPORT.baseline },
  }));
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('3:4');
  const [showEditor, setShowEditor] = useState<boolean>(true);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [isExportingPng, setIsExportingPng] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [scale, setScale] = useState<number>(1);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const cardWidth = aspectRatio === '1:1' ? 680 : 600;
  const cardHeight = aspectRatio === '1:1' ? 680 : 800;

  // Dynamically scale preview card to fit stage viewport cleanly without clipping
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
        style: {
          transform: 'none',
          margin: '0',
        },
      });
      const link = document.createElement('a');
      const safeName = (data.companyName || 'report').replace(/[^\u0600-\u06FFa-zA-Z0-9-_ ]/g, '').trim() || 'report';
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
    const safeName = (data.companyName || 'report').replace(/[^\u0600-\u06FFa-zA-Z0-9-_ ]/g, '').trim() || 'report';
    link.download = `قالب-تقرير-${safeName}-${aspectRatio.replace(':', 'x')}.html`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    showToastMessage('تم تحميل ملف HTML جاهز للطباعة والتعديل');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-[#eef2e9] text-[#202e28]">
      {/* ================= TOP STUDIO TOOLBAR ================= */}
      {!focusMode && (
        <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#dfe5dc] bg-[#fafbf7]/95 px-4 py-2.5 backdrop-blur-md lg:px-6">
          {/* Brand Title */}
          <div className="flex items-center gap-2.5">
            <NaqrahLogo size={32} />
            <div className="leading-tight">
              <h1 className="text-[13.5px] font-bold text-[#202e28]">
                بطاقة تقرير الملف التجاري
              </h1>
              <p className="text-[11px] text-[#667068]">
                قالب متغير المعطيات • وكالة نقرة
              </p>
            </div>
          </div>

          {/* Aspect Ratio Switcher */}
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

          {/* Action Buttons */}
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
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe5dc] bg-white px-3 py-1.5 text-[12px] font-medium text-[#202e28] transition hover:border-[#194c3c]/30 hover:bg-[#eef2e9]"
            >
              <Code2 className="h-3.5 w-3.5 text-[#194c3c]" />
              <span>ملف HTML</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe5dc] bg-white px-3 py-1.5 text-[12px] font-medium text-[#202e28] transition hover:border-[#194c3c]/30 hover:bg-[#eef2e9]"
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

      {/* ================= MAIN STUDIO WORKSPACE ================= */}
      <div className="flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {/* Sidebar Editor (RTL Right Side) */}
        {!focusMode && showEditor && (
          <div className="no-print w-full shrink-0 lg:h-[calc(100vh-57px)] lg:w-[360px] xl:w-[385px]">
            <EditorPanel data={data} onChange={setData} />
          </div>
        )}

        {/* Preview Stage */}
        <main
          ref={stageRef}
          className={`print-stage studio-grid relative flex flex-1 flex-col items-center justify-center overflow-auto p-6 ${
            focusMode ? 'min-h-screen bg-[#fafbf7]' : 'min-h-[620px] lg:h-[calc(100vh-57px)]'
          }`}
        >
          {/* Floating Exit Focus Mode Bar */}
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

          {/* Scaled Wrapper keeping exact visual proportions */}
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

          {/* Subtle Dimension Indicator */}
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

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-[#194c3c] px-4 py-2.5 text-[12.5px] font-medium text-[#fafbf7] shadow-xl">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d4ef9a] text-[#202e28]">
            <Check className="h-3.5 w-3.5" />
          </span>
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
