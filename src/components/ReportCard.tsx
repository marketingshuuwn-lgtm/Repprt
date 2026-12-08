import React from 'react';
import {
  Navigation,
  PhoneCall,
  Globe,
  MessageCircle,
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowLeft,
  Sparkles,
  Store,
  Megaphone,
  Bookmark,
} from 'lucide-react';
import {
  AspectRatio,
  METRIC_THEMES,
  MetricKey,
  ReportData,
  computeDelta,
  getTotals,
  getOrganic,
} from '../types/report';
import { NaqrahLogo } from './NaqrahLogo';

interface ReportCardProps {
  data: ReportData;
  aspectRatio: AspectRatio;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

const METRIC_ICONS: Record<MetricKey, React.FC<{ className?: string; style?: React.CSSProperties }>> = {
  directions: Navigation,
  calls: PhoneCall,
  website: Globe,
  chat: MessageCircle,
};

export const ReportCard: React.FC<ReportCardProps> = ({ data, aspectRatio, cardRef }) => {
  const isSquare = aspectRatio === '1:1';
  const { currentTotal, baselineTotal } = getTotals(data);
  const totalDelta = computeDelta(currentTotal, baselineTotal);

  const maxCompare = Math.max(currentTotal, baselineTotal, 1);
  const baselineBarPct = Math.max(6, Math.round((baselineTotal / maxCompare) * 100));
  const currentBarPct = Math.max(6, Math.round((currentTotal / maxCompare) * 100));

  const formatNum = (n: number) => Math.max(0, n).toLocaleString('en-US');
  const campaign = data.campaign;
  const hasCampaign = Boolean(campaign?.enabled);

  const cardWidthPx = isSquare ? 680 : 600;
  let cardHeightPx = isSquare ? 680 : 800;
  if (hasCampaign) {
    cardHeightPx = isSquare ? 800 : 920;
  }

  return (
    <div
      id="naqrah-report-card"
      ref={cardRef}
      dir="rtl"
      style={{
        width: `${cardWidthPx}px`,
        height: `${cardHeightPx}px`,
        backgroundColor: 'var(--paper)',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--line)',
        color: 'var(--ink)',
      }}
      className={`relative flex flex-col justify-between overflow-hidden shadow-[0_24px_60px_-20px_rgba(25,76,60,0.18)] select-none ${
        isSquare ? 'px-5 py-4' : hasCampaign ? 'px-6 py-5' : 'px-7 py-6'
      }`}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
        style={{
          background: 'linear-gradient(90deg, #194c3c 0%, #194c3c 65%, #d4ef9a 65%, #d4ef9a 100%)',
        }}
      />

      <div
        className="pointer-events-none absolute -left-24 -top-24 h-52 w-52 rounded-full opacity-35 blur-3xl"
        style={{ backgroundColor: 'var(--lime)' }}
      />

      <header className="relative z-10 flex shrink-0 items-start justify-between gap-4 pt-1">
        <div className="min-w-0 flex-1">
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border border-[#dfe5dc] bg-white px-2.5 text-[10.5px] font-medium text-[#194c3c] shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${
              isSquare ? 'mb-1 py-0.5' : 'mb-1.5 py-1'
            }`}
          >
            <Store className="h-3 w-3 text-[#194c3c]" />
            <span>إحصائيات الملف التجاري في جوجل</span>
          </div>
          <h1
            className={`truncate font-bold tracking-tight text-[#202e28] ${
              isSquare ? 'text-[20px] leading-tight' : 'text-[24px] leading-snug'
            }`}
          >
            {data.companyName || 'اسم الجهة / الشركة'}
          </h1>
          {data.companySubtitle && (
            <p className="mt-0.5 truncate text-[11.5px] font-normal text-[#667068]">
              {data.companySubtitle}
            </p>
          )}
        </div>

        <div
          className={`shrink-0 rounded-2xl border border-[#dfe5dc] bg-white px-3.5 ${
            isSquare ? 'py-1.5' : 'py-2'
          }`}
        >
          <div className="mb-0.5 flex items-center justify-end gap-1.5 text-[10px] font-medium text-[#667068]">
            <span>فترة التقرير</span>
            <Calendar className="h-3 w-3 text-[#194c3c]" />
          </div>
          <div className="whitespace-nowrap text-right text-[11.5px] font-semibold text-[#202e28] tabular-nums">
            <span>{data.dateFrom || '1 نوفمبر'}</span>
            <span className="mx-1 text-[#667068]">—</span>
            <span>{data.dateTo || '30 نوفمبر'}</span>
          </div>
        </div>
      </header>

      <section
        className={`relative z-10 shrink-0 overflow-hidden rounded-[20px] text-[#fafbf7] ${
          isSquare ? 'p-3' : hasCampaign ? 'p-4' : 'p-5'
        }`}
        style={{
          background: 'linear-gradient(135deg, #194c3c 0%, #143d30 62%, #1d5745 100%)',
        }}
      >
        <div
          className="pointer-events-none absolute -bottom-16 -left-12 h-40 w-40 rounded-full opacity-15 blur-2xl"
          style={{ backgroundColor: 'var(--lime)' }}
        />

        <div className="relative z-10 grid grid-cols-12 items-center gap-4">
          <div className="col-span-5 flex flex-col justify-between border-l border-white/15 pl-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#d4ef9a]" />
              <span className="text-[12px] font-medium text-[#eef2e9]/90">كلّ التفاعلات</span>
            </div>

            <div className={`flex items-baseline gap-2 ${isSquare ? 'mt-1' : 'mt-1.5'}`}>
              <span
                className={`font-bold leading-none tracking-tight text-white tabular-nums ${
                  isSquare ? 'text-[36px]' : hasCampaign ? 'text-[44px]' : 'text-[50px]'
                }`}
              >
                {formatNum(currentTotal)}
              </span>
              <span className="text-[11.5px] font-normal text-[#d4ef9a]/90">تفاعل</span>
            </div>

            <div className={`flex flex-wrap items-center gap-1.5 ${isSquare ? 'mt-2' : 'mt-2.5'}`}>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                  totalDelta.direction === 'down'
                    ? 'bg-[#fee2e2] text-[#991b1b]'
                    : totalDelta.direction === 'flat'
                      ? 'bg-white/15 text-white'
                      : 'bg-[#d4ef9a] text-[#202e28]'
                }`}
              >
                {totalDelta.direction === 'up' && <TrendingUp className="h-3 w-3" />}
                {totalDelta.direction === 'down' && <TrendingDown className="h-3 w-3" />}
                {totalDelta.direction === 'flat' && <Minus className="h-3 w-3" />}
                <span>{totalDelta.formattedPercent}</span>
              </span>
              <span className="text-[10.5px] font-medium text-[#eef2e9]/80 tabular-nums">
                ({totalDelta.formattedDiff} تفاعل)
              </span>
            </div>
          </div>

