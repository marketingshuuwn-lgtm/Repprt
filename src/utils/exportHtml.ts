import {
  AspectRatio,
  METRIC_THEMES,
  MetricKey,
  ReportData,
  computeDelta,
  getTotals,
} from '../types/report';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SVG_ICONS: Record<MetricKey, string> = {
  directions: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>`,
  calls: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  website: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
  chat: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>`,
};

export function generateStandaloneHtml(data: ReportData, aspectRatio: AspectRatio): string {
  const isSquare = aspectRatio === '1:1';
  const width = isSquare ? 680 : 600;
  const height = isSquare ? 680 : 800;
  const { currentTotal, baselineTotal } = getTotals(data);
  const totalDelta = computeDelta(currentTotal, baselineTotal);

  const maxCompare = Math.max(currentTotal, baselineTotal, 1);
  const baselineBarPct = Math.max(6, Math.round((baselineTotal / maxCompare) * 100));
  const currentBarPct = Math.max(6, Math.round((currentTotal / maxCompare) * 100));
  const fmt = (n: number) => Math.max(0, n).toLocaleString('en-US');

  const metricCardsHtml = METRIC_THEMES.map((theme) => {
    const val = Math.max(0, Number(data.current[theme.key]) || 0);
    const baseVal = Math.max(0, Number(data.baseline[theme.key]) || 0);
    const sharePct = currentTotal > 0 ? Math.round((val / currentTotal) * 1000) / 10 : 0;
    const delta = computeDelta(val, baseVal);
    const badgeClass =
      delta.direction === 'up'
        ? 'delta-up'
        : delta.direction === 'down'
        ? 'delta-down'
        : 'delta-flat';
    const footColor =
      delta.direction === 'up'
        ? '#047857'
        : delta.direction === 'down'
        ? '#b91c1c'
        : '#667068';

    return `
      <div class="metric-card">
        <div class="metric-accent" style="background:${theme.accent}"></div>
        <div class="metric-top">
          <div class="metric-icon" style="background:${theme.softBg};border-color:${theme.borderTint};color:${theme.accent}">
            ${SVG_ICONS[theme.key]}
          </div>
          <span class="share-pill" style="background:${theme.softBg};color:${theme.accentDark}">${sharePct}%</span>
        </div>
        <div class="metric-mid">
          <div class="metric-label">${escapeHtml(theme.label)}</div>
          <div class="metric-value-row">
            <span class="metric-value">${fmt(val)}</span>
            ${
              data.showMetricComparison
                ? `<span class="delta-chip ${badgeClass}">${escapeHtml(delta.formattedPercent)}</span>`
                : ''
            }
          </div>
        </div>
        <div class="metric-bottom">
          <div class="bar-track">
            <div class="bar-fill" style="width:${Math.max(val > 0 ? 4 : 0, Math.min(100, sharePct))}%;background:${theme.accent}"></div>
          </div>
          ${
            data.showMetricComparison
              ? `<div class="metric-foot">
                   <span>خط الأساس: ${fmt(baseVal)}</span>
                   <span style="color:${footColor};font-weight:500">${delta.diff === 0 ? 'بدون تغيير' : `${escapeHtml(delta.formattedDiff)} عن البداية`}</span>
                 </div>`
              : ''
          }
        </div>
      </div>`;
  }).join('');

  const distSegmentsHtml = METRIC_THEMES.map((theme) => {
    const val = Math.max(0, Number(data.current[theme.key]) || 0);
    if (val === 0 || currentTotal === 0) return '';
    const pct = Math.max((val / currentTotal) * 100, 1.5);
    return `<div style="width:${pct}%;background:${theme.accent};height:100%"></div>`;
  }).join('');

  const distLegendHtml = METRIC_THEMES.map(
    (theme) =>
      `<span class="legend-item"><i style="background:${theme.accent}"></i>${escapeHtml(theme.shortLabel)}</span>`
  ).join('');

  const totalPillClass =
    totalDelta.direction === 'down'
      ? 'hero-pill-down'
      : totalDelta.direction === 'flat'
      ? 'hero-pill-flat'
      : 'hero-pill-up';

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>تقرير ${escapeHtml(data.companyName)} — ${escapeHtml(data.agencyName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@200..700&display=swap" rel="stylesheet" />
  <style>
    /* يمكن استخدام الخط المحلي عند توفره:
    @font-face {
      font-family: 'Readex';
      src: url('assets/readex.woff2') format('woff2');
      font-weight: 100 900;
      font-style: normal;
      font-display: swap;
    } */
    :root {
      --paper: #fafbf7;
      --ink: #202e28;
      --green: #194c3c;
      --muted: #667068;
      --line: #dfe5dc;
      --lime: #d4ef9a;
      --soft: #eef2e9;
      --radius: 22px;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Readex Pro', 'Readex', system-ui, sans-serif;
      background: #e9eee4;
      color: var(--ink);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .card {
      width: ${width}px;
      height: ${height}px;
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: ${isSquare ? '20px 24px' : '24px 28px'};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      position: relative;
      overflow: hidden;
      box-shadow: 0 24px 60px -20px rgba(25, 76, 60, 0.18);
    }
    .top-bar {
      position: absolute;
      top: 0; left: 0; right: 0;
      height: 6px;
      background: linear-gradient(90deg, #194c3c 0%, #194c3c 65%, #d4ef9a 65%, #d4ef9a 100%);
    }
    .header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding-top: 4px; }
    .badge {
      display: inline-flex; align-items: center; gap: 6px;
      background: #fff; border: 1px solid var(--line); border-radius: 999px;
      padding: 3px 10px; font-size: 10.5px; font-weight: 500; color: var(--green);
      margin-bottom: 6px;
    }
    .company-name { font-size: ${isSquare ? '20px' : '24px'}; font-weight: 700; line-height: 1.3; }
    .company-sub { font-size: 11.5px; color: var(--muted); margin-top: 2px; }
    .date-box {
      background: #fff; border: 1px solid var(--line); border-radius: 16px;
      padding: ${isSquare ? '6px 14px' : '8px 14px'}; white-space: nowrap;
    }
    .date-label { font-size: 10px; color: var(--muted); text-align: left; margin-bottom: 2px; }
    .date-val { font-size: 11.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .hero {
      background: linear-gradient(135deg, #194c3c 0%, #143d30 62%, #1d5745 100%);
      border-radius: 20px; padding: ${isSquare ? '14px' : '20px'}; color: var(--paper);
      display: grid; grid-template-columns: 5fr 7fr; gap: 16px; align-items: center;
    }
    .hero-left { border-left: 1px solid rgba(255,255,255,0.15); padding-left: 16px; }
    .hero-kicker { display: flex; align-items: center; gap: 8px; font-size: 12px; color: rgba(238,242,233,0.9); }
    .hero-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--lime); }
    .hero-num-row { display: flex; align-items: baseline; gap: 8px; margin-top: 6px; }
    .hero-num { font-size: ${isSquare ? '40px' : '50px'}; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
    .hero-unit { font-size: 11.5px; color: rgba(212,239,154,0.9); }
    .hero-delta-row { display: flex; align-items: center; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
    .hero-pill { border-radius: 999px; padding: 2px 10px; font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums; }
    .hero-pill-up { background: var(--lime); color: var(--ink); }
    .hero-pill-down { background: #fee2e2; color: #991b1b; }
    .hero-pill-flat { background: rgba(255,255,255,0.16); color: #fff; }
    .hero-diff { font-size: 10.5px; color: rgba(238,242,233,0.8); font-variant-numeric: tabular-nums; }
    .compare-head { display: flex; justify-content: space-between; margin-bottom: 6px; font-size: 11px; }
    .compare-title { color: var(--lime); font-weight: 600; }
    .compare-sub { color: rgba(238,242,233,0.7); font-size: 10px; }
    .compare-box { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.1); border-radius: 16px; padding: ${isSquare ? '8px 12px' : '12px'}; }
    .compare-points { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
    .pt-label { font-size: 9.5px; color: rgba(238,242,233,0.75); }
    .pt-val { font-size: ${isSquare ? '16px' : '18px'}; font-weight: 700; font-variant-numeric: tabular-nums; }
    .pt-arrow { width: 24px; height: 24px; border-radius: 50%; background: rgba(255,255,255,0.12); color: var(--lime); display: flex; align-items: center; justify-content: center; font-size: 13px; }
    .cmp-bar-row { display: flex; align-items: center; gap: 8px; margin-top: 4px; font-size: 9.5px; }
    .cmp-bar-row span { width: 38px; }
    .cmp-track { flex: 1; height: 6px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; }
    .section-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .section-head h2 { font-size: 12px; font-weight: 600; }
    .section-head span { font-size: 10.5px; color: var(--muted); }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: ${isSquare ? '10px' : '14px'}; }
    .metric-card {
      background: #fff; border: 1px solid var(--line); border-radius: 18px;
      padding: ${isSquare ? '10px 14px' : '16px'}; position: relative; overflow: hidden;
      display: flex; flex-direction: column; justify-content: space-between;
    }
    .metric-accent { position: absolute; top: 0; left: 0; right: 0; height: 3px; }
    .metric-top { display: flex; justify-content: space-between; align-items: center; }
    .metric-icon {
      width: ${isSquare ? '32px' : '40px'}; height: ${isSquare ? '32px' : '40px'};
      border-radius: 12px; border: 1px solid transparent;
      display: flex; align-items: center; justify-content: center;
    }
    .share-pill { border-radius: 999px; padding: 2px 8px; font-size: 10.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .metric-mid { margin-top: ${isSquare ? '6px' : '12px'}; }
    .metric-label { font-size: 11.5px; color: var(--muted); font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .metric-value-row { display: flex; justify-content: space-between; align-items: baseline; margin-top: 2px; }
    .metric-value { font-size: ${isSquare ? '24px' : '30px'}; font-weight: 700; line-height: 1.2; font-variant-numeric: tabular-nums; }
    .delta-chip { border-radius: 6px; padding: 2px 6px; font-size: 10px; font-weight: 600; font-variant-numeric: tabular-nums; }
    .delta-up { background: #ecfdf5; color: #047857; }
    .delta-down { background: #fef2f2; color: #b91c1c; }
    .delta-flat { background: var(--soft); color: var(--muted); }
    .metric-bottom { margin-top: ${isSquare ? '6px' : '10px'}; }
    .bar-track { height: 6px; background: var(--soft); border-radius: 999px; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 999px; }
    .metric-foot { display: flex; justify-content: space-between; font-size: 10px; color: var(--muted); margin-top: 5px; font-variant-numeric: tabular-nums; }
    .dist-box { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: ${isSquare ? '8px 12px' : '10px 14px'}; }
    .dist-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; font-size: 10.5px; }
    .legend { display: flex; gap: 10px; flex-wrap: wrap; }
    .legend-item { display: inline-flex; align-items: center; gap: 4px; color: var(--muted); font-size: 10px; }
    .legend-item i { display: inline-block; width: 8px; height: 8px; border-radius: 50%; }
    .dist-bar { display: flex; height: 8px; border-radius: 999px; overflow: hidden; gap: 2px; background: var(--soft); }
    .insight {
      background: var(--soft); border: 1px solid var(--line); border-radius: 16px;
      padding: ${isSquare ? '6px 12px' : '10px 12px'}; display: flex; align-items: center; gap: 10px;
      font-size: 11.5px; font-weight: 500; margin-top: 8px;
    }
    .insight-badge { width: 24px; height: 24px; border-radius: 8px; background: var(--green); color: var(--lime); display: flex; align-items: center; justify-content: center; flex-shrink: 0; font-size: 12px; }
    .footer {
      border-top: 1px solid var(--line); padding-top: ${isSquare ? '8px' : '12px'};
      display: flex; justify-content: space-between; align-items: center;
    }
    .source { font-size: 10.5px; color: var(--muted); display: flex; align-items: center; gap: 6px; }
    .source-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); }
    .brand { display: flex; align-items: center; gap: 8px; }
    .brand-text { font-size: 11px; color: var(--muted); }
    .brand-text strong { font-size: 12px; color: var(--green); }
    @media print {
      body { background: #fff; padding: 0; }
      .card { box-shadow: none; }
    }
  </style>
</head>
<body>
  <article class="card">
    <div class="top-bar"></div>

    <header class="header">
      <div>
        <div class="badge">إحصائيات الملف التجاري في جوجل</div>
        <h1 class="company-name">${escapeHtml(data.companyName || 'اسم الجهة / الشركة')}</h1>
        ${data.companySubtitle ? `<p class="company-sub">${escapeHtml(data.companySubtitle)}</p>` : ''}
      </div>
      <div class="date-box">
        <div class="date-label">فترة التقرير</div>
        <div class="date-val">${escapeHtml(data.dateFrom)} — ${escapeHtml(data.dateTo)}</div>
      </div>
    </header>

    <section class="hero">
      <div class="hero-left">
        <div class="hero-kicker"><span class="hero-dot"></span><span>كلّ التفاعلات</span></div>
        <div class="hero-num-row">
          <span class="hero-num">${fmt(currentTotal)}</span>
          <span class="hero-unit">تفاعل</span>
        </div>
        <div class="hero-delta-row">
          <span class="hero-pill ${totalPillClass}">${escapeHtml(totalDelta.formattedPercent)}</span>
          <span class="hero-diff">(${escapeHtml(totalDelta.formattedDiff)} تفاعل)</span>
        </div>
      </div>

      <div>
        <div class="compare-head">
          <span class="compare-title">وين كنا ← فين صرنا</span>
          <span class="compare-sub">مقارنة بنقطة البدء</span>
        </div>
        <div class="compare-box">
          <div class="compare-points">
            <div>
              <div class="pt-label">${escapeHtml(data.baselineLabel)}</div>
              <div class="pt-val" style="color:rgba(255,255,255,0.88)">${fmt(baselineTotal)}</div>
            </div>
            <div class="pt-arrow">←</div>
            <div style="text-align:left">
              <div class="pt-label" style="color:rgba(212,239,154,0.9)">${escapeHtml(data.currentPeriodLabel)}</div>
              <div class="pt-val" style="color:#d4ef9a">${fmt(currentTotal)}</div>
            </div>
          </div>
          <div class="cmp-bar-row">
            <span style="color:rgba(238,242,233,0.65)">البداية</span>
            <div class="cmp-track"><div style="width:${baselineBarPct}%;height:100%;background:rgba(255,255,255,0.45);border-radius:999px"></div></div>
          </div>
          <div class="cmp-bar-row">
            <span style="color:#d4ef9a;font-weight:500">الآن</span>
            <div class="cmp-track"><div style="width:${currentBarPct}%;height:100%;background:#d4ef9a;border-radius:999px"></div></div>
          </div>
        </div>
      </div>
    </section>

    <section>
      <div class="section-head">
        <h2>توزيع التفاعلات حسب الإجراء</h2>
        <span>4 قنوات تفاعل رئيسية</span>
      </div>
      <div class="grid">
        ${metricCardsHtml}
      </div>
    </section>

    ${
      data.showDistribution || (data.showInsight && data.insightText.trim())
        ? `<section>
            ${
              data.showDistribution
                ? `<div class="dist-box">
                     <div class="dist-head">
                       <strong>الحصة النسبية لكل قناة</strong>
                       <div class="legend">${distLegendHtml}</div>
                     </div>
                     <div class="dist-bar">${distSegmentsHtml}</div>
                   </div>`
                : ''
            }
            ${
              data.showInsight && data.insightText.trim()
                ? `<div class="insight">
                     <div class="insight-badge">✦</div>
                     <span>${escapeHtml(data.insightText)}</span>
                   </div>`
                : ''
            }
          </section>`
        : ''
    }

    <footer class="footer">
      <div class="source"><span class="source-dot"></span><span>المصدر: إحصائيات الملف التجاري — جوجل</span></div>
      <div class="brand">
        <span class="brand-text">بواسطة: <strong>${escapeHtml(data.agencyName || 'وكالة نقرة')}</strong></span>
        <svg width="26" height="26" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="36" height="36" rx="10" fill="#194c3c"/>
          <circle cx="14.5" cy="14.5" r="4.5" fill="#d4ef9a" opacity="0.28"/>
          <circle cx="14.5" cy="14.5" r="2.2" fill="#d4ef9a"/>
          <path d="M15.5 15.5L25.5 19.3L21.3 21.1L19.5 25.3L15.5 15.5Z" fill="#fafbf7" stroke="#fafbf7" stroke-width="1.2" stroke-linejoin="round"/>
        </svg>
      </div>
    </footer>
  </article>
</body>
</html>`;
}
