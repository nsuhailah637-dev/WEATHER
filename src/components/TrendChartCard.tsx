import { useMemo, useState } from 'react';
import type {
  AppSettings,
  Granularity,
  Language,
  WeatherAnomaly,
  WeatherMetric,
  WeatherStation,
} from '../types/weather';
import { TRANSLATIONS } from '../i18n/translations';
import { formatRain, formatTemp } from '../utils/formatters';

interface TrendChartCardProps {
  station: WeatherStation;
  anomalies: WeatherAnomaly[];
  language: Language;
  settings: AppSettings;
  onSelectAnomaly?: (anomaly: WeatherAnomaly) => void;
}

interface ChartPoint {
  key: string;
  label: string;
  primaryValue: number;
  baselineValue: number;
  tempC: number;
  rainMm: number;
  x: number;
  barY: number;
  barH: number;
  tempY: number;
  baselineY: number;
  anomaly?: WeatherAnomaly;
}

export function TrendChartCard({
  station,
  anomalies,
  language,
  settings,
  onSelectAnomaly,
}: TrendChartCardProps) {
  const t = TRANSLATIONS[language];
  const [granularity, setGranularity] = useState<Granularity>('monthly');
  const [metric, setMetric] = useState<WeatherMetric>('rainfall');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const stationAnomalies = useMemo(
    () => anomalies.filter((a) => a.stationCode === station.code),
    [anomalies, station.code]
  );

  // Aggregate data according to granularity
  const series = useMemo(() => {
    const obs = station.monthlyStats;
    if (granularity === 'yearly') {
      const byYear = new Map<number, typeof obs>();
      obs.forEach((m) => {
        const list = byYear.get(m.year) ?? [];
        list.push(m);
        byYear.set(m.year, list);
      });
      return Array.from(byYear.entries()).map(([year, items]) => {
        const count = items.length;
        return {
          key: String(year),
          label: String(year),
          rainfallMm:
            Math.round(
              (items.reduce((s, i) => s + i.rainfallMm, 0) / count) * 10
            ) / 10,
          baselineRainMm:
            Math.round(
              (items.reduce((s, i) => s + i.baselineRainMm, 0) / count) * 10
            ) / 10,
          meanTempC:
            Math.round(
              (items.reduce((s, i) => s + i.meanTempC, 0) / count) * 10
            ) / 10,
          baselineTempC:
            Math.round(
              (items.reduce((s, i) => s + i.baselineTempC, 0) / count) * 10
            ) / 10,
          humidityPct:
            Math.round(
              (items.reduce((s, i) => s + i.humidityPct, 0) / count) * 10
            ) / 10,
          windKmh:
            Math.round(
              (items.reduce((s, i) => s + i.windKmh, 0) / count) * 10
            ) / 10,
          apiIndex: Math.round(
            items.reduce((s, i) => s + i.apiIndex, 0) / count
          ),
          anomaly: stationAnomalies.find((a) => a.ym.startsWith(String(year))),
        };
      });
    }

    if (granularity === 'seasonal') {
      // Group into Monsoon seasons per year: NE (Nov-Mar), Inter-1 (Apr), SW (May-Sep), Inter-2 (Oct)
      const groups: Array<{
        key: string;
        label: string;
        items: typeof obs;
      }> = [];
      for (let y = 2021; y <= 2026; y++) {
        const yearObs = obs.filter((m) => m.year === y);
        const slices = [
          {
            suffix: 'NE',
            label: `NE ${y}`,
            items: yearObs.filter((m) => m.month <= 3),
          },
          {
            suffix: 'SW',
            label: `SW ${y}`,
            items: yearObs.filter((m) => m.month >= 5 && m.month <= 9),
          },
          {
            suffix: 'IM',
            label: `Inter ${y}`,
            items: yearObs.filter(
              (m) => m.month === 4 || m.month >= 10
            ),
          },
        ];
        slices.forEach((s) => {
          if (s.items.length > 0) {
            groups.push({ key: `${y}-${s.suffix}`, label: s.label, items: s.items });
          }
        });
      }
      return groups.map(({ key, label, items }) => {
        const count = items.length;
        const yms = new Set(items.map((i) => i.ym));
        return {
          key,
          label,
          rainfallMm:
            Math.round(
              (items.reduce((s, i) => s + i.rainfallMm, 0) / count) * 10
            ) / 10,
          baselineRainMm:
            Math.round(
              (items.reduce((s, i) => s + i.baselineRainMm, 0) / count) * 10
            ) / 10,
          meanTempC:
            Math.round(
              (items.reduce((s, i) => s + i.meanTempC, 0) / count) * 10
            ) / 10,
          baselineTempC:
            Math.round(
              (items.reduce((s, i) => s + i.baselineTempC, 0) / count) * 10
            ) / 10,
          humidityPct:
            Math.round(
              (items.reduce((s, i) => s + i.humidityPct, 0) / count) * 10
            ) / 10,
          windKmh:
            Math.round(
              (items.reduce((s, i) => s + i.windKmh, 0) / count) * 10
            ) / 10,
          apiIndex: Math.round(
            items.reduce((s, i) => s + i.apiIndex, 0) / count
          ),
          anomaly: stationAnomalies.find((a) => yms.has(a.ym)),
        };
      });
    }

    // Monthly: sample every 3rd month + any anomaly months + Nov 2026 so 24 crisp bars span 2021-2026 cleanly
    const sampled = obs.filter(
      (m, i) =>
        i % 3 === 0 ||
        m.ym === '2026-11' ||
        stationAnomalies.some((a) => a.ym === m.ym)
    );
    return sampled.slice(0, 26).map((m) => ({
      key: m.ym,
      label: m.label,
      rainfallMm: m.rainfallMm,
      baselineRainMm: m.baselineRainMm,
      meanTempC: m.meanTempC,
      baselineTempC: m.baselineTempC,
      humidityPct: m.humidityPct,
      windKmh: m.windKmh,
      apiIndex: m.apiIndex,
      anomaly: stationAnomalies.find((a) => a.ym === m.ym),
    }));
  }, [station, granularity, stationAnomalies]);

  // Compute chart coordinates inside viewBox 0 0 760 260
  const chartLeft = 48;
  const chartRight = 730;
  const chartTop = 36;
  const chartBottom = 220;
  const chartHeight = chartBottom - chartTop;
  const chartWidth = chartRight - chartLeft;

  const { maxVal, minVal, unitLabel, yTicks } = useMemo(() => {
    if (metric === 'rainfall') {
      return {
        minVal: 0,
        maxVal: 500,
        unitLabel: 'mm',
        yTicks: [500, 350, 200, 0],
      };
    }
    if (metric === 'temp') {
      return {
        minVal: 24,
        maxVal: 32,
        unitLabel: '°C',
        yTicks: [32, 30, 28, 24],
      };
    }
    if (metric === 'humidity') {
      return {
        minVal: 65,
        maxVal: 98,
        unitLabel: '%',
        yTicks: [98, 88, 78, 65],
      };
    }
    if (metric === 'wind') {
      return {
        minVal: 0,
        maxVal: 24,
        unitLabel: 'km/h',
        yTicks: [24, 16, 8, 0],
      };
    }
    return {
      minVal: 0,
      maxVal: 180,
      unitLabel: 'API',
      yTicks: [180, 120, 60, 0],
    };
  }, [metric]);

  const points: ChartPoint[] = useMemo(() => {
    const count = Math.max(1, series.length);
    const step = chartWidth / count;

    return series.map((item, idx) => {
      const x = chartLeft + idx * step + step / 2;

      let primaryValue = item.rainfallMm;
      let baselineValue = item.baselineRainMm;
      if (metric === 'temp') {
        primaryValue = item.meanTempC;
        baselineValue = item.baselineTempC;
      } else if (metric === 'humidity') {
        primaryValue = item.humidityPct;
        baselineValue = 84;
      } else if (metric === 'wind') {
        primaryValue = item.windKmh;
        baselineValue = 12;
      } else if (metric === 'api') {
        primaryValue = item.apiIndex;
        baselineValue = 50;
      }

      const normPrimary = Math.min(
        1,
        Math.max(0.04, (primaryValue - minVal) / (maxVal - minVal))
      );
      const normBaseline = Math.min(
        1,
        Math.max(0.04, (baselineValue - minVal) / (maxVal - minVal))
      );

      const barH = normPrimary * chartHeight;
      const barY = chartBottom - barH;
      const baselineY = chartBottom - normBaseline * chartHeight;

      // Secondary temperature overlay line (25°C - 30°C mapped inside chart)
      const normTemp = Math.min(1, Math.max(0.05, (item.meanTempC - 25) / 5.5));
      const tempY = chartBottom - normTemp * (chartHeight * 0.85) - 10;

      return {
        key: item.key,
        label: item.label,
        primaryValue,
        baselineValue,
        tempC: item.meanTempC,
        rainMm: item.rainfallMm,
        x,
        barY,
        barH,
        tempY,
        baselineY,
        anomaly: item.anomaly,
      };
    });
  }, [series, metric, minVal, maxVal, chartHeight, chartWidth]);

  const barWidth = Math.max(10, Math.min(28, (chartWidth / Math.max(1, points.length)) * 0.62));
  const baselinePolyline = points.map((p) => `${p.x.toFixed(1)},${p.baselineY.toFixed(1)}`).join(' ');
  const tempPolyline = points.map((p) => `${p.x.toFixed(1)},${p.tempY.toFixed(1)}`).join(' ');

  const barColor =
    metric === 'temp'
      ? '#C2410C'
      : metric === 'humidity'
        ? '#00564F'
        : metric === 'wind'
          ? '#00507D'
          : metric === 'api'
            ? '#AC3400'
            : '#0369A1';

  const hoveredPoint = hoveredIdx !== null ? points[hoveredIdx] : null;

  const metricTabs: Array<{ id: WeatherMetric; icon: string; label: string }> = [
    { id: 'rainfall', icon: 'rainy', label: t.metric_rainfall },
    { id: 'temp', icon: 'thermostat', label: t.metric_temp },
    { id: 'humidity', icon: 'humidity_percentage', label: t.metric_humidity },
    { id: 'wind', icon: 'air', label: t.metric_wind },
    { id: 'api', icon: 'masks', label: t.metric_api },
  ];

  const granularityTabs: Array<{ id: Granularity; label: string }> = [
    { id: 'monthly', label: t.gran_monthly },
    { id: 'seasonal', label: t.gran_seasonal },
    { id: 'yearly', label: t.gran_yearly },
  ];

  return (
    <article className="xl:col-span-8 rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col justify-between gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
            {t.chart_title}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Station:{' '}
            <span className="font-mono text-light-primary dark:text-dark-primary">
              {station.code} ({station.name})
            </span>{' '}
            • Linear slope:{' '}
            <span className="font-mono text-light-secondary dark:text-dark-secondary tabular-nums">
              +{station.slopePerDecadeC.toFixed(2)} °C/decade (R²={station.rSquared.toFixed(2)})
            </span>
          </p>
        </div>

        {/* Granularity Selector */}
        <div
          role="tablist"
          aria-label="Aggregation granularity"
          className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50"
        >
          {granularityTabs.map((tab) => {
            const active = granularity === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setGranularity(tab.id)}
                className={`px-3 py-1 rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span className="font-label text-label-md">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Metric Switcher & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Weather metrics"
          className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50"
        >
          {metricTabs.map((tab) => {
            const active = metric === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMetric(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span
                  className="material-symbols-outlined text-body-md"
                  aria-hidden="true"
                >
                  {tab.icon}
                </span>
                <span className="font-label text-label-md">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-3 h-3 rounded-sm"
              style={{ backgroundColor: barColor }}
            />
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {metric === 'rainfall'
                ? 'Rainfall'
                : metric === 'temp'
                  ? 'Temperature'
                  : metric === 'humidity'
                    ? 'Humidity'
                    : metric === 'wind'
                      ? 'Wind'
                      : 'API Index'}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-temperature-accent" />
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Mean Temp
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-baseline-neutral" />
            <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              2020–2025 Baseline
            </span>
          </span>
        </div>
      </div>

      {/* Interactive SVG Trend Chart */}
      <div className="relative rounded-lg bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/80 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 p-4">
        {hoveredPoint && (
          <div className="absolute top-3 right-4 z-10 px-3 py-2 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-highest border border-light-outline-variant/60 dark:border-dark-outline-variant/60 shadow-sm pointer-events-none">
            <p className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
              {hoveredPoint.label} • {station.code}
            </p>
            <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {metric === 'rainfall'
                ? `Rainfall: ${formatRain(hoveredPoint.rainMm, settings)}`
                : metric === 'temp'
                  ? `Mean Temp: ${formatTemp(hoveredPoint.tempC, settings)}`
                  : `${metric.toUpperCase()}: ${hoveredPoint.primaryValue} ${unitLabel}`}{' '}
              • Mean Temp: {formatTemp(hoveredPoint.tempC, settings)}
            </p>
            {hoveredPoint.anomaly && (
              <p className="font-label text-label-sm text-light-error dark:text-dark-error">
                Anomaly: {hoveredPoint.anomaly.valueDisplay} (z=+{hoveredPoint.anomaly.zScore}σ)
              </p>
            )}
          </div>
        )}

        <svg
          viewBox="0 0 760 260"
          className="w-full h-64 overflow-visible"
          role="img"
          aria-label={`Weather trend chart for ${station.code} 2021 to 2026`}
        >
          {/* Monsoon Season Bands */}
          <rect
            x="48"
            y="20"
            width="102"
            height="200"
            fill="#0369A1"
            fillOpacity="0.06"
            rx="4"
          />
          <text
            x="99"
            y="32"
            textAnchor="middle"
            fill="#00507D"
            fontSize="10"
            fontFamily="Instrument Sans"
            fontWeight="600"
          >
            NE Monsoon
          </text>

          <rect
            x="275"
            y="20"
            width="135"
            height="200"
            fill="#C2410C"
            fillOpacity="0.05"
            rx="4"
          />
          <text
            x="342"
            y="32"
            textAnchor="middle"
            fill="#AC3400"
            fontSize="10"
            fontFamily="Instrument Sans"
            fontWeight="600"
          >
            SW Monsoon
          </text>

          <rect
            x="555"
            y="20"
            width="115"
            height="200"
            fill="#0369A1"
            fillOpacity="0.06"
            rx="4"
          />
          <text
            x="612"
            y="32"
            textAnchor="middle"
            fill="#00507D"
            fontSize="10"
            fontFamily="Instrument Sans"
            fontWeight="600"
          >
            NE Monsoon
          </text>

          {/* Horizontal Grid Lines & Y-Axis Labels */}
          {yTicks.map((tick, idx) => {
            const norm = (tick - minVal) / (maxVal - minVal);
            const y = chartBottom - norm * chartHeight;
            return (
              <g key={tick}>
                <line
                  x1={chartLeft}
                  y1={y}
                  x2={chartRight}
                  y2={y}
                  stroke={idx === yTicks.length - 1 ? '#707881' : '#C0C7D1'}
                  strokeOpacity={idx === yTicks.length - 1 ? 0.6 : 0.45}
                  strokeDasharray={idx === yTicks.length - 1 ? undefined : '3 3'}
                />
                <text
                  x={chartLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="currentColor"
                  className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  fontSize="10"
                  fontFamily="Red Hat Mono"
                >
                  {idx === yTicks.length - 1 ? `${tick} ${unitLabel}` : tick}
                </text>
              </g>
            );
          })}

          {/* Primary Bars */}
          {points.map((p, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <g
                key={p.key}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => p.anomaly && onSelectAnomaly?.(p.anomaly)}
              >
                <rect
                  x={p.x - barWidth / 2}
                  y={p.barY}
                  width={barWidth}
                  height={p.barH}
                  rx="3"
                  fill={barColor}
                  fillOpacity={isHovered ? 0.96 : 0.76}
                />
              </g>
            );
          })}

          {/* Climatological Baseline (Grey Dashed) */}
          <polyline
            fill="none"
            stroke="#64748B"
            strokeWidth="2"
            strokeDasharray="5 4"
            points={baselinePolyline}
            className="pointer-events-none"
          />

          {/* Mean Temperature Trend Line (Orange) */}
          <polyline
            fill="none"
            stroke="#C2410C"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={tempPolyline}
            className="pointer-events-none"
          />

          {/* Anomaly Markers */}
          {points
            .filter((p) => p.anomaly)
            .slice(0, 2)
            .map((p) => {
              const anom = p.anomaly!;
              const labelText = `${anom.stationCode} • ${anom.valueDisplay.split(' ')[0]} ${anom.valueDisplay.split(' ')[1] ?? ''}`.trim();
              const pillWidth = Math.max(115, labelText.length * 6.5 + 16);
              const pillX = p.x + pillWidth + 14 > chartRight ? p.x - pillWidth - 8 : p.x + 8;
              const pillY = Math.max(38, p.barY - 12);

              return (
                <g
                  key={anom.id}
                  className="cursor-pointer"
                  onClick={() => onSelectAnomaly?.(anom)}
                >
                  <circle
                    cx={p.x}
                    cy={p.barY}
                    r="6"
                    fill="#BA1A1A"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <g transform={`translate(${pillX}, ${pillY})`}>
                    <rect
                      x="0"
                      y="0"
                      width={pillWidth}
                      height="22"
                      rx="6"
                      fill="#FFDAD6"
                      stroke="#BA1A1A"
                      strokeOpacity="0.35"
                    />
                    <text
                      x="8"
                      y="14"
                      fill="#93000A"
                      fontSize="10"
                      fontFamily="Instrument Sans"
                      fontWeight="600"
                    >
                      {labelText} (z=+{anom.zScore}σ)
                    </text>
                  </g>
                </g>
              );
            })}

          {/* X-Axis Year Labels */}
          {[2021, 2022, 2023, 2024, 2025, 2026].map((year, idx) => {
            const x = chartLeft + 24 + idx * ((chartWidth - 48) / 5);
            return (
              <text
                key={year}
                x={x}
                y="242"
                textAnchor="middle"
                fill="currentColor"
                className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                fontSize="11"
                fontFamily="Red Hat Mono"
              >
                {year}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Attribution Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Period: 1 Jan 2021 – 30 Nov 2026 (MYT) • Pre-computed{' '}
          <span className="font-mono">monthlyStats</span>
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Source: Seeded Demo Data (12 MetMalaysia-profile stations)
        </span>
      </footer>
    </article>
  );
}
