import React from 'react';
import {
  RotateCcw,
  Building2,
  CalendarRange,
  BarChart3,
  SlidersHorizontal,
  Navigation,
  PhoneCall,
  Globe,
  MessageCircle,
  Megaphone,
  Bookmark,
} from 'lucide-react';
import {
  DEFAULT_NOVEMBER_REPORT,
  DEFAULT_CAMPAIGN,
  METRIC_THEMES,
  MetricKey,
  ReportData,
  getTotals,
  formatArabicDate,
  generateSmartInsight,
} from '../types/report';

interface EditorPanelProps {
  data: ReportData;
  onChange: (next: ReportData) => void;
}

const SMALL_ICONS: Record<MetricKey, React.FC<{ className?: string; style?: React.CSSProperties }>> = {
  directions: Navigation,
  calls: PhoneCall,
  website: Globe,
  chat: MessageCircle,
};

export const EditorPanel: React.FC<EditorPanelProps> = ({ data, onChange }) => {
  const { currentTotal, baselineTotal } = getTotals(data);
  const campaign = data.campaign || DEFAULT_CAMPAIGN;

  const updateField = <K extends keyof ReportData>(key: K, value: ReportData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updateMetric = (period: 'current' | 'baseline', key: MetricKey, raw: string) => {
    const parsed = raw === '' ? 0 : Math.max(0, parseInt(raw, 10) || 0);
    onChange({
      ...data,
      [period]: {
        ...data[period],
        [key]: parsed,
      },
    });
  };

  const updateCampaign = <K extends keyof typeof campaign>(key: K, value: (typeof campaign)[K]) => {
    onChange({
      ...data,
      campaign: { ...campaign, [key]: value },
    });
  };

  const updateCampaignNumber = (
    key: 'directions' | 'calls' | 'website' | 'saves' | 'spend',
    raw: string
  ) => {
    const parsed = raw === '' ? 0 : Math.max(0, parseFloat(raw) || 0);
    updateCampaign(key, parsed);
  };

  const handleDateIso = (field: 'dateFromIso' | 'dateToIso', iso: string) => {
    const labelField = field === 'dateFromIso' ? 'dateFrom' : 'dateTo';
    onChange({
      ...data,
      [field]: iso,
      [labelField]: formatArabicDate(iso),
    });
  };

  const handleReset = () => {
    onChange({
      ...DEFAULT_NOVEMBER_REPORT,
      current: { ...DEFAULT_NOVEMBER_REPORT.current },
      baseline: { ...DEFAULT_NOVEMBER_REPORT.baseline },
      campaign: { ...DEFAULT_CAMPAIGN },
    });
  };

  return (
    <aside dir="rtl" className="no-print flex h-full flex-col border-l border-[#dfe5dc] bg-[#fafbf7]">
      <div className="flex items-center justify-between border-b border-[#dfe5dc] px-5 py-4">
        <div>
          <h2 className="text-[14px] font-bold text-[#202e28]">تعديل معطيات التقرير</h2>
          <p className="text-[11px] text-[#667068]">القالب ثابت — حدّث البيانات ويتغير العرض فوراً</p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          title="إعادة لبيانات نوفمبر المرفقة"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#dfe5dc] bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#194c3c] transition hover:border-[#194c3c]/30 hover:bg-[#eef2e9]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>بيانات نوفمبر</span>
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#194c3c]">
            <Building2 className="h-3.5 w-3.5" />
            <span>بيانات الجهة / الشركة</span>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#667068]">اسم الجهة أو الشركة</label>
            <input
              type="text"
              value={data.companyName}
              onChange={(e) => updateField('companyName', e.target.value)}
              placeholder="مثال: مطعم أفق للمأكولات"
              className="w-full rounded-xl border border-[#dfe5dc] bg-white px-3 py-2 text-[12.5px] font-medium text-[#202e28] outline-none transition focus:border-[#194c3c] focus:ring-2 focus:ring-[#194c3c]/10"
            />
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-[#667068]">وصف فرعي (اختياري)</label>
            <input
              type="text"
              value={data.companySubtitle}
              onChange={(e) => updateField('companySubtitle', e.target.value)}
              placeholder="تقرير أداء الملف التجاري على جوجل"
              className="w-full rounded-xl border border-[#dfe5dc] bg-white px-3 py-1.5 text-[12px] text-[#202e28] outline-none transition focus:border-[#194c3c] focus:ring-2 focus:ring-[#194c3c]/10"
            />
          </div>
        </div>

        <div className="space-y-2.5 border-t border-[#dfe5dc] pt-4">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#194c3c]">
            <CalendarRange className="h-3.5 w-3.5" />
            <span>الفترة الزمنية ونقطة البدء</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#667068]">من تاريخ</label>
              <input
                type="date"
                value={data.dateFromIso || ''}
                onChange={(e) => handleDateIso('dateFromIso', e.target.value)}
                className="w-full rounded-xl border border-[#dfe5dc] bg-white px-2.5 py-1.5 text-[12px] text-[#202e28] outline-none transition focus:border-[#194c3c]"
              />
              <p className="mt-0.5 text-[10px] text-[#667068]">{data.dateFrom}</p>
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#667068]">إلى تاريخ</label>
              <input
                type="date"
                value={data.dateToIso || ''}
                onChange={(e) => handleDateIso('dateToIso', e.target.value)}
                className="w-full rounded-xl border border-[#dfe5dc] bg-white px-2.5 py-1.5 text-[12px] text-[#202e28] outline-none transition focus:border-[#194c3c]"
              />
              <p className="mt-0.5 text-[10px] text-[#667068]">{data.dateTo}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#667068]">مسمى نقطة البدء (وين كنا)</label>
              <input
                type="text"
                value={data.baselineLabel}
                onChange={(e) => updateField('baselineLabel', e.target.value)}
                className="w-full rounded-xl border border-[#dfe5dc] bg-white px-2.5 py-1.5 text-[11.5px] text-[#202e28] outline-none transition focus:border-[#194c3c]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-[#667068]">مسمى الآن (فين صرنا)</label>
              <input
                type="text"
                value={data.currentPeriodLabel}
                onChange={(e) => updateField('currentPeriodLabel', e.target.value)}
                className="w-full rounded-xl border border-[#dfe5dc] bg-white px-2.5 py-1.5 text-[11.5px] text-[#202e28] outline-none transition focus:border-[#194c3c]"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-[#dfe5dc] pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#194c3c]">
              <BarChart3 className="h-3.5 w-3.5" />
              <span>إحصائيات الملف التجاري</span>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[#667068]">
              <input
                type="checkbox"
                checked={data.autoSumTotal}
                onChange={(e) => updateField('autoSumTotal', e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#194c3c]"
              />
              <span>جمع تلقائي</span>
            </label>
          </div>

          <div className="grid grid-cols-12 items-center gap-2 px-1 text-[10.5px] font-semibold text-[#667068]">
            <div className="col-span-6">البند</div>
            <div className="col-span-3 text-center">وين كنا</div>
            <div className="col-span-3 text-center text-[#194c3c]">فين صرنا</div>
          </div>

          <div className="space-y-2">
            {METRIC_THEMES.map((theme) => {
              const Icon = SMALL_ICONS[theme.key];
              return (
                <div
                  key={theme.key}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[#dfe5dc] bg-white px-2.5 py-2"
                >
                  <div className="col-span-6 flex min-w-0 items-center gap-2">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: theme.softBg, color: theme.accent }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate text-[11.5px] font-medium text-[#202e28]">{theme.shortLabel}</span>
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min={0}
                      value={data.baseline[theme.key]}
                      onChange={(e) => updateMetric('baseline', theme.key, e.target.value)}
                      className="w-full rounded-lg border border-[#dfe5dc] bg-[#fafbf7] px-2 py-1 text-center text-[12px] font-medium text-[#667068] tabular-nums outline-none focus:border-[#194c3c] focus:bg-white"
                    />
                  </div>
                  <div className="col-span-3">
                    <input
                      type="number"
                      min={0}
                      value={data.current[theme.key]}
                      onChange={(e) => updateMetric('current', theme.key, e.target.value)}
                      className="w-full rounded-lg border border-[#194c3c]/25 bg-white px-2 py-1 text-center text-[12.5px] font-bold text-[#202e28] tabular-nums outline-none focus:border-[#194c3c]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[#194c3c]/20 bg-[#eef2e9] px-2.5 py-2">
            <div className="col-span-6 text-[11.5px] font-bold text-[#194c3c]">كلّ التفاعلات</div>
            <div className="col-span-3">
              {data.autoSumTotal ? (
                <div className="py-1 text-center text-[12px] font-semibold text-[#667068] tabular-nums">{baselineTotal}</div>
              ) : (
                <input
                  type="number"
                  min={0}
                  value={data.manualBaselineTotal}
                  onChange={(e) =>
                    updateField('manualBaselineTotal', Math.max(0, parseInt(e.target.value, 10) || 0))
                  }
                  className="w-full rounded-lg border border-[#dfe5dc] bg-white px-2 py-1 text-center text-[12px] font-semibold tabular-nums outline-none focus:border-[#194c3c]"
                />
              )}
            </div>
            <div className="col-span-3">
              {data.autoSumTotal ? (
                <div className="py-1 text-center text-[13px] font-bold text-[#194c3c] tabular-nums">{currentTotal}</div>
              ) : (
                <input
                  type="number"
                  min={0}
                  value={data.manualCurrentTotal}
                  onChange={(e) =>
                    updateField('manualCurrentTotal', Math.max(0, parseInt(e.target.value, 10) || 0))
                  }
                  className="w-full rounded-lg border border-[#194c3c]/35 bg-white px-2 py-1 text-center text-[13px] font-bold text-[#194c3c] tabular-nums outline-none focus:border-[#194c3c]"
                />
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2.5 border-t border-[#dfe5dc] pt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#194c3c]">
              <Megaphone className="h-3.5 w-3.5" />
              <span>نتائج الحملة الإعلانية</span>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] text-[#667068]">
              <input
                type="checkbox"
                checked={campaign.enabled}
                onChange={(e) => updateCampaign('enabled', e.target.checked)}
                className="h-3.5 w-3.5 rounded accent-[#194c3c]"
              />
              <span>إظهار في البطاقة</span>
            </label>
          </div>

          {campaign.enabled && (
            <div className="space-y-2.5 rounded-2xl border border-[#dfe5dc] bg-white p-3">
              <p className="text-[10.5px] leading-relaxed text-[#667068]">
                أدخل أرقام الإعلان فقط. يُحسب الباقي من الملف تلقائياً (الملف − الإعلان).
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[10.5px] font-medium text-[#667068]">
                    <PhoneCall className="h-3 w-3" /> مكالمات الإعلان
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={campaign.calls}
                    onChange={(e) => updateCampaignNumber('calls', e.target.value)}
                    className="w-full rounded-lg border border-[#dfe5dc] px-2 py-1.5 text-center text-[12px] font-semibold tabular-nums outline-none focus:border-[#194c3c]"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[10.5px] font-medium text-[#667068]">
                    <Navigation className="h-3 w-3" /> اتجاهات الإعلان
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={campaign.directions}
                    onChange={(e) => updateCampaignNumber('directions', e.target.value)}
                    className="w-full rounded-lg border border-[#dfe5dc] px-2 py-1.5 text-center text-[12px] font-semibold tabular-nums outline-none focus:border-[#194c3c]"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[10.5px] font-medium text-[#667068]">
                    <Globe className="h-3 w-3" /> زيارات الموقع
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={campaign.website}
                    onChange={(e) => updateCampaignNumber('website', e.target.value)}
                    className="w-full rounded-lg border border-[#dfe5dc] px-2 py-1.5 text-center text-[12px] font-semibold tabular-nums outline-none focus:border-[#194c3c]"
                  />
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-[10.5px] font-medium text-[#667068]">
                    <Bookmark className="h-3 w-3" /> حفظ / مشاركة
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={campaign.saves}
                    onChange={(e) => updateCampaignNumber('saves', e.target.value)}
                    className="w-full rounded-lg border border-[#dfe5dc] px-2 py-1.5 text-center text-[12px] font-semibold tabular-nums outline-none focus:border-[#194c3c]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[10.5px] font-medium text-[#667068]">الإنفاق (ر.س)</label>
                  <input
                    type="number"
                    min={0}
                    step="0.01"
                    value={campaign.spend}
                    onChange={(e) => updateCampaignNumber('spend', e.target.value)}
                    className="w-full rounded-lg border border-[#dfe5dc] px-2 py-1.5 text-center text-[12px] font-semibold tabular-nums outline-none focus:border-[#194c3c]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10.5px] font-medium text-[#667068]">ملاحظة الفترة (اختياري)</label>
                  <input
                    type="text"
                    value={campaign.note}
                    onChange={(e) => updateCampaign('note', e.target.value)}
                    placeholder="من 10 نوفمبر"
                    className="w-full rounded-lg border border-[#dfe5dc] px-2 py-1.5 text-[11.5px] outline-none focus:border-[#194c3c]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t border-[#dfe5dc] pt-4">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#194c3c]">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>خيارات العرض والملاحظة</span>
          </div>

          <div className="space-y-2">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#dfe5dc] bg-white px-3 py-2 text-[12px]">
              <span className="font-medium text-[#202e28]">مقارنة خط الأساس لكل بند</span>
              <input
                type="checkbox"
                checked={data.showMetricComparison}
                onChange={(e) => updateField('showMetricComparison', e.target.checked)}
                className="h-4 w-4 rounded accent-[#194c3c]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#dfe5dc] bg-white px-3 py-2 text-[12px]">
              <span className="font-medium text-[#202e28]">شريط الحصة النسبية للقنوات</span>
              <input
                type="checkbox"
                checked={data.showDistribution}
                onChange={(e) => updateField('showDistribution', e.target.checked)}
                className="h-4 w-4 rounded accent-[#194c3c]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#dfe5dc] bg-white px-3 py-2 text-[12px]">
              <span className="font-medium text-[#202e28]">ملخص سريع أسفل البطاقة</span>
              <input
                type="checkbox"
                checked={data.showInsight}
                onChange={(e) => updateField('showInsight', e.target.checked)}
                className="h-4 w-4 rounded accent-[#194c3c]"
              />
            </label>
          </div>

          {data.showInsight && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-[11px] font-medium text-[#667068]">نص الملخص السريع</label>
                <button
                  type="button"
                  onClick={() => updateField('insightText', generateSmartInsight(data))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#194c3c]/25 bg-[#eef2e9] px-2.5 py-1 text-[11px] font-semibold text-[#194c3c] transition hover:bg-[#dfe5dc]"
                >
                  توليد ذكي
                </button>
              </div>
              <textarea
                value={data.insightText}
                onChange={(e) => updateField('insightText', e.target.value)}
                rows={3}
                placeholder="اضغط «توليد ذكي» لصياغة ملخص من الأرقام، أو اكتب يدويًا..."
                className="w-full resize-none rounded-xl border border-[#dfe5dc] bg-white px-3 py-2 text-[12px] leading-relaxed text-[#202e28] outline-none transition focus:border-[#194c3c]"
              />
              <p className="text-[10px] text-[#667068]">
                التوليد يقرأ النمو/التراجع والقنوات الأبرز ونتائج الإعلان إن وُجدت. يمكنك تعديل النص بعد التوليد.
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
