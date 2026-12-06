import { useMemo } from 'react';
import type {
  AppSettings,
  Language,
  WeatherAnomaly,
  WeatherStation,
} from '../types/weather';
import { TRANSLATIONS } from '../i18n/translations';
import { formatRain, formatTemp, formatTempDelta } from '../utils/formatters';
import { TrendChartCard } from './TrendChartCard';
import { MalaysiaMapCard } from './MalaysiaMapCard';
import { TopStationsRankingCard } from './TopStationsRankingCard';
import { GeminiInsightCard } from './GeminiInsightCard';

interface HomeDashboardViewProps {
  stations: WeatherStation[];
  selectedStation: WeatherStation;
  onSelectStation: (code: string) => void;
  anomalies: WeatherAnomaly[];
  language: Language;
  settings: AppSettings;
  onOpenExplorer: () => void;
  onOpenDetail: (code?: string) => void;
  onOpenAnomalies: () => void;
}

export function HomeDashboardView({
  stations,
  selectedStation,
  onSelectStation,
  anomalies,
  language,
  settings,
  onOpenExplorer,
  onOpenDetail,
  onOpenAnomalies,
}: HomeDashboardViewProps) {
  const t = TRANSLATIONS[language];

  const nationalKpis = useMemo(() => {
    const count = stations.length;
    const meanTemp =
      stations.reduce((s, st) => s + st.nov2026MeanTempC, 0) / count;
    const meanRain =
      stations.reduce((s, st) => s + st.nov2026RainfallMm, 0) / count;
    const meanDays = Math.round(
      stations.reduce((s, st) => s + st.nov2026RainyDays, 0) / count
    );
    const meanRh =
      stations.reduce((s, st) => s + st.nov2026HumidityPct, 0) / count;

    return {
      meanTemp: Math.round(meanTemp * 10) / 10,
      meanRain: Math.round(meanRain * 10) / 10,
      meanDays,
      meanRh: Math.round(meanRh * 10) / 10,
      filteredAnomalies: anomalies.filter(
        (a) => Math.abs(a.zScore) >= settings.zThreshold
      ).length,
    };
  }, [stations, anomalies, settings.zThreshold]);

  return (
    <div className="flex flex-col gap-6">
      {/* Section 1: National KPI Cards */}
      <section
        aria-label="National KPI summary"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch"
      >
        {/* KPI 1: National Mean Temperature */}
        <article className="h-full rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {t.kpi_temp}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Nov 2026 • MYT
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-secondary-container/20 text-light-secondary dark:text-dark-secondary">
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                thermostat
              </span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {formatTemp(nationalKpis.meanTemp, settings)}
            </p>
            <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
              {formatTempDelta(0.15, settings)} YoY
            </span>
          </div>
        </article>

        {/* KPI 2: National Monthly Rainfall */}
        <article className="h-full rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {t.kpi_rain}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                NE Monsoon Onset
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary">
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                rainy
              </span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {formatRain(nationalKpis.meanRain, settings)}
            </p>
            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary tabular-nums">
              +12.4% vs avg
            </span>
          </div>
        </article>

        {/* KPI 3: Rainy Days Count */}
        <article className="h-full rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {t.kpi_days}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {stations.length} Stations Mean
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-tertiary/10 dark:bg-dark-tertiary/15 text-light-tertiary dark:text-dark-tertiary">
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                calendar_today
              </span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {nationalKpis.meanDays} days
            </p>
            <span className="font-mono text-mono-sm text-light-tertiary dark:text-dark-tertiary tabular-nums">
              85.2% RH
            </span>
          </div>
        </article>

        {/* KPI 4: Anomalies */}
        <button
          type="button"
          onClick={onOpenAnomalies}
          className="text-left h-full rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-col justify-between gap-3 hover:border-light-error/50 transition-colors duration-state-change"
        >
          <header className="flex items-center justify-between gap-2 w-full">
            <div>
              <h2 className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {t.kpi_anomalies}
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                2021–2026 Scenarios
              </p>
            </div>
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-error-container text-light-error">
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                warning
              </span>
            </span>
          </header>
          <div className="flex items-baseline justify-between gap-2 w-full">
            <p className="font-headline text-display-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {nationalKpis.filteredAnomalies} events
            </p>
            <span className="font-mono text-mono-sm text-light-error dark:text-dark-error tabular-nums">
              WMKD 140 mm
            </span>
          </div>
        </button>
      </section>

      {/* Section 2: Primary Trend Chart (8 cols) + Malaysia Station Mini-Map (4 cols) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <TrendChartCard
          station={selectedStation}
          anomalies={anomalies}
          language={language}
          settings={settings}
          onSelectAnomaly={() => onOpenAnomalies()}
        />
        <MalaysiaMapCard
          stations={stations}
          selectedStation={selectedStation}
          onSelectStation={onSelectStation}
          onOpenExplorer={onOpenExplorer}
          onOpenDetail={() => onOpenDetail(selectedStation.code)}
          language={language}
          settings={settings}
        />
      </section>

      {/* Section 3: Top-5 Wettest / Hottest Stations + Gemini AI Insight */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <TopStationsRankingCard
          stations={stations}
          language={language}
          settings={settings}
          onSelectStation={(code) => {
            onSelectStation(code);
          }}
        />
        <GeminiInsightCard
          station={selectedStation}
          anomalies={anomalies}
          language={language}
        />
      </section>
    </div>
  );
}
