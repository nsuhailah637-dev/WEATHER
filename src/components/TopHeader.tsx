import { useState, useRef, useEffect } from 'react';
import type { Language, NavSection, WeatherAlert } from '../types/weather';
import { TRANSLATIONS } from '../i18n/translations';

interface TopHeaderProps {
  activeNav: NavSection;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  alerts: WeatherAlert[];
  onMarkAlertRead: (id: string) => void;
  onNavigateAlerts: () => void;
  onExportCsv: () => void;
}

const TITLE_KEY_BY_NAV: Record<NavSection, string> = {
  home: 'page_home',
  stations: 'page_stations',
  'station-detail': 'page_detail',
  compare: 'page_compare',
  anomalies: 'page_anomalies',
  alerts: 'page_alerts',
  import: 'page_import',
  admin: 'page_admin',
  settings: 'page_settings',
};

export function TopHeader({
  activeNav,
  language,
  onChangeLanguage,
  alerts,
  onMarkAlertRead,
  onNavigateAlerts,
  onExportCsv,
}: TopHeaderProps) {
  const t = TRANSLATIONS[language];
  const [notifOpen, setNotifOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = alerts.filter((a) => a.unread);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [notifOpen]);

  return (
    <header className="sticky top-0 z-20 bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/85 backdrop-blur-xl border-b border-light-outline-variant/50 dark:border-dark-outline-variant/50 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          {t[TITLE_KEY_BY_NAV[activeNav]]}
        </h1>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface whitespace-nowrap shrink-0">
          <span
            className="material-symbols-outlined text-body-md text-light-primary dark:text-dark-primary"
            aria-hidden="true"
          >
            science
          </span>
          <span className="font-label text-label-md">{t.demo_badge}</span>
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* EN / BM Language Toggle */}
        <div
          role="group"
          aria-label="Language toggle"
          className="inline-flex items-center p-1 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant/50"
        >
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`px-3 py-1 rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
              language === 'en'
                ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="font-label text-label-md">EN</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('bm')}
            className={`px-3 py-1 rounded-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
              language === 'bm'
                ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <span className="font-label text-label-md">BM</span>
          </button>
        </div>

        {/* Notification Bell + Popover */}
        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label={`Open notifications (${unreadAlerts.length} unread)`}
            aria-expanded={notifOpen}
            className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest/80 dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-title-lg"
              aria-hidden="true"
            >
              notifications
            </span>
            {unreadAlerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-light-error text-light-on-error flex items-center justify-center font-mono text-mono-sm tabular-nums">
                {unreadAlerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/70 dark:border-dark-outline-variant/70 shadow-lg p-4 z-30 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {language === 'bm' ? 'Amaran Terkini' : 'Active Alerts'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigateAlerts();
                  }}
                  className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline"
                >
                  {language === 'bm' ? 'Lihat Semua' : 'View All'}
                </button>
              </div>
              <div className="divide-y divide-light-outline-variant/40 dark:divide-dark-outline-variant/40">
                {alerts.slice(0, 3).map((alert) => (
                  <div key={alert.id} className="py-2.5 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                        {alert.stationCode} • {alert.stationName}
                      </span>
                      <span
                        className={`font-mono text-mono-sm px-1.5 py-0.5 rounded-sm ${
                          alert.severity === 'critical'
                            ? 'bg-light-error-container text-light-on-error-container'
                            : 'bg-light-secondary-container/20 text-light-secondary dark:text-dark-secondary'
                        }`}
                      >
                        {alert.zScore}
                      </span>
                    </div>
                    <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      {language === 'bm' ? alert.titleBm : alert.titleEn}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {alert.reading}
                      </span>
                      {alert.unread && (
                        <button
                          type="button"
                          onClick={() => onMarkAlertRead(alert.id)}
                          className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                        >
                          {language === 'bm' ? 'Tandakan dibaca' : 'Acknowledge'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Primary Export CSV Action */}
        <button
          type="button"
          onClick={onExportCsv}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            download
          </span>
          <span className="font-label text-label-lg">{t.btn_export}</span>
        </button>
      </div>
    </header>
  );
}
