import { useMemo } from 'react';
import {
  ClockAfternoon,
  Flame,
  MapPin,
  MoonStars,
  SunHorizon,
} from '@phosphor-icons/react';
import { useApp } from '../store/useAppStore';
import {
  CITIES,
  formatTime,
  getNextZman,
  ORDERED_ZMAN_KEYS,
} from '../services/hebcal';

export function ZmanimPage() {
  const { prefs, setPref, t, zmanim, shabbat, city, hebrewDate } = useApp();

  const now = new Date();
  const nextZman = useMemo(() => getNextZman(zmanim?.times, now), [zmanim?.times]);

  const formatCountdown = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h <= 0) return `${m} min`;
    return `${h}h ${String(m).padStart(2, '0')}`;
  };

  return (
    <div className="space-y-8">
      {/* Header + City Picker */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
            {t.zmanim.title}
          </h1>
          <p className="mt-1.5 text-sm sm:text-[15px] text-[var(--text-secondary)]">
            {t.zmanim.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <MapPin size={17} className="text-[var(--accent-primary)] shrink-0" weight="duotone" />
          <select
            value={prefs.cityId}
            onChange={(e) => setPref('cityId', e.target.value)}
            aria-label={t.zmanim.cityLabel}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
          >
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {prefs.lang === 'he' ? c.nameHe : c.nameFr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Top Highlight Grid: Next Zman + Shabbat Times */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Next Zman Countdown */}
        <div className="p-6 rounded-3xl bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] opacity-80">
              {t.zmanim.nextUp}
            </span>
            <ClockAfternoon size={22} weight="duotone" />
          </div>

          {nextZman ? (
            <div>
              <div className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
                {formatTime(nextZman.iso, city.tzid)}
              </div>
              <div className="mt-1 text-base font-semibold">
                {t.zmanim.items[nextZman.key]}
              </div>
              <div className="mt-2 inline-flex px-3 py-1 rounded-full bg-white/15 text-xs font-semibold tabular-nums">
                {formatCountdown(nextZman.diffMinutes)}
              </div>
            </div>
          ) : (
            <div className="text-sm opacity-85">{hebrewDate?.hebrew || '—'}</div>
          )}
        </div>

        {/* This Week's Shabbat Card */}
        <div className="p-6 rounded-3xl bg-[var(--accent-gold-soft)] border border-[var(--accent-gold-border)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-gold)]">
                {t.zmanim.shabbatCardTitle}
              </div>
              <div className="mt-0.5 font-display text-2xl font-semibold text-[var(--text-primary)]">
                {prefs.lang === 'he'
                  ? shabbat?.parashaHe || 'פרשת השבוע'
                  : shabbat?.parasha || 'Paracha'}
              </div>
            </div>
            <Flame size={24} weight="duotone" className="text-[var(--accent-gold)]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)]/85 border border-[var(--accent-gold-border)]">
              <div className="text-[11px] text-[var(--text-muted)]">
                {t.zmanim.candleLighting}
              </div>
              <div className="mt-1 text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {formatTime(shabbat?.candleLighting, city.tzid)}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)]/85 border border-[var(--accent-gold-border)]">
              <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                <MoonStars size={12} />
                <span>{t.zmanim.havdalah}</span>
              </div>
              <div className="mt-1 text-xl font-bold text-[var(--text-primary)] tabular-nums">
                {formatTime(shabbat?.havdalah, city.tzid)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Daily Timeline */}
      <section className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
            <SunHorizon size={18} className="text-[var(--accent-primary)]" weight="duotone" />
            <span>
              {prefs.lang === 'he' ? city.nameHe : city.nameFr} · {hebrewDate?.hebrew || ''}
            </span>
          </div>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {ORDERED_ZMAN_KEYS.map((key) => {
            const iso = zmanim?.times?.[key];
            const timeMs = iso ? new Date(iso).getTime() : 0;
            const isPassed = timeMs > 0 && timeMs < now.getTime();
            const isNext = nextZman?.key === key;

            return (
              <div
                key={key}
                className={`px-6 py-3.5 flex items-center justify-between gap-4 transition-colors ${
                  isNext ? 'bg-[var(--accent-primary-soft)]' : ''
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isNext
                        ? 'bg-[var(--accent-primary)]'
                        : isPassed
                          ? 'bg-[var(--border-strong)]'
                          : 'bg-[var(--accent-gold)]'
                    }`}
                  />
                  <span
                    className={`text-sm ${
                      isNext
                        ? 'font-bold text-[var(--accent-primary)]'
                        : isPassed
                          ? 'text-[var(--text-muted)]'
                          : 'font-medium text-[var(--text-primary)]'
                    }`}
                  >
                    {t.zmanim.items[key]}
                  </span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {isNext && (
                    <span className="hidden sm:inline px-2.5 py-0.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-[11px] font-semibold">
                      {t.zmanim.upcoming}
                    </span>
                  )}
                  <span
                    className={`text-sm sm:text-base font-semibold tabular-nums ${
                      isPassed ? 'text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {formatTime(iso, city.tzid)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
