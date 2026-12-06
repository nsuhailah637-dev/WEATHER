import { useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ALERT_RULES,
  INITIAL_ALERTS,
  INITIAL_ANOMALIES,
  INITIAL_STATIONS,
} from './data/weatherData';
import type {
  AlertRule,
  AppSettings,
  Language,
  NavSection,
  WeatherAlert,
  WeatherStation,
} from './types/weather';
import {
  downloadAllStationsCsv,
  downloadStationCsv,
} from './utils/formatters';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { HomeDashboardView } from './components/HomeDashboardView';
import { StationExplorerView } from './components/StationExplorerView';
import { StationDetailView } from './components/StationDetailView';
import { CompareView } from './components/CompareView';
import { AnomaliesView, AlertsView } from './components/AnomaliesAlertsViews';
import {
  AdminConsoleView,
  DataImportView,
  SettingsView,
} from './components/OperationsViews';

export default function App() {
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [stations, setStations] = useState<WeatherStation[]>(INITIAL_STATIONS);
  const [selectedStationCode, setSelectedStationCode] = useState<string>('WMKK');
  const [compareCodes, setCompareCodes] = useState<string[]>([
    'WMKK',
    'WMKC',
    'WBGG',
  ]);
  const [anomalies] = useState(INITIAL_ANOMALIES);
  const [alerts, setAlerts] = useState<WeatherAlert[]>(INITIAL_ALERTS);
  const [alertRules, setAlertRules] =
    useState<AlertRule[]>(INITIAL_ALERT_RULES);
  const [settings, setSettings] = useState<AppSettings>({
    tempUnit: 'C',
    rainUnit: 'mm',
    zThreshold: 2.0,
    darkMode: false,
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);
  }, [settings.darkMode]);

  const selectedStation = useMemo(
    () =>
      stations.find((s) => s.code === selectedStationCode) ?? stations[0],
    [stations, selectedStationCode]
  );

  const unreadAlertCount = useMemo(
    () => alerts.filter((a) => a.unread).length,
    [alerts]
  );

  const filteredAnomalyCount = useMemo(
    () =>
      anomalies.filter((a) => Math.abs(a.zScore) >= settings.zThreshold).length,
    [anomalies, settings.zThreshold]
  );

  function handleExportCsv() {
    if (activeNav === 'stations' || activeNav === 'compare') {
      downloadAllStationsCsv(stations);
    } else {
      downloadStationCsv(selectedStation);
    }
  }

  function handleOpenDetail(code?: string) {
    if (code) setSelectedStationCode(code);
    setActiveNav('station-detail');
  }

  function handleAddToCompare(code: string) {
    setCompareCodes((prev) => {
      if (prev.includes(code)) return prev;
      if (prev.length >= 3) return [prev[1], prev[2], code];
      return [...prev, code];
    });
    setActiveNav('compare');
  }

  function handleToggleCompareCode(code: string) {
    setCompareCodes((prev) => {
      if (prev.includes(code)) {
        return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      }
      if (prev.length >= 3) return [prev[1], prev[2], code];
      return [...prev, code];
    });
  }

  function handleMarkAlertRead(id: string) {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, unread: false } : a))
    );
  }

  function handleMarkAllAlertsRead() {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
  }

  function handleToggleRule(id: string) {
    setAlertRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }

  function handleAddRule(rule: Omit<AlertRule, 'id'>) {
    setAlertRules((prev) => [
      ...prev,
      { ...rule, id: `rule-${Date.now()}` },
    ]);
  }

  function handleToggleStationStatus(code: string) {
    setStations((prev) =>
      prev.map((s) =>
        s.code === code
          ? { ...s, status: s.status === 'active' ? 'maintenance' : 'active' }
          : s
      )
    );
  }

  function handleImportCsvRows(
    rows: Array<{
      code: string;
      ym: string;
      rainfallMm: number;
      meanTempC: number;
      apiIndex: number;
    }>
  ) {
    setStations((prev) =>
      prev.map((s) => {
        const matching = rows.filter((r) => r.code === s.code);
        if (matching.length === 0) return s;

        const updatedStats = [...s.monthlyStats];
        matching.forEach((m) => {
          const [yearStr, monthStr] = m.ym.split('-');
          const year = Number(yearStr) || 2026;
          const month = Number(monthStr) || 12;
          const existingIdx = updatedStats.findIndex((obs) => obs.ym === m.ym);
          const obsEntry = {
            year,
            month,
            ym: m.ym,
            label: m.ym,
            rainfallMm: m.rainfallMm,
            baselineRainMm: 220,
            meanTempC: m.meanTempC,
            maxTempC: Math.round((m.meanTempC + 6.0) * 10) / 10,
            minTempC: Math.round((m.meanTempC - 3.8) * 10) / 10,
            baselineTempC: 27.3,
            humidityPct: s.nov2026HumidityPct,
            windKmh: s.nov2026WindKmh,
            apiIndex: m.apiIndex,
            rainyDays: Math.min(28, Math.max(4, Math.round(m.rainfallMm / 17))),
          };
          if (existingIdx >= 0) {
            updatedStats[existingIdx] = obsEntry;
          } else {
            updatedStats.push(obsEntry);
          }
        });

        return {
          ...s,
          monthlyStats: updatedStats,
        };
      })
    );
  }

  return (
    <div className="atmospheric-canvas min-h-screen text-light-on-surface dark:text-dark-on-surface font-body antialiased">
      <div className="min-h-screen flex flex-col lg:flex-row">
        <Sidebar
          activeNav={activeNav}
          onSelectNav={setActiveNav}
          language={language}
          anomalyCount={filteredAnomalyCount}
          unreadAlertCount={unreadAlertCount}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <TopHeader
            activeNav={activeNav}
            language={language}
            onChangeLanguage={setLanguage}
            alerts={alerts}
            onMarkAlertRead={handleMarkAlertRead}
            onNavigateAlerts={() => setActiveNav('alerts')}
            onExportCsv={handleExportCsv}
          />

          <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto flex flex-col gap-6">
            {activeNav === 'home' && (
              <HomeDashboardView
                stations={stations}
                selectedStation={selectedStation}
                onSelectStation={setSelectedStationCode}
                anomalies={anomalies}
                language={language}
                settings={settings}
                onOpenExplorer={() => setActiveNav('stations')}
                onOpenDetail={handleOpenDetail}
                onOpenAnomalies={() => setActiveNav('anomalies')}
              />
            )}

            {activeNav === 'stations' && (
              <StationExplorerView
                stations={stations}
                selectedStationCode={selectedStationCode}
                onOpenDetail={handleOpenDetail}
                onAddToCompare={handleAddToCompare}
                language={language}
                settings={settings}
              />
            )}

            {activeNav === 'station-detail' && (
              <StationDetailView
                stations={stations}
                station={selectedStation}
                onSelectStation={setSelectedStationCode}
                anomalies={anomalies}
                language={language}
                settings={settings}
              />
            )}

            {activeNav === 'compare' && (
              <CompareView
                stations={stations}
                compareCodes={compareCodes}
                onToggleCompareCode={handleToggleCompareCode}
                language={language}
                settings={settings}
              />
            )}

            {activeNav === 'anomalies' && (
              <AnomaliesView
                anomalies={anomalies}
                language={language}
                settings={settings}
                onInspectStation={handleOpenDetail}
              />
            )}

            {activeNav === 'alerts' && (
              <AlertsView
                alerts={alerts}
                rules={alertRules}
                onMarkAlertRead={handleMarkAlertRead}
                onMarkAllRead={handleMarkAllAlertsRead}
                onToggleRule={handleToggleRule}
                onAddRule={handleAddRule}
                language={language}
              />
            )}

            {activeNav === 'import' && (
              <DataImportView
                stations={stations}
                onImportCsvRows={handleImportCsvRows}
                language={language}
              />
            )}

            {activeNav === 'admin' && (
              <AdminConsoleView
                stations={stations}
                onToggleStationStatus={handleToggleStationStatus}
                language={language}
              />
            )}

            {activeNav === 'settings' && (
              <SettingsView
                settings={settings}
                onUpdateSettings={(next) =>
                  setSettings((prev) => ({ ...prev, ...next }))
                }
                language={language}
                onChangeLanguage={setLanguage}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
