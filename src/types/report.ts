export type AspectRatio = '3:4' | '1:1';

export type MetricKey = 'directions' | 'calls' | 'website' | 'chat';

export interface MetricValues {
  directions: number;
  calls: number;
  website: number;
  chat: number;
}

/** نتائج الحملة الإعلانية (مدفوع فقط) */
export interface CampaignData {
  enabled: boolean;
  directions: number;
  calls: number;
  website: number;
  saves: number; // حفظ أو مشاركة
  spend: number; // بالريال
  note: string; // مثل: من 10 نوفمبر
}

export interface ReportData {
  companyName: string;
  companySubtitle: string;
  dateFrom: string;
  dateTo: string;
  /** قيم ISO اختيارية للتقويم */
  dateFromIso: string;
  dateToIso: string;
  baselineLabel: string;
  currentPeriodLabel: string;
  current: MetricValues;
  baseline: MetricValues;
  autoSumTotal: boolean;
  manualCurrentTotal: number;
  manualBaselineTotal: number;
  showMetricComparison: boolean;
  showDistribution: boolean;
  showInsight: boolean;
  insightText: string;
  agencyName: string;
  campaign: CampaignData;
}

export interface MetricTheme {
  key: MetricKey;
  label: string;
  shortLabel: string;
  accent: string;
  accentDark: string;
  softBg: string;
  borderTint: string;
}

export const METRIC_THEMES: MetricTheme[] = [
  {
    key: 'directions',
    label: 'الاتجاهات',
    shortLabel: 'الاتجاهات',
    accent: '#2563EB',
    accentDark: '#1D4ED8',
    softBg: '#EFF6FF',
    borderTint: '#DBEAFE',
  },
  {
    key: 'calls',
    label: 'المكالمات',
    shortLabel: 'المكالمات',
    accent: '#059669',
    accentDark: '#047857',
    softBg: '#ECFDF5',
    borderTint: '#D1FAE5',
  },
  {
    key: 'website',
    label: 'النقرات على الموقع الإلكتروني',
    shortLabel: 'الموقع الإلكتروني',
    accent: '#D97706',
    accentDark: '#B45309',
    softBg: '#FFFBEB',
    borderTint: '#FDE68A',
  },
  {
    key: 'chat',
    label: 'النقرات على زر المحادثة',
    shortLabel: 'زر المحادثة',
    accent: '#7C3AED',
    accentDark: '#6D28D9',
    softBg: '#F5F3FF',
    borderTint: '#EDE9FE',
  },
];

export const ARABIC_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

/** يحول YYYY-MM-DD إلى «1 نوفمبر 2026» */
export function formatArabicDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '';
  const [y, m, d] = iso.split('-').map(Number);
  const monthName = ARABIC_MONTHS[(m || 1) - 1] || '';
  return `${d} ${monthName} ${y}`;
}

export const DEFAULT_CAMPAIGN: CampaignData = {
  enabled: false,
  directions: 0,
  calls: 0,
  website: 0,
  saves: 0,
  spend: 0,
  note: '',
};

export const DEFAULT_NOVEMBER_REPORT: ReportData = {
  companyName: 'اسم الجهة / الشركة',
  companySubtitle: 'تقرير أداء الملف التجاري على جوجل',
  dateFrom: '1 نوفمبر 2026',
  dateTo: '30 نوفمبر 2026',
  dateFromIso: '2026-11-01',
  dateToIso: '2026-11-30',
  baselineLabel: 'خط الأساس (أكتوبر)',
  currentPeriodLabel: 'نوفمبر 2026',
  current: {
    directions: 123,
    calls: 65,
    website: 17,
    chat: 1,
  },
  baseline: {
    directions: 82,
    calls: 44,
    website: 10,
    chat: 0,
  },
  autoSumTotal: true,
  manualCurrentTotal: 206,
  manualBaselineTotal: 136,
  showMetricComparison: true,
  showDistribution: true,
  showInsight: true,
  insightText: '',
  agencyName: 'وكالة نقرة',
  campaign: { ...DEFAULT_CAMPAIGN },
};

export function sumMetrics(values: MetricValues): number {
  return (
    Math.max(0, Number(values.directions) || 0) +
    Math.max(0, Number(values.calls) || 0) +
    Math.max(0, Number(values.website) || 0) +
    Math.max(0, Number(values.chat) || 0)
  );
}

export function getTotals(data: ReportData) {
  const currentTotal = data.autoSumTotal
    ? sumMetrics(data.current)
    : Math.max(0, Number(data.manualCurrentTotal) || 0);
  const baselineTotal = data.autoSumTotal
    ? sumMetrics(data.baseline)
    : Math.max(0, Number(data.manualBaselineTotal) || 0);
  return { currentTotal, baselineTotal };
}

/** العضوي = الملف − الإعلان (لا يقل عن صفر) */
export function getOrganic(profile: number, ads: number): number {
  return Math.max(0, (Number(profile) || 0) - (Number(ads) || 0));
}

export interface DeltaInfo {
  diff: number;
  percent: number | null;
  direction: 'up' | 'down' | 'flat';
  formattedDiff: string;
  formattedPercent: string;
}

