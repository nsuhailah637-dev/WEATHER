import { useMemo, useState } from 'react';
import type {
  AppSettings,
  Language,
  WeatherMetric,
  WeatherStation,
} from '../types/weather';
import { formatRain, formatTemp } from '../utils/formatters';

interface CompareViewProps {
  stations: WeatherStation[];
  compareCodes: string[];
  onToggleCompareCode: (code: string) => void;
  language: Language;
  settings: AppSettings;
}

const COMPARE_COLORS = ['#0369A1', '#C2410C', '#00564F'];

export function CompareView({
  stations,
  compareCodes,
  onToggleCompareCode,
  language,
  settings,
}: CompareViewProps) {
  const [metric, setMetric] = useState<WeatherMetric>('rainfall');

  const selectedStations = useMemo(
    () =>
      compareCodes
        .map((c) => stations.find((s) => s.code === c))
        .filter((s): s is WeatherStation => Boolean(s)),
    [stations, compareCodes]
  );

  // Sample 12 evenly spaced points across 2021-2026 for clean comparison lines
  const sampledIndices = useMemo(() => {
    const len = selectedStations[0]?.monthlyStats.length ?? 0;
    const indices: number[] = [];
    for (let i = 0; i < len; i += 6) {
      indices.push(i);
    }
    if (len > 0 && indices[indices.length - 1] !== len - 1) {
      indices.push(len - 1);
    }
    return indices;
  }, [selectedStations]);

  const { minVal, maxVal } = useMemo(() => {
    if (metric === 'rainfall') return { minVal: 0, maxVal: 500 };
    if (metric === 'temp') return { minVal: 25, maxVal: 31 };
    if (metric === 'humidity') return { minVal: 70, maxVal: 96 };
    if (metric === 'wind') return { minVal: 5, maxVal: 22 };
    return { minVal: 20, maxVal: 180 };
  }, [metric]);

  const getValue = (
    obs: WeatherStation['monthlyStats'][number],
    m: WeatherMetric
  ) => {
    if (m === 'rainfall') return obs.rainfallMm;
    if (m === 'temp') return obs.meanTempC;
    if (m === 'humidity') return obs.humidityPct;
    if (m === 'wind') return obs.windKmh;
    return obs.apiIndex;
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Station Selection Chips */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {language === 'bm'
                ? 'Pilih Sehingga 3 Stesen untuk Perbandingan'
                : 'Select Up to 3 Stations to Compare'}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {selectedStations.length} / 3 selected
            </p>
          </div>
          <div className="inline-flex flex-wrap gap-1 p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            {(
              ['rainfall', 'temp', 'humidity', 'wind', 'api'] as WeatherMetric[]
            ).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMetric(m)}
                className={`px-3 py-1 rounded-sm font-label text-label-md capitalize transition-colors ${
                  metric === m
                    ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {m === 'api' ? 'API' : m}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {stations.map((s) => {
            const activeIdx = compareCodes.indexOf(s.code);
            const active = activeIdx !== -1;
            return (
              <button
                key={s.code}
                type="button"
                onClick={() => onToggleCompareCode(s.code)}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-label-md font-label transition-colors ${
                  active
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface bg-light-surface-container-low/60 dark:bg-dark-surface-container-low hover:bg-light-surface-container'
                }`}
                style={
                  active
                    ? { backgroundColor: COMPARE_COLORS[activeIdx % 3] }
                    : undefined
                }
              >
                <span className="font-mono">{s.code}</span>
                <span>{s.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Multi-Line Overlay Comparison Chart */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            2021–2026 Comparative Trajectory
          </h3>
          <div className="flex flex-wrap items-center gap-4">
            {selectedStations.map((s, idx) => (
              <span key={s.code} className="inline-flex items-center gap-2">
                <span
                  className="w-3 h-1 rounded-full"
                  style={{ backgroundColor: COMPARE_COLORS[idx % 3] }}
                />
                <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface">
                  {s.code} ({s.name})
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-lg bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/80 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 p-4">
          <svg viewBox="0 0 760 240" className="w-full h-60 overflow-visible">
            {[0, 0.33, 0.66, 1].map((tRatio, i) => {
              const val = minVal + tRatio * (maxVal - minVal);
              const y = 200 - tRatio * 170;
              return (
                <g key={i}>
                  <line
                    x1="48"
                    y1={y}
                    x2="730"
                    y2={y}
                    stroke="#C0C7D1"
                    strokeOpacity="0.45"
                    strokeDasharray={i === 0 ? undefined : '3 3'}
                  />
                  <text
                    x="40"
                    y={y + 4}
                    textAnchor="end"
                    fill="currentColor"
                    className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                    fontSize="10"
                    fontFamily="Red Hat Mono"
                  >
                    {val.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {selectedStations.map((station, sIdx) => {
              const pts = sampledIndices
                .map((mIdx, pIdx) => {
                  const obs = station.monthlyStats[mIdx];
                  if (!obs) return null;
                  const x =
                    56 +
                    (pIdx / Math.max(1, sampledIndices.length - 1)) * 660;
                  const val = getValue(obs, metric);
                  const norm = Math.min(
                    1,
                    Math.max(0, (val - minVal) / (maxVal - minVal))
                  );
                  const y = 200 - norm * 170;
                  return `${x.toFixed(1)},${y.toFixed(1)}`;
                })
                .filter(Boolean)
                .join(' ');

              return (
                <polyline
                  key={station.code}
                  fill="none"
                  stroke={COMPARE_COLORS[sIdx % 3]}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={pts}
                />
              );
            })}

            {sampledIndices.map((mIdx, pIdx) => {
              const obs = selectedStations[0]?.monthlyStats[mIdx];
              if (!obs || pIdx % 2 !== 0) return null;
              const x =
                56 + (pIdx / Math.max(1, sampledIndices.length - 1)) * 660;
              return (
                <text
                  key={obs.ym}
                  x={x}
                  y="224"
                  textAnchor="middle"
                  fill="currentColor"
                  className="text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  fontSize="10"
                  fontFamily="Red Hat Mono"
                >
                  {obs.label}
                </text>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Comparative Summary Table */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low/70 dark:bg-dark-surface-container-high/70 border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Station
              </th>
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Nov Rainfall
              </th>
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Mean Temp
              </th>
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Warming Slope
              </th>
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Humidity
              </th>
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                API
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/30 dark:divide-dark-outline-variant/30">
            {selectedStations.map((s, idx) => (
              <tr key={s.code}>
                <td className="px-4 py-3">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-full mr-2"
                    style={{ backgroundColor: COMPARE_COLORS[idx % 3] }}
                  />
                  <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                    {s.code}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface ml-2">
                    {s.name}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono text-mono-md tabular-nums text-light-primary dark:text-dark-primary">
                  {formatRain(s.nov2026RainfallMm, settings)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {formatTemp(s.nov2026MeanTempC, settings)}
                </td>
                <td className="px-4 py-3 text-right font-mono text-mono-md tabular-nums text-light-secondary dark:text-dark-secondary">
                  +{s.slopePerDecadeC.toFixed(2)} °C/dec
                </td>
                <td className="px-4 py-3 text-right font-mono text-mono-md tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {s.nov2026HumidityPct}%
                </td>
                <td className="px-4 py-3 text-right font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {s.nov2026Api}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
