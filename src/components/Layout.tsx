import React, { useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  ClockAfternoon,
  ClockCounterClockwise,
  GearSix,
  Globe,
  House,
  Moon,
  Scroll,
  Sun,
  SunHorizon,
} from '@phosphor-icons/react';
import { useApp, ThemeMode } from '../store/useAppStore';
import { formatTime, getNextZman } from '../services/hebcal';
import { SettingsModal } from './SettingsModal';

export function Layout({ children }: { children: React.ReactNode }) {
  const { prefs, setPref, t, zmanim, city, todayBlessingsTotal, setSettingsOpen } = useApp();
  const location = useLocation();

  const nextZman = useMemo(() => getNextZman(zmanim?.times), [zmanim?.times]);

  const navItems = [
    { to: '/', label: t.nav.home, icon: House, end: true },
    { to: '/etudes', label: t.nav.studies, icon: BookOpen, end: false },
    { to: '/benedictions', label: t.nav.benedictions, icon: Sun, end: false, badge: todayBlessingsTotal > 0 ? `${todayBlessingsTotal}` : undefined },
    { to: '/zmanim', label: t.nav.zmanim, icon: SunHorizon, end: false },
    { to: '/historique', label: t.nav.history, icon: ClockCounterClockwise, end: false },
  ];

  const cycleTheme = () => {
    const order: ThemeMode[] = ['light', 'sepia', 'dark'];
    const idx = order.indexOf(prefs.theme);
    setPref('theme', order[(idx + 1) % order.length]);
  };

  const minhagLabel =
    prefs.minhag === 'marocain'
      ? t.settings.minhagMarocain
      : prefs.minhag === 'sefarade'
        ? t.settings.minhagSefarade
        : t.settings.minhagAshkenaze;

  const currentSectionLabel = (() => {
    if (location.pathname === '/') return t.nav.home;
    if (location.pathname.startsWith('/etudes')) return t.nav.studies;
    if (location.pathname.startsWith('/lecture')) return t.reader.dailyReading;
    if (location.pathname.startsWith('/benedictions')) return t.nav.benedictions;
    if (location.pathname.startsWith('/zmanim')) return t.nav.zmanim;
    if (location.pathname.startsWith('/historique')) return t.nav.history;
    return t.brandName;
  })();

  const ThemeIcon = prefs.theme === 'dark' ? Moon : prefs.theme === 'sepia' ? Scroll : Sun;
  const themeLabel =
    prefs.theme === 'dark'
      ? t.topbar.themeDark
      : prefs.theme === 'sepia'
        ? t.topbar.themeSepia
        : t.topbar.themeLight;

  return (
    <div className="min-h-[100dvh] flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[264px] lg:fixed lg:inset-y-0 border-e border-[var(--border-subtle)] bg-[var(--bg-sidebar)] z-30">
        {/* Brand */}
        <div className="px-6 pt-7 pb-6">
          <NavLink to="/" className="flex items-center gap-3.5 group">
            <div className="w-11 h-11 rounded-2xl bg-[var(--accent-primary)] flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
              <svg width="24" height="24" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                <path
                  d="M14 20C14 17.79 15.79 16 18 16H28C30.21 16 32 17.79 32 20V48C32 45.79 30.21 44 28 44H16C14.9 44 14 43.1 14 42V20Z"
                  stroke="#E9D8A6"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M50 20C50 17.79 48.21 16 46 16H36C33.79 16 32 17.79 32 20V48C32 45.79 33.79 44 36 44H48C49.1 44 50 43.1 50 42V20Z"
                  stroke="#E9D8A6"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
                <circle cx="32" cy="9" r="3" fill="#DFB05C" />
              </svg>
            </div>
            <div className="leading-tight">
              <div className="font-display text-[22px] font-semibold tracking-tight text-[var(--text-primary)]">
                {t.brandName}
              </div>
              <div className="font-hebrew text-sm text-[var(--text-secondary)]">
                {t.brandHebrew}
              </div>
            </div>
          </NavLink>
        </div>

        {/* Navigation */}
        <div className="px-4 flex-1 overflow-y-auto">
          <div className="px-3 mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            {t.sidebarSection}
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon size={19} weight={isActive ? 'fill' : 'regular'} />
                        <span>{item.label}</span>
                      </span>
                      {item.badge ? (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border border-[var(--accent-gold-border)]">
                          {item.badge}
                        </span>
                      ) : isActive ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)]" />
                      ) : null}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[var(--border-subtle)] space-y-3">
          <div className="px-3 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] shrink-0" />
              <span className="truncate">{minhagLabel}</span>
            </div>
            <div className="mt-1 text-[11px] text-[var(--text-muted)] truncate">
              {prefs.lang === 'he' ? city.nameHe : city.nameFr} ·{' '}
              {prefs.diaspora ? t.settings.diaspora : t.settings.israel}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <GearSix size={17} />
            <span>{t.topbar.preferences}</span>
          </button>

          <p className="px-3 pt-1 font-display italic text-[13px] text-[var(--text-muted)]">
            {t.sidebarQuote}
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:ps-[264px]">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 h-16 px-4 sm:px-8 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/88 backdrop-blur-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <NavLink to="/" className="lg:hidden flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <path
                    d="M14 20C14 17.79 15.79 16 18 16H28C30.21 16 32 17.79 32 20V48C32 45.79 30.21 44 28 44H16C14.9 44 14 43.1 14 42V20Z"
                    stroke="#E9D8A6"
                    strokeWidth="3.6"
                  />
                  <path
                    d="M50 20C50 17.79 48.21 16 46 16H36C33.79 16 32 17.79 32 20V48C32 45.79 33.79 44 36 44H48C49.1 44 50 43.1 50 42V20Z"
                    stroke="#E9D8A6"
                    strokeWidth="3.6"
                  />
                </svg>
              </div>
            </NavLink>
            <span className="text-[14px] font-semibold text-[var(--text-primary)] truncate">
              {currentSectionLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Live Next Zman Pill */}
            {nextZman && (
              <NavLink
                to="/zmanim"
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:border-[var(--border-strong)] transition-colors"
              >
                <ClockAfternoon size={14} className="text-[var(--accent-gold)]" weight="duotone" />
                <span className="truncate max-w-[160px]">{t.zmanim.items[nextZman.key]}</span>
                <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                  {formatTime(nextZman.iso, city.tzid)}
                </span>
              </NavLink>
            )}

            {/* Theme cycle button */}
            <button
              type="button"
              onClick={cycleTheme}
              title={themeLabel}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <ThemeIcon size={15} weight="duotone" />
              <span className="hidden md:inline">{themeLabel}</span>
            </button>

            {/* Language toggle */}
            <button
              type="button"
              onClick={() => setPref('lang', prefs.lang === 'fr' ? 'he' : 'fr')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <Globe size={15} />
              <span>{prefs.lang === 'fr' ? 'עברית' : 'FR'}</span>
            </button>

            {/* Settings trigger */}
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t.topbar.preferences}
              className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
            >
              <GearSix size={16} />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1060px] mx-auto px-4 sm:px-8 pt-6 pb-28 lg:pb-14">
          {children}
        </main>

        {/* Subtle Desktop Footer */}
        <footer className="hidden lg:flex items-center justify-between max-w-[1060px] w-full mx-auto px-8 py-6 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)]">
          <span>{t.home.footerLine}</span>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="text-[var(--accent-primary)] font-medium hover:underline cursor-pointer"
          >
            {t.home.backupBtn}
          </button>
        </footer>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md pb-safe">
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                    isActive ? 'text-[var(--accent-primary)] font-semibold' : 'text-[var(--text-muted)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="relative">
                      <Icon size={21} weight={isActive ? 'fill' : 'regular'} />
                      {item.badge && (
                        <span className="absolute -top-1.5 -end-3 min-w-[18px] h-[16px] px-1 rounded-full bg-[var(--accent-gold)] text-[#fff] text-[10px] font-bold flex items-center justify-center">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] leading-tight text-center px-0.5">
                      {item.to === '/benedictions' && prefs.lang === 'fr' ? 'Brakhot' : item.label}
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <SettingsModal />
    </div>
  );
}
