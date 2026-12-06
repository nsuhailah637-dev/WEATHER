import { useMemo, useState } from 'react';
import type { AppSettings, Language, WeatherStation } from '../types/weather';
import { TRANSLATIONS } from '../i18n/translations';
import { formatRain, formatTemp } from '../utils/formatters';

interface TopStationsRankingCardProps {
  stations: WeatherStation[];
  language: Language;
  settings: AppSettings;
  onSelectStation: (code: string) => void;
}

export function TopStationsRankingCard({
  stations,
  language,
  settings,
  onSelectStation,
}: TopStationsRankingCardProps) {
  const t = TRANSLATIONS[language];
  const [mode, setMode] = useState<'wet' | 'hot'>('wet');

  const top5 = useMemo(() => {
    return [...stations]
      .sort((a, b) =>
        mode === 'wet'
          ? b.nov2026RainfallMm - a.nov2026RainfallMm
          : b.nov2026MaxTempC - a.nov2026MaxTempC
      )
      .slice(0, 5);
  }, [stations, mode]);

  return (
    <article className="xl:col-span-6 rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {t.top5_title}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.top5_sub}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Ranking metric"
          className="inline-flex items-center gap-1 p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'wet'}
            onClick={() => setMode('wet')}
            className={`px-3 py-1 rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
              mode === 'wet'
                ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="font-label text-label-md">{t.wettest_tab}</span>
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'hot'}
            onClick={() => setMode('hot')}
            className={`px-3 py-1 rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
              mode === 'hot'
                ? 'bg-light-secondary text-light-on-secondary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="font-label text-label-md">{t.hottest_tab}</span>
          </button>
        </div>
      </header>

      <div className="w-full rounded-lg bg-light-surface-container-lowest/60 dark:bg-dark-surface-container-low/70 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40 bg-light-surface-container-low/70 dark:bg-dark-surface-container-high/70">
              <th scope="col" className="px-4 py-2.5">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Station
                </span>
              </th>
              <th scope="col" className="px-4 py-2.5">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Region
                </span>
              </th>
              <th scope="col" className="px-4 py-2.5 text-right">
                <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {mode === 'wet' ? 'Rainfall' : 'Max Temp'}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/30 dark:divide-dark-outline-variant/30">
            {top5.map((row) => (
              <tr
                key={row.code}
                onClick={() => onSelectStation(row.code)}
                className="cursor-pointer hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-high/50 transition-colors duration-state-change"
              >
                <td className="px-4 py-2.5">
                  <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                    {row.code}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface ml-2">
                    {row.name}
                  </span>
                </td>
                <td className="px-4 py-2.5">
                  <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {row.region}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right">
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      mode === 'wet'
                        ? 'text-light-primary dark:text-dark-primary'
                        : 'text-light-secondary dark:text-dark-secondary'
                    }`}
                  >
                    {mode === 'wet'
                      ? formatRain(row.nov2026RainfallMm, settings)
                      : formatTemp(row.nov2026MaxTempC, settings)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