          <div className="col-span-7 flex flex-col justify-center">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#d4ef9a]">وين كنا ← فين صرنا</span>
              <span className="text-[10px] text-[#eef2e9]/70">مقارنة بنقطة البدء</span>
            </div>

            <div className={`rounded-2xl border border-white/10 bg-white/8 ${isSquare ? 'px-3 py-2' : 'p-3'}`}>
              <div className={`flex items-center justify-between gap-2 ${isSquare ? 'mb-1.5' : 'mb-2.5'}`}>
                <div className="flex flex-col">
                  <span className="text-[9.5px] text-[#eef2e9]/75">{data.baselineLabel || 'خط الأساس'}</span>
                  <span
                    className={`font-semibold leading-tight text-white/85 tabular-nums ${
                      isSquare ? 'text-[16px]' : 'text-[18px]'
                    }`}
                  >
                    {formatNum(baselineTotal)}
                  </span>
                </div>
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-[#d4ef9a]">
                  <ArrowLeft className="h-3.5 w-3.5" />
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[9.5px] text-[#d4ef9a]/90">
                    {data.currentPeriodLabel || 'الفترة الحالية'}
                  </span>
                  <span
                    className={`font-bold leading-tight text-[#d4ef9a] tabular-nums ${
                      isSquare ? 'text-[16px]' : 'text-[18px]'
                    }`}
                  >
                    {formatNum(currentTotal)}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-10 text-[9.5px] text-[#eef2e9]/65">البداية</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/12">
                    <div className="h-full rounded-full bg-white/45" style={{ width: `${baselineBarPct}%` }} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-10 text-[9.5px] font-medium text-[#d4ef9a]">الآن</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/12">
                    <div className="h-full rounded-full bg-[#d4ef9a]" style={{ width: `${currentBarPct}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative z-10 shrink-0">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-[12px] font-semibold text-[#202e28]">توزيع التفاعلات حسب الإجراء</h2>
          <span className="text-[10.5px] text-[#667068]">4 قنوات تفاعل رئيسية</span>
        </div>

        <div className={`grid grid-cols-2 ${isSquare ? 'gap-2' : hasCampaign ? 'gap-2.5' : 'gap-3.5'}`}>
          {METRIC_THEMES.map((theme) => {
            const Icon = METRIC_ICONS[theme.key];
            const val = Math.max(0, Number(data.current[theme.key]) || 0);
            const baseVal = Math.max(0, Number(data.baseline[theme.key]) || 0);
            const sharePct = currentTotal > 0 ? Math.round((val / currentTotal) * 1000) / 10 : 0;
            const delta = computeDelta(val, baseVal);

            return (
              <div
                key={theme.key}
                className={`relative flex flex-col justify-between overflow-hidden rounded-[18px] border bg-white ${
                  isSquare ? 'px-3 py-2' : hasCampaign ? 'px-3.5 py-2.5' : 'p-4'
                }`}
                style={{
                  borderColor: 'var(--line)',
                  boxShadow: '0 2px 10px -4px rgba(32, 46, 40, 0.05)',
                }}
              >
                <div className="absolute inset-x-0 top-0 h-[3px]" style={{ backgroundColor: theme.accent }} />

                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex items-center justify-center rounded-xl border ${
                      isSquare ? 'h-8 w-8' : 'h-9 w-9'
                    }`}
                    style={{ backgroundColor: theme.softBg, borderColor: theme.borderTint }}
                  >
                    <Icon className={isSquare ? 'h-4 w-4' : 'h-4.5 w-4.5'} style={{ color: theme.accent }} />
                  </div>
                  <span
                    className="rounded-full px-2 py-0.5 text-[10.5px] font-semibold tabular-nums"
                    style={{ backgroundColor: theme.softBg, color: theme.accentDark }}
                  >
                    {sharePct}%
                  </span>
                </div>

                <div className={isSquare || hasCampaign ? 'mt-1.5' : 'mt-3'}>
                  <p className="truncate text-[11.5px] font-medium text-[#667068]">{theme.label}</p>
                  <div className="mt-0.5 flex items-baseline justify-between gap-2">
                    <span
                      className={`font-bold leading-tight text-[#202e28] tabular-nums ${
                        isSquare ? 'text-[22px]' : hasCampaign ? 'text-[26px]' : 'text-[30px]'
                      }`}
                    >
                      {formatNum(val)}
                    </span>
                    {data.showMetricComparison && (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                          delta.direction === 'up'
                            ? 'bg-[#ecfdf5] text-[#047857]'
                            : delta.direction === 'down'
                              ? 'bg-[#fef2f2] text-[#b91c1c]'
                              : 'bg-[#eef2e9] text-[#667068]'
                        }`}
                      >
                        {delta.direction === 'up' && <TrendingUp className="h-2.5 w-2.5" />}
                        {delta.direction === 'down' && <TrendingDown className="h-2.5 w-2.5" />}
                        <span>{delta.formattedPercent}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className={isSquare || hasCampaign ? 'mt-1.5' : 'mt-2.5'}>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#eef2e9]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(val > 0 ? 4 : 0, Math.min(100, sharePct))}%`,
                        backgroundColor: theme.accent,
                      }}
                    />
                  </div>
                  {data.showMetricComparison && (
                    <div className="mt-1 flex items-center justify-between text-[10px] text-[#667068] tabular-nums">
                      <span>خط الأساس: {formatNum(baseVal)}</span>
                      <span
                        className="font-medium"
                        style={{
                          color:
                            delta.direction === 'up'
                              ? '#047857'
                              : delta.direction === 'down'
                                ? '#b91c1c'
                                : '#667068',
                        }}
                      >
                        {delta.diff === 0 ? 'بدون تغيير' : `${delta.formattedDiff} عن البداية`}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {hasCampaign && (
        <section className="relative z-10 shrink-0">
          <div
            className={`rounded-2xl border border-[#dfe5dc] bg-white ${
              isSquare ? 'px-3 py-2' : 'px-3.5 py-2.5'
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Megaphone className="h-3.5 w-3.5 text-[#194c3c]" />
                <span className="text-[11.5px] font-semibold text-[#202e28]">الملف والإعلان</span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 text-[10px] text-[#667068]">
                {campaign?.note ? <span>{campaign.note}</span> : null}
                {campaign && campaign.spend > 0 && (
                  <span className="rounded-full bg-[#eef2e9] px-2 py-0.5 font-semibold text-[#194c3c] tabular-nums">
                    الإنفاق:{' '}
                    {Number(campaign.spend).toLocaleString('en-US', { maximumFractionDigits: 2 })} ر.س
                  </span>
                )}
              </div>
            </div>

            <div className={`grid grid-cols-3 ${isSquare ? 'gap-1.5' : 'gap-2'}`}>
              {(
                [
                  { key: 'calls' as const, label: 'المكالمات', Icon: PhoneCall },
                  { key: 'directions' as const, label: 'الاتجاهات', Icon: Navigation },
                  { key: 'website' as const, label: 'الموقع', Icon: Globe },
                ] as const
              ).map(({ key, label, Icon }) => {
                const profile = Math.max(0, Number(data.current[key]) || 0);
                const ads = Math.max(0, Number(campaign?.[key]) || 0);
                const organic = getOrganic(profile, ads);
                return (
                  <div key={key} className="rounded-xl border border-[#dfe5dc] bg-[#fafbf7] px-2 py-1.5">
                    <div className="mb-1 flex items-center gap-1 text-[10px] font-medium text-[#667068]">
                      <Icon className="h-3 w-3" />
                      <span>{label}</span>
                    </div>
                    <div className="flex items-end justify-between gap-1 tabular-nums">
                      <div className="text-center">
                        <div className="text-[9.5px] text-[#667068]">الملف</div>
                        <div className="text-[13px] font-bold text-[#202e28]">{formatNum(profile)}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-[9.5px] text-[#194c3c]">الإعلان</div>
                        <div className="text-[13px] font-bold text-[#194c3c]">{formatNum(ads)}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-[9.5px] text-[#667068]">الفرق</div>
                        <div className="text-[12px] font-semibold text-[#667068]">{formatNum(organic)}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {campaign && campaign.saves > 0 && (
              <div className="mt-1.5 flex items-center gap-1.5 text-[10.5px] text-[#667068]">
                <Bookmark className="h-3 w-3 text-[#194c3c]" />
                <span>
                  حفظ أو مشاركة من الإعلان:{' '}
                  <strong className="text-[#202e28] tabular-nums">{formatNum(campaign.saves)}</strong>
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {(data.showDistribution || (data.showInsight && data.insightText.trim())) && (
        <section className={`relative z-10 shrink-0 ${isSquare ? 'space-y-2' : 'space-y-2.5'}`}>
          {data.showDistribution && (
            <div
              className={`rounded-2xl border border-[#dfe5dc] bg-white ${
                isSquare ? 'px-3 py-2' : 'px-3.5 py-2.5'
              }`}
            >
              <div className="mb-1.5 flex items-center justify-between text-[10.5px]">
                <span className="font-semibold text-[#202e28]">الحصة النسبية لكل قناة</span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {METRIC_THEMES.map((theme) => (
                    <span key={theme.key} className="inline-flex items-center gap-1 text-[10px] text-[#667068]">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.accent }} />
                      <span>{theme.shortLabel}</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex h-2 w-full gap-[2px] overflow-hidden rounded-full bg-[#eef2e9]">
                {METRIC_THEMES.map((theme) => {
                  const val = Math.max(0, Number(data.current[theme.key]) || 0);
                  if (val === 0 || currentTotal === 0) return null;
                  const widthPct = (val / currentTotal) * 100;
                  return (
                    <div
                      key={theme.key}
                      style={{ width: `${Math.max(widthPct, 1.5)}%`, backgroundColor: theme.accent }}
                      className="h-full first:rounded-r-full last:rounded-l-full"
                      title={`${theme.shortLabel}: ${val}`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {data.showInsight && data.insightText.trim() && (
            <div
              className={`flex items-center gap-2.5 rounded-2xl border border-[#dfe5dc] px-3 ${
                isSquare ? 'py-1.5' : 'py-2.5'
              }`}
              style={{ backgroundColor: 'var(--soft)' }}
            >
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#194c3c] text-[#d4ef9a]">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <p className="truncate text-[11px] font-medium text-[#202e28]">{data.insightText}</p>
            </div>
          )}
        </section>
      )}

      <footer
        className={`relative z-10 flex shrink-0 items-center justify-between border-t border-[#dfe5dc] ${
          isSquare ? 'pt-2' : 'pt-3'
        }`}
      >
        <div className="flex items-center gap-2 text-[10.5px] text-[#667068]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#194c3c]" />
          <span>المصدر: إحصائيات الملف التجاري — جوجل</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-left leading-tight">
            <span className="text-[10px] text-[#667068]">بواسطة: </span>
            <span className="text-[12px] font-bold text-[#194c3c]">{data.agencyName || 'وكالة نقرة'}</span>
          </div>
          <NaqrahLogo size={isSquare ? 24 : 26} />
        </div>
      </footer>
    </div>
  );
};
