import type {
  AppSettings,
  Language,
  WeatherAnomaly,
  WeatherStation,
} from '../types/weather';
import { formatRain, formatTemp } from '../utils/formatters';
import { TrendChartCard } from './TrendChartCard';
import { GeminiInsightCard } from './GeminiInsightCard';

interface StationDetailViewProps {
  stations: WeatherStation[];
  station: WeatherStation;
  onSelectStation: (code: string) => void;
  anomalies: WeatherAnomaly[];
  language: Language;
  settings: AppSettings;
}

export function StationDetailView({
  stations,
  station,
  onSelectStation,
  anomalies,
  language,
  settings,
}: StationDetailViewProps) {
  const recentMonths = station.monthlyStats.slice(-12).reverse();

  return (
    <div className="flex flex-col gap-6">
      {/* Station Selector & Metadata Header */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-title-md px-2.5 py-1 rounded-sm bg-light-primary text-light-on-primary">
              {station.code}
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
              {station.name}
            </h2>
          </div>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {station.state} · {station.region} · {station.lat.toFixed(4)}°N,{' '}
            {station.lon.toFixed(4)}°E · Elevation {station.elevationM}m
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label
            htmlFor="station-switcher"
            className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
          >
            {language === 'bm' ? 'Tukar Stesen:' : 'Switch Station:'}
          </label>
          <select
            id="station-switcher"
            value={station.code}
            onChange={(e) => onSelectStation(e.target.value)}
            className="px-3 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-body text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
          >
            {stations.map((s) => (
              <option key={s.code} value={s.code}>
                {s.code} — {s.name} ({s.state})
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* 4 Station KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-outline-variant/40 dark:border-dark-outline-variant/50 p-4">
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Nov 2026 Mean / Max Temp
          </p>
          <p className="font-headline text-headline-md text-light-secondary dark:text-dark-secondary tabular-nums mt-1">
            {formatTemp(station.nov2026MeanTempC, settings)} /{' '}
            {formatTemp(station.nov2026MaxTempC, settings)}
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-outline-variant/40 dark:border-dark-outline-variant/50 p-4">
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Nov 2026 Rainfall
          </p>
          <p className="font-headline text-headline-md text-light-primary dark:text-dark-primary tabular-nums mt-1">
            {formatRain(station.nov2026RainfallMm, settings)} ({station.nov2026RainyDays} days)
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-outline-variant/40 dark:border-dark-outline-variant/50 p-4">
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Humidity & Wind
          </p>
          <p className="font-headline text-headline-md text-light-tertiary dark:text-dark-tertiary tabular-nums mt-1">
            {station.nov2026HumidityPct}% RH · {station.nov2026WindKmh} km/h
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-outline-variant/40 dark:border-dark-outline-variant/50 p-4">
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Air Pollutant Index (API)
          </p>
          <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
            {station.nov2026Api} ({station.nov2026Api <= 50 ? 'Good' : 'Moderate'})
          </p>
        </article>
      </section>

      {/* Station Chart + AI Insight */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <TrendChartCard
          station={station}
          anomalies={anomalies}
          language={language}
          settings={settings}
        />
        <div className="xl:col-span-4 flex flex-col">
          <GeminiInsightCard
            station={station}
            anomalies={anomalies}
            language={language}
          />
        </div>
      </section>

      {/* Recent 12 Months Observation Log */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col gap-4">
        <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          {language === 'bm'
            ? 'Rekod Bulanan Terkini (12 Bulan)'
            : 'Recent Monthly Observations (Last 12 Months)'}
        </h3>
        <div className="overflow-x-auto rounded-lg border border-light-outline-variant/40 dark:border-dark-outline-variant/40">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low/70 dark:bg-dark-surface-container-high/70 border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40">
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Month
                </th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Rainfall
                </th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Mean Temp
                </th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Max Temp
                </th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Humidity
                </th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Wind
                </th>
                <th className="px-4 py-2.5 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  API
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/30 dark:divide-dark-outline-variant/30">
              {recentMonths.map((m) => (
                <tr
                  key={m.ym}
                  className="hover:bg-light-surface-container-low/40 dark:hover:bg-dark-surface-container-high/40"
                >
                  <td className="px-4 py-2.5 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface">
                    {m.label}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                    {formatRain(m.rainfallMm, settings)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {formatTemp(m.meanTempC, settings)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums">
                    {formatTemp(m.maxTempC, settings)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {m.humidityPct}%
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {m.windKmh} km/h
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {m.apiIndex}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
