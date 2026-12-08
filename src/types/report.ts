export type AspectRatio = '3:4' | '1:1';

export type MetricKey = 'directions' | 'calls' | 'website' | 'chat';

export interface MetricValues {
  directions: number;
  calls: number;
  website: number;
  chat: number;
}

export interface ReportData {
  companyName: string;
  companySubtitle: string;
  dateFrom: string;
  dateTo: string;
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

export const DEFAULT_NOVEMBER_REPORT: ReportData = {
  companyName: 'اسم الجهة / الشركة',
  companySubtitle: 'تقرير أداء الملف التجاري على جوجل',
  dateFrom: '1 نوفمبر 2026',
  dateTo: '30 نوفمبر 2026',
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
  insightText: 'ارتفاع ملحوظ في طلبات الاتجاهات والمكالمات المباشرة مقارنة بنقطة البدء.',
  agencyName: 'وكالة نقرة',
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
  const absFormatted = Number.isInteger(rounded) ? `${Math.abs(rounded)}%` : `${Math.abs(rounded).toFixed(1)}%`;
  const formattedPercent = diff > 0 ? `+${absFormatted}` : diff < 0 ? `-${absFormatted}` : '0%';

  return {
    diff,
    percent: rounded,
    direction,
    formattedDiff,
    formattedPercent,
  };
}
