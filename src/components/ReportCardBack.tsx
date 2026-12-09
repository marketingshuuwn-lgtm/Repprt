import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Sparkles,
  Gauge,
  PhoneCall,
  Navigation,
  Coins,
  Globe,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import { AspectRatio, ReportData, computeKpis } from '../types/report';
import { NaqrahLogo } from './NaqrahLogo';

interface ReportCardBackProps {
  data: ReportData;
  aspectRatio: AspectRatio;
  cardRef?: React.RefObject<HTMLDivElement | null>;
}

export const ReportCardBack: React.FC<ReportCardBackProps> = ({ data, aspectRatio, cardRef }) => {
  const isSquare = aspectRatio === '1:1';
  const hasCampaign = Boolean(data.campaign?.enabled);
  const kpi = computeKpis(data);

  const showChannels = data.showKpiTopChannels !== false;
  const showNeeds = data.showKpiNeedsImprove !== false;
  const showCosts = hasCampaign && data.showKpiCosts !== false;
  const showShare = hasCampaign && data.showKpiChannelShare !== false;
  const showInsight = data.showKpiInsight !== false;

  const cardWidthPx = isSquare ? 680 : 600;
  let cardHeightPx = isSquare ? 720 : 860;
  if (showCosts) cardHeightPx += 40;

  const formatMoney = (n: number | null) =>
    n == null ? '—' : `${n.toLocaleString('en-US', { maximumFractionDigits: 1 })} ر.س`;

  const GrowthIcon =
    kpi.growthDirection === 'up' ? TrendingUp : kpi.growthDirection === 'down' ? TrendingDown : Minus;

  return (
    <div
      id="naqrah-report-card-back"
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
        isSquare ? 'px-5 py-4' : 'px-6 py-5'
      }`}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5"
        style={{
          background: 'linear-gradient(90deg, #194c3c 0%, #194c3c 65%, #d4ef9a 65%, #d4ef9a 100%)',
        }}
      />

      <header className="relative z-10 flex shrink-0 items-start justify-between gap-3 pt-1">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#dfe5dc] bg-white px-2.5 py-1 text-[10.5px] font-medium text-[#194c3c]">
            <Gauge className="h-3 w-3" />
            <span>مؤشرات قياس الأداء</span>
          </div>
          <p className="truncate text-[13px] font-semibold text-[#202e28]">
            {data.companyName || 'اسم الجهة / الشركة'}
          </p>
          <p className="mt-0.5 text-[11px] text-[#667068]">تحليل الكفاءة والتكلفة من بيانات التقرير</p>
        </div>
        <div className="shrink-0 rounded-2xl border border-[#dfe5dc] bg-white px-3 py-1.5">
          <div className="mb-0.5 flex items-center justify-end gap-1 text-[10px] text-[#667068]">
            <span>الفترة</span>
            <Calendar className="h-3 w-3 text-[#194c3c]" />
          </div>
          <div className="text-[11.5px] font-semibold text-[#202e28] tabular-nums">
            {data.currentPeriodLabel || data.dateFrom}
          </div>
        </div>
      </header>

      <section
        className="relative z-10 shrink-0 overflow-hidden rounded-[20px] p-3.5 text-[#fafbf7]"
        style={{
          background: 'linear-gradient(135deg, #194c3c 0%, #143d30 62%, #1d5745 100%)',
        }}
      >
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/10 bg-white/8 px-3 py-2.5">
            <p className="text-[10.5px] text-[#eef2e9]/85">نمو التفاعلات</p>
            <div className="mt-1 flex items-center gap-1.5">
              <GrowthIcon className="h-4.5 w-4.5 text-[#d4ef9a]" />
              <span className="text-[26px] font-bold leading-none text-[#d4ef9a] tabular-nums">
                {kpi.growthPercentLabel}
              </span>
            </div>
            <p className="mt-1 text-[10px] text-[#eef2e9]/75 tabular-nums">({kpi.growthDiffLabel} تفاعل)</p>
          </div>

          {showChannels ? (
            <div className="rounded-2xl border border-white/10 bg-white/8 px-3 py-2.5">
              <p className="text-[10.5px] text-[#eef2e9]/85">أكثر قناة تأثيرًا</p>
              <p className="mt-1 text-[18px] font-bold leading-tight text-white">{kpi.topImpactLabel}</p>
              <p className="mt-1 text-[11px] font-semibold text-[#d4ef9a] tabular-nums">
                {kpi.topImpactDiffLabel} · {kpi.topImpactPercentLabel}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/8 px-3 py-2.5">
              <p className="text-[10.5px] text-[#eef2e9]/85">أقوى نمو نسبي</p>
              <p className="mt-1 text-[18px] font-bold leading-tight text-white">{kpi.topGrowthLabel}</p>
              <p className="mt-1 text-[11px] font-semibold text-[#d4ef9a] tabular-nums">
                {kpi.topGrowthPercentLabel}
              </p>
            </div>
          )}
        </div>

        {showChannels && (
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-2.5 py-2">
              <Zap className="h-3.5 w-3.5 shrink-0 text-[#d4ef9a]" />
              <div className="min-w-0">
                <p className="text-[9.5px] text-[#eef2e9]/75">أقوى نمو نسبي</p>
                <p className="truncate text-[12px] font-bold text-white">
                  {kpi.topGrowthLabel}{' '}
                  <span className="font-semibold text-[#d4ef9a] tabular-nums">{kpi.topGrowthPercentLabel}</span>
                </p>
              </div>
            </div>
            {showNeeds && (
              <div className="flex items-center gap-2 rounded-xl bg-white/10 px-2.5 py-2">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#fde68a]" />
                <div className="min-w-0">
                  <p className="text-[9.5px] text-[#eef2e9]/75">بحاجة إلى تحسين</p>
                  <p className="truncate text-[12px] font-bold text-white">{kpi.needsImproveLabel}</p>
                  <p className="truncate text-[9.5px] text-[#eef2e9]/70">{kpi.needsImproveNote}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {showShare && (
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
              <p className="text-[9.5px] text-[#eef2e9]/75">مساهمة الإعلان — مكالمات</p>
              <p className="text-[15px] font-bold text-[#d4ef9a] tabular-nums">
                {kpi.adsShareOfCalls != null ? `${kpi.adsShareOfCalls}%` : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 px-2.5 py-1.5">
              <p className="text-[9.5px] text-[#eef2e9]/75">مساهمة الإعلان — اتجاهات</p>
              <p className="text-[15px] font-bold text-[#d4ef9a] tabular-nums">
                {kpi.adsShareOfDirections != null ? `${kpi.adsShareOfDirections}%` : '—'}
              </p>
            </div>
          </div>
        )}
      </section>

      {showCosts && (
        <section className="relative z-10 shrink-0">
          <div className="mb-2 flex items-center gap-1.5">
            <Coins className="h-3.5 w-3.5 text-[#194c3c]" />
            <h2 className="text-[12px] font-semibold text-[#202e28]">التكلفة</h2>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            <div className="rounded-xl border border-[#dfe5dc] bg-white px-1.5 py-2.5 text-center">
              <PhoneCall className="mx-auto h-3.5 w-3.5 text-[#059669]" />
              <p className="mt-1 text-[9px] text-[#667068]">تكلفة الاتصال</p>
              <p className="mt-0.5 text-[12px] font-bold text-[#202e28] tabular-nums">{formatMoney(kpi.costPerCall)}</p>
            </div>
            <div className="rounded-xl border border-[#dfe5dc] bg-white px-1.5 py-2.5 text-center">
              <Navigation className="mx-auto h-3.5 w-3.5 text-[#2563EB]" />
              <p className="mt-1 text-[9px] text-[#667068]">تكلفة الاتجاه</p>
              <p className="mt-0.5 text-[12px] font-bold text-[#202e28] tabular-nums">{formatMoney(kpi.costPerDirection)}</p>
            </div>
            <div className="rounded-xl border border-[#dfe5dc] bg-white px-1.5 py-2.5 text-center">
              <Globe className="mx-auto h-3.5 w-3.5 text-[#D97706]" />
              <p className="mt-1 text-[9px] text-[#667068]">تكلفة الزيارة</p>
              <p className="mt-0.5 text-[12px] font-bold text-[#202e28] tabular-nums">{formatMoney(kpi.costPerWebsite)}</p>
            </div>
            <div className="rounded-xl border border-[#dfe5dc] bg-[#eef2e9] px-1.5 py-2.5 text-center">
              <Coins className="mx-auto h-3.5 w-3.5 text-[#194c3c]" />
              <p className="mt-1 text-[9px] text-[#667068]">متوسط الإجراء</p>
              <p className="mt-0.5 text-[12px] font-bold text-[#194c3c] tabular-nums">{formatMoney(kpi.costPerAction)}</p>
            </div>
          </div>
        </section>
      )}

      {showInsight && (
        <section className="relative z-10 shrink-0">
          <div
            className="flex items-start gap-2.5 rounded-2xl border border-[#dfe5dc] px-3 py-2.5"
            style={{ backgroundColor: 'var(--soft)' }}
          >
            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#194c3c] text-[#d4ef9a]">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <p className="line-clamp-2 text-[11.5px] font-medium leading-snug text-[#202e28]">{kpi.insight}</p>
          </div>
        </section>
      )}

      <footer className="relative z-10 flex shrink-0 items-center justify-between border-t border-[#dfe5dc] pt-3">
        <div className="flex items-center gap-2 text-[10.5px] text-[#667068]">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#194c3c]" />
          <span>محسوب من بيانات التقرير الحالي</span>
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