export function computeDelta(current: number, baseline: number): DeltaInfo {
  const diff = current - baseline;
  const direction: 'up' | 'down' | 'flat' =
    diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';

  const formattedDiff = diff > 0 ? `+${diff.toLocaleString('en-US')}` : diff.toLocaleString('en-US');

  if (baseline === 0) {
    if (current > 0) {
      return {
        diff,
        percent: null,
        direction: 'up',
        formattedDiff,
        formattedPercent: 'نمو جديد',
      };
    }
    return {
      diff: 0,
      percent: 0,
      direction: 'flat',
      formattedDiff: '0',
      formattedPercent: '0%',
    };
  }

  const rawPercent = ((current - baseline) / baseline) * 100;
  const rounded = Math.round(rawPercent * 10) / 10;
  const absFormatted = Number.isInteger(rounded)
    ? `${Math.abs(rounded)}%`
    : `${Math.abs(rounded).toFixed(1)}%`;
  const formattedPercent = diff > 0 ? `+${absFormatted}` : diff < 0 ? `-${absFormatted}` : '0%';

  return {
    diff,
    percent: rounded,
    direction,
    formattedDiff,
    formattedPercent,
  };
}

/** صياغة ملخص سريع من الأرقام (نمو، قنوات، إعلان) */
export function generateSmartInsight(data: ReportData): string {
  const { currentTotal, baselineTotal } = getTotals(data);
  const totalDelta = computeDelta(currentTotal, baselineTotal);

  const channelLabels: Record<MetricKey, string> = {
    directions: 'الاتجاهات',
    calls: 'المكالمات',
    website: 'زيارات الموقع',
    chat: 'المحادثات',
  };

  type Ranked = {
    key: MetricKey;
    label: string;
    current: number;
    baseline: number;
    delta: DeltaInfo;
  };

  const ranked: Ranked[] = (Object.keys(channelLabels) as MetricKey[]).map((key) => {
    const current = Math.max(0, Number(data.current[key]) || 0);
    const baseline = Math.max(0, Number(data.baseline[key]) || 0);
    return {
      key,
      label: channelLabels[key],
      current,
      baseline,
      delta: computeDelta(current, baseline),
    };
  });

  const growing = ranked
    .filter((c) => c.delta.direction === 'up' && c.current > 0)
    .sort(
      (a, b) =>
        (b.delta.percent ?? 999) - (a.delta.percent ?? 999) || b.delta.diff - a.delta.diff
    );

  const declining = ranked
    .filter((c) => c.delta.direction === 'down')
    .sort((a, b) => a.delta.diff - b.delta.diff);

  const parts: string[] = [];

  if (totalDelta.direction === 'up' && baselineTotal > 0) {
    parts.push(
      `ارتفاع إجمالي التفاعلات بنسبة ${totalDelta.formattedPercent.replace('+', '')} مقارنة بنقطة البدء (${totalDelta.formattedDiff} تفاعل).`
    );
  } else if (totalDelta.direction === 'up' && baselineTotal === 0 && currentTotal > 0) {
    parts.push(`بداية قوية بإجمالي ${currentTotal.toLocaleString('en-US')} تفاعلًا خلال الفترة.`);
  } else if (totalDelta.direction === 'down') {
    parts.push(
      `انخفاض إجمالي التفاعلات بنسبة ${totalDelta.formattedPercent.replace('-', '')} مقارنة بنقطة البدء.`
    );
  } else if (currentTotal > 0) {
    parts.push(`استقرار في إجمالي التفاعلات عند ${currentTotal.toLocaleString('en-US')} تفاعلًا.`);
  }

  if (growing.length > 0) {
    const top = growing.slice(0, 2);
    if (top.length === 1) {
      const t = top[0];
      if (t.baseline === 0) {
        parts.push(`ظهور ${t.label} كقناة جديدة بـ ${t.current.toLocaleString('en-US')} تفاعل.`);
      } else {
        parts.push(
          `أبرز نمو في ${t.label} (${t.delta.formattedPercent}، ${t.delta.formattedDiff} عن البداية).`
        );
      }
    } else {
      const names = top.map((t) => t.label).join(' و');
      parts.push(`أبرز النمو في ${names}.`);
    }
  }

  if (declining.length > 0 && declining[0].delta.diff <= -3) {
    const d = declining[0];
    parts.push(`يُلاحظ تراجع في ${d.label} (${d.delta.formattedDiff}).`);
  }

  const camp = data.campaign;
  if (camp?.enabled) {
    const adsCalls = Math.max(0, Number(camp.calls) || 0);
    const profileCalls = Math.max(0, Number(data.current.calls) || 0);
    const adsDir = Math.max(0, Number(camp.directions) || 0);
    const profileDir = Math.max(0, Number(data.current.directions) || 0);

    if (adsCalls > 0 && profileCalls > 0) {
      const pct = Math.round((adsCalls / profileCalls) * 100);
      if (pct >= 40) {
        parts.push(`الإعلان ساهم بنحو ${pct}% من المكالمات.`);
      }
    } else if (adsDir > 0 && profileDir > 0) {
      const pct = Math.round((adsDir / profileDir) * 100);
      if (pct >= 40) {
        parts.push(`الإعلان ساهم بنحو ${pct}% من الاتجاهات.`);
      }
    }

    if (camp.spend > 0 && (adsCalls > 0 || adsDir > 0)) {
      const actions = adsCalls + adsDir;
      if (actions > 0) {
        const cpa = camp.spend / actions;
        parts.push(
          `متوسط التكلفة لكل إجراء من الإعلان حوالي ${cpa.toLocaleString('en-US', {
            maximumFractionDigits: 1,
          })} ر.س.`
        );
      }
    }
  }

  if (parts.length === 0) {
    return 'تم رصد أداء الملف التجاري خلال الفترة المحددة.';
  }

  return parts.slice(0, 2).join(' ');
}
