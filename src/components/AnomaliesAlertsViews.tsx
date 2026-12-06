import { useMemo, useState } from 'react';
import type {
  AlertRule,
  AppSettings,
  Language,
  WeatherAlert,
  WeatherAnomaly,
  WeatherMetric,
} from '../types/weather';

interface AnomaliesViewProps {
  anomalies: WeatherAnomaly[];
  language: Language;
  settings: AppSettings;
  onInspectStation: (code: string) => void;
}

export function AnomaliesView({
  anomalies,
  language,
  settings,
  onInspectStation,
}: AnomaliesViewProps) {
  const [severityFilter, setSeverityFilter] = useState<
    'all' | 'critical' | 'high' | 'moderate'
  >('all');
  const [metricFilter, setMetricFilter] = useState<'all' | WeatherMetric>('all');

  const filtered = useMemo(() => {
    return anomalies.filter((a) => {
      const zOk = Math.abs(a.zScore) >= settings.zThreshold;
      const sevOk =
        severityFilter === 'all' || a.severity === severityFilter;
      const metOk = metricFilter === 'all' || a.metric === metricFilter;
      return zOk && sevOk && metOk;
    });
  }, [anomalies, severityFilter, metricFilter, settings.zThreshold]);

  return (
    <div className="flex flex-col gap-6">
      {/* Filter Bar */}
      <section className="rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Severity:
          </span>
          {(['all', 'critical', 'high', 'moderate'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1 rounded-sm font-label text-label-md capitalize transition-colors ${
                severityFilter === sev
                  ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Metric:
          </span>
          {(['all', 'rainfall', 'temp', 'api'] as const).map((met) => (
            <button
              key={met}
              type="button"
              onClick={() => setMetricFilter(met)}
              className={`px-3 py-1 rounded-sm font-label text-label-md uppercase transition-colors ${
                metricFilter === met
                  ? 'bg-light-secondary text-light-on-secondary shadow-sm'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant'
              }`}
            >
              {met}
            </button>
          ))}
        </div>
      </section>

      {/* Anomaly Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((a) => (
          <article
            key={a.id}
            className="rounded-lg bg-light-surface-container-lowest/80 dark:bg-dark-surface-container/85 border border-light-outline-variant/50 dark:border-dark-outline-variant/50 shadow-sm p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span className="font-mono font-semibold text-light-primary dark:text-dark-primary">
                    {a.stationCode}
                  </span>
                  <span>·</span>
                  <span>{a.stationName}</span>
                  <span>·</span>
                  <span>{a.dateLabel}</span>
                </div>
                <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface mt-1">
                  {language === 'bm' ? a.titleBm : a.titleEn}
                </h3>
              </div>

              <span
                className={`font-mono text-mono-sm px-2.5 py-1 rounded-sm whitespace-nowrap ${
                  a.severity === 'critical'
                    ? 'bg-light-error-container text-light-on-error-container'
                    : a.severity === 'high'
                      ? 'bg-light-secondary-container/25 text-light-secondary dark:text-dark-secondary'
                      : 'bg-light-primary/10 text-light-primary dark:text-dark-primary'
                }`}
              >
                z = +{a.zScore.toFixed(1)}σ
              </span>
            </div>

            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {language === 'bm' ? a.descriptionBm : a.descriptionEn}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40">
              <span className="font-mono text-mono-md text-light-error dark:text-dark-error tabular-nums">
                {a.valueDisplay}
              </span>
              <button
                type="button"
                onClick={() => onInspectStation(a.stationCode)}
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
              >
                <span>
                  {language === 'bm' ? 'Lihat Stesen' : 'Inspect Station'}
                </span>
                <span
                  className="material-symbols-outlined text-body-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

interface AlertsViewProps {
  alerts: WeatherAlert[];
  rules: AlertRule[];
  onMarkAlertRead: (id: string) => void;
  onMarkAllRead: () => void;
  onToggleRule: (id: string) => void;
  onAddRule: (rule: Omit<AlertRule, 'id'>) => void;
  language: Language;
}

export function AlertsView({
  alerts,
  rules,
  onMarkAlertRead,
  onMarkAllRead,
  onToggleRule,
  onAddRule,
  language,
}: AlertsViewProps) {
  const [ruleName, setRuleName] = useState('');
  const [ruleThreshold, setRuleThreshold] = useState('');
  const [ruleMetric, setRuleMetric] = useState<WeatherMetric>('rainfall');

  function handleSubmitRule(e: React.FormEvent) {
    e.preventDefault();
    if (!ruleName.trim() || !ruleThreshold.trim()) return;
    onAddRule({
      name: ruleName.trim(),
      stationScope: 'All 12 Stations',
      metric: ruleMetric,
      threshold: ruleThreshold.trim(),
      enabled: true,
    });
    setRuleName('');
    setRuleThreshold('');
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Triggered Alerts List */}
      <section className="xl:col-span-7 rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {language === 'bm'
              ? 'Suapan Amaran Stesen'
              : 'Triggered Station Alerts'}
          </h2>
          <button
            type="button"
            onClick={onMarkAllRead}
            className="px-3 py-1.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high font-label text-label-md text-light-primary dark:text-dark-primary hover:bg-light-surface-container"
          >
            {language === 'bm' ? 'Tandakan Semua Dibaca' : 'Acknowledge All'}
          </button>
        </div>

        <div className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40">
          {alerts.map((a) => (
            <div
              key={a.id}
              className="py-4 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary font-semibold">
                    {a.stationCode}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    {a.stationName}
                  </span>
                  {a.unread && (
                    <span className="font-label text-label-sm px-2 py-0.5 rounded-sm bg-light-error-container text-light-on-error-container">
                      Unread
                    </span>
                  )}
                </div>
                <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                  {language === 'bm' ? a.titleBm : a.titleEn}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {a.reading} · {a.zScore} · {a.triggeredAt}
                </p>
              </div>
              {a.unread && (
                <button
                  type="button"
                  onClick={() => onMarkAlertRead(a.id)}
                  className="px-3 py-1.5 rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary font-label text-label-md"
                >
                  Acknowledge
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Alert Threshold Rules */}
      <section className="xl:col-span-5 rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 border border-light-surface-container-lowest/90 dark:border-dark-outline-variant/50 shadow-sm p-6 flex flex-col gap-5">
        <h2 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
          {language === 'bm' ? 'Peraturan Ambang Amaran' : 'Threshold Alert Rules'}
        </h2>

        <div className="flex flex-col gap-3">
          {rules.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-md bg-light-surface-container-low/70 dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  {r.name}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {r.stationScope} · {r.threshold}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={r.enabled}
                onClick={() => onToggleRule(r.id)}
                className={`px-3 py-1 rounded-sm font-label text-label-sm transition-colors ${
                  r.enabled
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-variant text-light-on-surface-variant'
                }`}
              >
                {r.enabled ? 'Enabled' : 'Paused'}
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmitRule}
          className="pt-4 border-t border-light-outline-variant/40 dark:border-dark-outline-variant/40 flex flex-col gap-3"
        >
          <h3 className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
            Add Custom Rule
          </h3>
          <input
            type="text"
            value={ruleName}
            onChange={(e) => setRuleName(e.target.value)}
            placeholder="Rule name (e.g. Urban Flash Flood Watch)"
            className="px-3 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-body-md text-light-on-surface dark:text-dark-on-surface"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={ruleMetric}
              onChange={(e) => setRuleMetric(e.target.value as WeatherMetric)}
              className="px-3 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-body-md text-light-on-surface dark:text-dark-on-surface"
            >
              <option value="rainfall">Rainfall</option>
              <option value="temp">Temperature</option>
              <option value="api">API (Haze)</option>
              <option value="wind">Wind</option>
            </select>
            <input
              type="text"
              value={ruleThreshold}
              onChange={(e) => setRuleThreshold(e.target.value)}
              placeholder="e.g. ≥ 150 mm"
              className="px-3 py-2 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-body-md text-light-on-surface dark:text-dark-on-surface"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
          >
            Save Alert Rule
          </button>
        </form>
      </section>
    </div>
  );
}
