import { useState } from 'react';
import type { Language, WeatherAnomaly, WeatherStation } from '../types/weather';
import { TRANSLATIONS } from '../i18n/translations';

interface GeminiInsightCardProps {
  station: WeatherStation;
  anomalies: WeatherAnomaly[];
  language: Language;
}

export function GeminiInsightCard({
  station,
  anomalies,
  language,
}: GeminiInsightCardProps) {
  const t = TRANSLATIONS[language];
  const [liveInsights, setLiveInsights] = useState<
    Record<string, { text: string; model: string }>
  >({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cacheKey = `${station.code}:${language}`;
  const liveEntry = liveInsights[cacheKey];
  const displayedText =
    liveEntry?.text ??
    (language === 'bm' ? station.cachedInsightBm : station.cachedInsightEn);

  const stationAnomalies = anomalies.filter(
    (a) => a.stationCode === station.code
  );

  async function handleGenerateInsight() {
    setLoading(true);
    setError(null);
    try {
      const avgRain =
        Math.round(
          (station.monthlyStats.reduce((s, m) => s + m.rainfallMm, 0) /
            station.monthlyStats.length) *
            10
        ) / 10;
      const avgTemp =
        Math.round(
          (station.monthlyStats.reduce((s, m) => s + m.meanTempC, 0) /
            station.monthlyStats.length) *
            10
        ) / 10;

      const summaryStats = {
        period: '2021-01 to 2026-11',
        slopePerDecadeC: station.slopePerDecadeC,
        rSquared: station.rSquared,
        multiYearMeanRainfallMm: avgRain,
        multiYearMeanTempC: avgTemp,
        nov2026RainfallMm: station.nov2026RainfallMm,
        nov2026MeanTempC: station.nov2026MeanTempC,
        nov2026MaxTempC: station.nov2026MaxTempC,
        nov2026Api: station.nov2026Api,
        notableAnomalies: stationAnomalies.map((a) => ({
          date: a.dateLabel,
          title: a.titleEn,
          value: a.valueDisplay,
          zScore: a.zScore,
        })),
      };

      const res = await fetch('/api/ai-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stationCode: station.code,
          stationName: station.name,
          region: station.region,
          language,
          summaryStats,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate AI insight.');
      }

      setLiveInsights((prev) => ({
        ...prev,
        [cacheKey]: { text: data.text, model: data.model || 'gemini-4-hydrogen' },
      }));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach Gemini AI service.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="xl:col-span-6 rounded-xl bg-light-surface-container-lowest/80 dark:bg-dark-surface-container/85 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col justify-between gap-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary">
            <span
              className="material-symbols-outlined text-title-lg"
              aria-hidden="true"
            >
              auto_awesome
            </span>
          </span>
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {t.ai_title}
            </h2>
            <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {liveEntry ? `${liveEntry.model} • Live` : 'gemini-4-hydrogen • Cached'} •{' '}
              {station.code} 2021–2026
            </p>
          </div>
        </div>
        <span className="font-label text-label-md px-2.5 py-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
          EN / BM Ready
        </span>
      </header>

      <div className="p-4 rounded-lg bg-light-surface-container-low/70 dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex flex-col gap-2">
        <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface text-pretty max-w-prose">
          {displayedText}
        </p>
        {error && (
          <p className="font-body text-body-sm text-light-error dark:text-dark-error">
            {error}
          </p>
        )}
        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {language === 'bm'
            ? 'Penafian: Ringkasan dijana daripada statistik bulanan agregat (1 Jan 2021 – 30 Nov 2026, Data demo).'
            : 'Disclaimer: Summary generated from aggregated monthly statistics (1 Jan 2021 – 30 Nov 2026, Demo data).'}
        </p>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
        <div className="flex items-center gap-2">
          <span
            className="material-symbols-outlined text-body-md text-light-error dark:text-dark-error"
            aria-hidden="true"
          >
            notification_important
          </span>
          <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Latest alert: WMKC 164 mm (z=+4.6σ)
          </span>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={handleGenerateInsight}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm hover:bg-light-primary-container disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            auto_awesome
          </span>
          <span className="font-label text-label-lg">
            {loading ? t.btn_ai_loading : t.btn_ai}
          </span>
        </button>
      </footer>
    </article>
  );
}
