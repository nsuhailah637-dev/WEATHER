import type { AppSettings, Language, WeatherStation } from '../types/weather';
import { TRANSLATIONS } from '../i18n/translations';
import { formatRain } from '../utils/formatters';

interface MalaysiaMapCardProps {
  stations: WeatherStation[];
  selectedStation: WeatherStation;
  onSelectStation: (code: string) => void;
  onOpenExplorer: () => void;
  onOpenDetail: () => void;
  language: Language;
  settings: AppSettings;
}

export function MalaysiaMapCard({
  stations,
  selectedStation,
  onSelectStation,
  onOpenExplorer,
  onOpenDetail,
  language,
  settings,
}: MalaysiaMapCardProps) {
  const t = TRANSLATIONS[language];

  return (
    <article className="xl:col-span-4 rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col justify-between gap-4">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {t.map_title}
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {t.map_sub}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenExplorer}
          className="inline-flex items-center gap-1 text-light-primary dark:text-dark-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
        >
          <span className="font-label text-label-md">Explorer</span>
          <span
            className="material-symbols-outlined text-body-md"
            aria-hidden="true"
          >
            arrow_forward
          </span>
        </button>
      </header>

      {/* Stylized Malaysia Map (Peninsular + Sabah/Sarawak) */}
      <div className="relative rounded-lg bg-light-surface-container/70 dark:bg-dark-surface-container-low/80 border border-light-outline-variant/40 dark:border-dark-outline-variant/40 p-3 flex-1 flex items-center justify-center">
        <svg
          viewBox="0 0 360 220"
          className="w-full h-52"
          role="img"
          aria-label="Map of 12 Malaysian weather stations"
        >
          {/* Peninsular Malaysia silhouette */}
          <path
            d="M 45,35 L 75,30 L 95,55 L 115,95 L 128,145 L 115,172 L 95,165 L 72,132 L 56,92 L 42,60 Z"
            fill="#DCE9FF"
            stroke="#0369A1"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Borneo (Sarawak & Sabah) silhouette */}
          <path
            d="M 195,155 L 235,142 L 270,115 L 305,78 L 332,68 L 340,95 L 315,125 L 272,162 L 218,178 L 192,172 Z"
            fill="#DCE9FF"
            stroke="#0369A1"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          {/* Interactive Station Markers */}
          {stations.map((s) => {
            const isSelected = s.code === selectedStation.code;
            const isHot = s.nov2026MaxTempC >= 35.8;
            const isAlert = s.code === 'WMKC';
            const fillColor = isAlert
              ? '#BA1A1A'
              : isHot
                ? '#C2410C'
                : isSelected
                  ? '#00507D'
                  : '#0369A1';

            const showLabel =
              isSelected ||
              s.code === 'WMKA' ||
              s.code === 'WMKK' ||
              s.code === 'WMKC' ||
              s.code === 'WBGG' ||
              s.code === 'WBKK';

            const labelX =
              s.code === 'WMKA'
                ? s.svgX - 24
                : s.code === 'WMKK'
                  ? s.svgX - 44
                  : s.code === 'WBGG'
                    ? s.svgX - 15
                    : s.code === 'WBKK'
                      ? s.svgX - 12
                      : s.svgX + 8;
            const labelY =
              s.code === 'WBGG'
                ? s.svgY + 24
                : s.code === 'WBKK'
                  ? s.svgY - 14
                  : s.svgY + 3;

            return (
              <g
                key={s.code}
                className="cursor-pointer"
                onClick={() => onSelectStation(s.code)}
              >
                {isSelected && (
                  <circle
                    cx={s.svgX}
                    cy={s.svgY}
                    r="10"
                    fill={fillColor}
                    fillOpacity="0.22"
                  />
                )}
                <circle
                  cx={s.svgX}
                  cy={s.svgY}
                  r={isSelected ? 6.5 : 5}
                  fill={fillColor}
                  stroke="#FFFFFF"
                  strokeWidth={isSelected ? 2 : 1.5}
                >
                  <title>
                    {s.code} • {s.name} ({formatRain(s.nov2026RainfallMm, settings)})
                  </title>
                </circle>
                {showLabel && (
                  <text
                    x={labelX}
                    y={labelY}
                    fontSize={isSelected ? '9' : '8'}
                    fontFamily="Red Hat Mono"
                    fontWeight={isSelected ? '700' : '500'}
                    fill={isAlert ? '#BA1A1A' : '#0D1C2E'}
                  >
                    {s.code}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Station Quick Pill */}
      <button
        type="button"
        onClick={onOpenDetail}
        className="w-full text-left p-3 rounded-md bg-light-surface-container-low/80 dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center justify-between gap-2 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors duration-state-change"
      >
        <div>
          <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            {selectedStation.code} • {selectedStation.name}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {selectedStation.state} • {selectedStation.region}
          </p>
        </div>
        <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
          {formatRain(selectedStation.nov2026RainfallMm, settings)}
        </span>
      </button>
    </article>
  );
}
