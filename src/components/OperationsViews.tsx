import { useState } from 'react';
import type {
  AppSettings,
  Language,
  WeatherStation,
} from '../types/weather';

interface DataImportViewProps {
  stations: WeatherStation[];
  onImportCsvRows: (
    rows: Array<{
      code: string;
      ym: string;
      rainfallMm: number;
      meanTempC: number;
      apiIndex: number;
    }>
  ) => void;
  language: Language;
}

const SAMPLE_CSV = `StationCode,YearMonth,Rainfall_mm,MeanTemp_C,API_Index
WMKK,2026-12,312.4,27.5,48
WMKC,2026-12,485.0,26.6,34
WMKA,2026-12,142.8,28.7,62`;

export function DataImportView({
  stations,
  onImportCsvRows,
  language,
}: DataImportViewProps) {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const validCodes = new Set(stations.map((s) => s.code));

  function parseAndImport() {
    setErrorMsg(null);
    setStatusMsg(null);

    const lines = csvText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length < 2) {
      setErrorMsg('Provide a CSV header row and at least one observation row.');
      return;
    }

    const parsed: Array<{
      code: string;
      ym: string;
      rainfallMm: number;
      meanTempC: number;
      apiIndex: number;
    }> = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(',').map((c) => c.trim());
      if (cols.length < 5) {
        setErrorMsg(`Row ${i + 1} has fewer than 5 columns.`);
        return;
      }
      const [code, ym, rainStr, tempStr, apiStr] = cols;
      if (!validCodes.has(code)) {
        setErrorMsg(`Unknown station ICAO code "${code}" on row ${i + 1}.`);
        return;
      }
      const rainfallMm = Number(rainStr);
      const meanTempC = Number(tempStr);
      const apiIndex = Number(apiStr);
      if (
        Number.isNaN(rainfallMm) ||
        Number.isNaN(meanTempC) ||
        Number.isNaN(apiIndex)
      ) {
        setErrorMsg(`Invalid numeric measurement on row ${i + 1}.`);
        return;
      }
      parsed.push({ code, ym, rainfallMm, meanTempC, apiIndex });
    }

    onImportCsvRows(parsed);
    setStatusMsg(
      language === 'bm'
        ? `${parsed.length} rekod berjaya diimport dan disegerakkan ke statistik stesen.`
        : `Successfully validated and imported ${parsed.length} monthly observation rows into live station datasets.`
    );
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCsvText(reader.result);
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <section className="xl:col-span-7 rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              CSV Observation Ingestion
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Upload or paste MetMalaysia-formatted monthly records (ICAO, YYYY-MM, Rainfall mm, Mean Temp °C, API).
            </p>
          </div>
          <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container">
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              upload_file
            </span>
            <span>Choose CSV</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>
        </div>

        <textarea
          rows={8}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full p-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
        />

        {errorMsg && (
          <p className="font-body text-body-sm text-light-error dark:text-dark-error">
            {errorMsg}
          </p>
        )}
        {statusMsg && (
          <p className="font-body text-body-sm text-light-tertiary dark:text-dark-tertiary">
            {statusMsg}
          </p>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => setCsvText(SAMPLE_CSV)}
            className="px-4 py-2 rounded-md border border-light-outline-variant/60 dark:border-dark-outline-variant/60 font-label text-label-md text-light-on-surface dark:text-dark-on-surface"
          >
            Load Sample Batch
          </button>
          <button
            type="button"
            onClick={parseAndImport}
            className="px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
          >
            Validate & Import Records
          </button>
        </div>
      </section>

      <section className="xl:col-span-5 rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col gap-3">
        <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          Supported Station ICAO Codes
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {stations.map((s) => (
            <div
              key={s.code}
              className="px-3 py-2 rounded-md bg-light-surface-container-low/70 dark:bg-dark-surface-container-low flex items-center justify-between"
            >
              <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                {s.code}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate ml-2">
                {s.name}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

interface AdminConsoleViewProps {
  stations: WeatherStation[];
  onToggleStationStatus: (code: string) => void;
  language: Language;
}

export function AdminConsoleView({
  stations,
  onToggleStationStatus,
  language,
}: AdminConsoleViewProps) {
  const [recomputedAt, setRecomputedAt] = useState<string | null>(null);
  const activeCount = stations.filter((s) => s.status === 'active').length;
  const totalObs = stations.reduce((acc, s) => acc + s.monthlyStats.length, 0);

  return (
    <div className="flex flex-col gap-6">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <article className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5">
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Active Stations
          </p>
          <p className="font-headline text-headline-lg text-light-primary dark:text-dark-primary tabular-nums mt-1">
            {activeCount} / {stations.length}
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5">
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Pre-computed Monthly Records
          </p>
          <p className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums mt-1">
            {totalObs.toLocaleString()}
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 flex flex-col justify-between gap-2">
          <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Baseline Recalculation
          </p>
          <button
            type="button"
            onClick={() =>
              setRecomputedAt(new Date().toLocaleTimeString('en-MY'))
            }
            className="px-3.5 py-2 rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            {language === 'bm'
              ? 'Kira Semula Garis Dasar'
              : 'Recompute monthlyStats'}
          </button>
          {recomputedAt && (
            <span className="font-mono text-mono-sm text-light-tertiary dark:text-dark-tertiary">
              Synced at {recomputedAt} MYT
            </span>
          )}
        </article>
      </section>

      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-light-surface-container-low/70 dark:bg-dark-surface-container-high/70 border-b border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Station
              </th>
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Region
              </th>
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Months Indexed
              </th>
              <th className="px-4 py-3 font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/30 dark:divide-dark-outline-variant/30">
            {stations.map((s) => (
              <tr key={s.code}>
                <td className="px-4 py-3">
                  <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                    {s.code}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface ml-2">
                    {s.name}
                  </span>
                </td>
                <td className="px-4 py-3 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {s.region}
                </td>
                <td className="px-4 py-3 text-right font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
                  {s.monthlyStats.length}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onToggleStationStatus(s.code)}
                    className={`px-3 py-1 rounded-sm font-label text-label-sm ${
                      s.status === 'active'
                        ? 'bg-light-tertiary/15 text-light-tertiary dark:text-dark-tertiary'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {s.status === 'active' ? 'Active' : 'Maintenance'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  language,
  onChangeLanguage,
}: SettingsViewProps) {
  return (
    <div className="max-w-3xl flex flex-col gap-6">
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col gap-5">
        <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          {language === 'bm'
            ? 'Keutamaan Paparan & Unit'
            : 'Display & Meteorological Units'}
        </h2>

        {/* Language */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-b border-light-outline-variant/30 dark:border-dark-outline-variant/30">
          <div>
            <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Interface Language
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Switch UI and Gemini AI summaries between English and Bahasa Melayu.
            </p>
          </div>
          <div className="inline-flex p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-3 py-1 rounded-sm font-label text-label-md ${
                language === 'en'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('bm')}
              className={`px-3 py-1 rounded-sm font-label text-label-md ${
                language === 'bm'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Bahasa Melayu
            </button>
          </div>
        </div>

        {/* Temperature Unit */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-b border-light-outline-variant/30 dark:border-dark-outline-variant/30">
          <div>
            <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Temperature Unit
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Default Malaysian standard is Celsius (°C).
            </p>
          </div>
          <div className="inline-flex p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            {(['C', 'F'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onUpdateSettings({ tempUnit: u })}
                className={`px-3 py-1 rounded-sm font-label text-label-md ${
                  settings.tempUnit === u
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                °{u}
              </button>
            ))}
          </div>
        </div>

        {/* Rainfall Unit */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-b border-light-outline-variant/30 dark:border-dark-outline-variant/30">
          <div>
            <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Precipitation Unit
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Choose millimetres (mm) or inches (in).
            </p>
          </div>
          <div className="inline-flex p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            {(['mm', 'in'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => onUpdateSettings({ rainUnit: u })}
                className={`px-3 py-1 rounded-sm font-label text-label-md ${
                  settings.rainUnit === u
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Anomaly Z-Score Sensitivity */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-b border-light-outline-variant/30 dark:border-dark-outline-variant/30">
          <div>
            <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Anomaly Z-Score Threshold
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Filter documented statistical outliers by minimum |z| sigma.
            </p>
          </div>
          <div className="inline-flex p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            {[2.0, 2.5, 3.0].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => onUpdateSettings({ zThreshold: z })}
                className={`px-3 py-1 rounded-sm font-mono text-mono-sm ${
                  settings.zThreshold === z
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                |z| ≥ {z.toFixed(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Theme Mode */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div>
            <p className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              Surface Theme
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Toggle between Atmospheric Light and Night Operations Dark theme.
            </p>
          </div>
          <div className="inline-flex p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant/50">
            <button
              type="button"
              onClick={() => onUpdateSettings({ darkMode: false })}
              className={`px-3 py-1 rounded-sm font-label text-label-md ${
                !settings.darkMode
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ darkMode: true })}
              className={`px-3 py-1 rounded-sm font-label text-label-md ${
                settings.darkMode
                  ? 'bg-dark-primary-container text-white'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              Dark
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
