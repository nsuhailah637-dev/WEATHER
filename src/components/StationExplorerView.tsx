import { useMemo, useState } from 'react';
import type {
  AppSettings,
  Language,
  RegionName,
  WeatherStation,
} from '../types/weather';
import { formatRain, formatTemp } from '../utils/formatters';

interface StationExplorerViewProps {
  stations: WeatherStation[];
  selectedStationCode: string;
  onOpenDetail: (code: string) => void;
  onAddToCompare: (code: string) => void;
  language: Language;
  settings: AppSettings;
}

const REGIONS: Array<'All' | RegionName> = [
  'All',
  'West Coast',
  'East Coast',
  'North',
  'South',
  'Borneo',
];

export function StationExplorerView({
  stations,
  selectedStationCode,
  onOpenDetail,
  onAddToCompare,
  language,
  settings,
}: StationExplorerViewProps) {
  const [search, setSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState<'All' | RegionName>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stations.filter((s) => {
      const matchesRegion =
        regionFilter === 'All' || s.region === regionFilter;
      const matchesQuery =
        !q ||
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.state.toLowerCase().includes(q);
      return matchesRegion && matchesQuery;
    });
  }, [stations, search, regionFilter]);

  return (
    <div className="flex flex-col gap-6">
      {/* Filter & Search Toolbar */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              language === 'bm'
                ? 'Cari kod ICAO, stesen, atau negeri...'
                : 'Search ICAO code, station name, or state...'
            }
            className="w-full pl-10 pr-4 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter by region"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50"
        >
          {REGIONS.map((reg) => {
            const active = regionFilter === reg;
            return (
              <button
                key={reg}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRegionFilter(reg)}
                className={`px-3 py-1 rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span className="font-label text-label-md">{reg}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Station Table */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-3">
            <span
              className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
              aria-hidden="true"
            >
              location_off
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {language === 'bm'
                ? 'Tiada stesen sepadan dengan carian anda.'
                : 'No stations match your current filter criteria.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setRegionFilter('All');
              }}
              className="px-4 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40 bg-light-surface-container-low/70 dark:bg-dark-surface-container-high/70">
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Station
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Region / State
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Coordinates
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Nov Rain
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Mean / Max Temp
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    API
                  </th>
                  <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/30 dark:divide-dark-outline-variant/30">
                {filtered.map((s) => {
                  const isSelected = s.code === selectedStationCode;
                  return (
                    <tr
                      key={s.code}
                      className={`transition-colors duration-state-change ${
                        isSelected
                          ? 'bg-light-primary/5 dark:bg-dark-primary/10'
                          : 'hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container-high/50'
                      }`}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary font-semibold">
                            {s.code}
                          </span>
                          <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                            {s.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {s.state} · {s.region}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {s.lat.toFixed(2)}°N, {s.lon.toFixed(2)}°E ({s.elevationM}m)
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                          {formatRain(s.nov2026RainfallMm, settings)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums">
                          {formatTemp(s.nov2026MeanTempC, settings)} /{' '}
                          {formatTemp(s.nov2026MaxTempC, settings)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                          {s.nov2026Api}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenDetail(s.code)}
                            className="px-3 py-1 rounded-sm bg-light-primary dark:bg-dark-primary-container text-light-on-primary font-label text-label-sm hover:bg-light-primary-container transition-colors whitespace-nowrap"
                          >
                            {language === 'bm' ? 'Perincian' : 'Inspect'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddToCompare(s.code)}
                            className="px-3 py-1 rounded-sm border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
                          >
                            {language === 'bm' ? 'Banding' : 'Compare'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
