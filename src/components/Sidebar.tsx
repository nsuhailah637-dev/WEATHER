import type { Language, NavSection } from '../types/weather';
import { TRANSLATIONS } from '../i18n/translations';

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  language: Language;
  anomalyCount: number;
  unreadAlertCount: number;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  icon: string;
  labelKey: string;
  badgeType?: 'anomalies' | 'alerts';
}> = [
  { id: 'home', icon: 'dashboard', labelKey: 'nav_home' },
  { id: 'stations', icon: 'explore', labelKey: 'nav_stations' },
  { id: 'station-detail', icon: 'monitoring', labelKey: 'nav_detail' },
  { id: 'compare', icon: 'compare_arrows', labelKey: 'nav_compare' },
  {
    id: 'anomalies',
    icon: 'warning',
    labelKey: 'nav_anomalies',
    badgeType: 'anomalies',
  },
  {
    id: 'alerts',
    icon: 'notifications_active',
    labelKey: 'nav_alerts',
    badgeType: 'alerts',
  },
  { id: 'import', icon: 'upload_file', labelKey: 'nav_import' },
  { id: 'admin', icon: 'admin_panel_settings', labelKey: 'nav_admin' },
  { id: 'settings', icon: 'tune', labelKey: 'nav_settings' },
];

export function Sidebar({
  activeNav,
  onSelectNav,
  language,
  anomalyCount,
  unreadAlertCount,
}: SidebarProps) {
  const t = TRANSLATIONS[language];

  return (
    <aside className="lg:w-64 lg:min-h-screen shrink-0 bg-light-surface-container-lowest/70 dark:bg-dark-surface-container-low/80 backdrop-blur-xl border-b lg:border-b-0 lg:border-r border-light-outline-variant/50 dark:border-dark-outline-variant/50 p-5 flex flex-col justify-between gap-6">
      <div className="flex flex-col gap-6">
        {/* Brand Mark */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectNav('home')}
            className="flex items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md"
          >
            <div className="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary-container text-light-on-primary flex items-center justify-center shadow-sm shrink-0">
              <span
                className="material-symbols-outlined text-title-lg"
                aria-hidden="true"
              >
                water_drop
              </span>
            </div>
            <div>
              <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block whitespace-nowrap">
                MyWeatherTrends
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block whitespace-nowrap">
                Malaysia • MYT UTC+8
              </span>
            </div>
          </button>
        </div>

        {/* Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            const badgeCount =
              item.badgeType === 'anomalies'
                ? anomalyCount
                : item.badgeType === 'alerts'
                  ? unreadAlertCount
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-md transition-colors duration-state-change shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isActive
                    ? 'bg-light-primary dark:bg-dark-primary-container text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg">
                    {t[item.labelKey]}
                  </span>
                </span>

                {badgeCount !== null && badgeCount > 0 && (
                  <span
                    className={`font-mono text-mono-sm px-2 py-0.5 rounded-full tabular-nums ${
                      item.badgeType === 'anomalies'
                        ? isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                        : isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-light-primary/10 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary'
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active User Profile Card */}
      <div className="hidden lg:flex items-center gap-3 p-3 rounded-lg bg-light-surface-container-lowest/75 dark:bg-dark-surface-container/80 backdrop-blur-md border border-light-outline-variant/50 dark:border-dark-outline-variant/50">
        <div className="w-9 h-9 rounded-full bg-light-primary-container text-light-on-primary flex items-center justify-center shrink-0">
          <span className="font-label text-label-md">AR</span>
        </div>
        <div className="min-w-0">
          <p className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
            Aisyah Rahman
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
            Analyst • MetMalaysia
          </p>
        </div>
      </div>
    </aside>
  );
}
