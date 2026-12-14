import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Fire,
  NotePencil,
  Sun,
  Trophy,
} from '@phosphor-icons/react';
import { useApp } from '../store/useAppStore';
import { getTrackById } from '../data/tracks';

export function HistoryPage() {
  const {
    prefs,
    t,
    days,
    notes,
    currentStreak,
    bestStreak,
    totalStudiesAllTime,
    totalBlessingsAllTime,
  } = useApp();

  const [tab, setTab] = useState<'daily' | 'monthly' | 'notes'>('daily');
  const [monthCursor, setMonthCursor] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  // 12-week heatmap (84 days ending today)
  const heatmapDays = useMemo(() => {
    const list: Array<{ iso: string; level: number; studies: number; blessings: number }> = [];
    const today = new Date();
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const rec = days[iso];
      const studies = rec?.completedTracks.length || 0;
      const blessings = rec
        ? Object.values(rec.blessings).reduce((a, b) => a + (b || 0), 0)
        : 0;
      const score = studies * 15 + blessings;
      const level =
        score === 0 ? 0 : score < 30 ? 1 : score < 80 ? 2 : score < 140 ? 3 : 4;
      list.push({ iso, level, studies, blessings });
    }
    return list;
  }, [days]);

  const monthKey = `${monthCursor.getFullYear()}-${String(monthCursor.getMonth() + 1).padStart(2, '0')}`;
  const isCurrentMonth =
    monthCursor.getFullYear() === new Date().getFullYear() &&
    monthCursor.getMonth() === new Date().getMonth();

  const monthLabel = new Intl.DateTimeFormat(prefs.lang === 'he' ? 'he-IL' : 'fr-FR', {
    month: 'long',
    year: 'numeric',
  }).format(monthCursor);

  const monthEntries = useMemo(() => {
    return Object.entries(days)
      .filter(([iso, rec]) => {
        if (!iso.startsWith(monthKey)) return false;
        const b = Object.values(rec.blessings).reduce((a, n) => a + (n || 0), 0);
        return rec.completedTracks.length > 0 || b > 0;
      })
      .sort(([a], [b]) => b.localeCompare(a));
  }, [days, monthKey]);

  const monthTotals = useMemo(() => {
    let studies = 0;
    let blessings = 0;
    let minutes = 0;
    for (const [, rec] of monthEntries) {
      studies += rec.completedTracks.length;
      blessings += Object.values(rec.blessings).reduce((a, n) => a + (n || 0), 0);
      minutes += rec.studyMinutes || 0;
    }
    return { studies, blessings, minutes, activeDays: monthEntries.length };
  }, [monthEntries]);

  const sortedNotes = useMemo(
    () => Object.values(notes).sort((a, b) => b.updatedAt - a.updatedAt),
    [notes]
  );

  const levelColor = (level: number) => {
    switch (level) {
      case 0:
        return 'var(--bg-subtle)';
      case 1:
        return 'rgba(27, 67, 50, 0.25)';
      case 2:
        return 'rgba(27, 67, 50, 0.5)';
      case 3:
        return 'rgba(27, 67, 50, 0.78)';
      default:
        return 'var(--accent-primary)';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          {t.history.title}
        </h1>
        <p className="mt-1.5 text-sm sm:text-[15px] text-[var(--text-secondary)]">
          {t.history.subtitle}
        </p>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Fire size={15} className="text-[var(--accent-gold)]" weight="fill" />
            <span>{t.history.currentStreak}</span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {currentStreak}{' '}
            <span className="text-sm font-sans font-normal text-[var(--text-muted)]">
              {currentStreak <= 1 ? t.home.day : t.home.days}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Trophy size={15} className="text-[var(--accent-gold)]" weight="duotone" />
            <span>{t.history.bestStreak}</span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {bestStreak}{' '}
            <span className="text-sm font-sans font-normal text-[var(--text-muted)]">
              {bestStreak <= 1 ? t.home.day : t.home.days}
            </span>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <BookOpenText size={15} className="text-[var(--accent-primary)]" weight="duotone" />
            <span>{t.history.totalStudies}</span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {totalStudiesAllTime}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Sun size={15} className="text-[var(--accent-gold)]" weight="duotone" />
            <span>{t.history.totalBlessings}</span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
            {totalBlessingsAllTime}
          </div>
        </div>
      </div>

      {/* 12-Week Consistency Heatmap */}
      <section className="p-6 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            {t.history.heatmapTitle}
          </h2>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <span>{t.history.heatmapLess}</span>
            {[0, 1, 2, 3, 4].map((lv) => (
              <span
                key={lv}
                className="w-3 h-3 rounded-[3px]"
                style={{ backgroundColor: levelColor(lv) }}
              />
            ))}
            <span>{t.history.heatmapMore}</span>
          </div>
        </div>

        <div className="grid grid-flow-col grid-rows-7 gap-1.5 overflow-x-auto pb-1">
          {heatmapDays.map((cell) => (
            <div
              key={cell.iso}
              title={`${cell.iso} · ${cell.studies} ${t.history.studiesUnit} · ${cell.blessings} ${t.history.blessingsUnit}`}
              className="w-4 h-4 sm:w-5 sm:h-5 rounded-[4px] transition-transform hover:scale-110"
              style={{ backgroundColor: levelColor(cell.level) }}
            />
          ))}
        </div>
      </section>

      {/* Tabs + Month Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] self-start">
          {(
            [
              ['daily', t.history.tabDaily],
              ['monthly', t.history.tabMonthly],
              ['notes', t.history.tabNotes],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                tab === id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab !== 'notes' && (
          <div className="inline-flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() =>
                setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
              }
              aria-label={t.history.prevMonth}
              className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowLeft size={14} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
            </button>
            <span className="min-w-[130px] text-center text-sm font-semibold capitalize text-[var(--text-primary)]">
              {monthLabel}
            </span>
            <button
              type="button"
              disabled={isCurrentMonth}
              onClick={() =>
                setMonthCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
              }
              aria-label={t.history.nextMonth}
              className="w-8 h-8 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
            >
              <ArrowRight size={14} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
            </button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {tab === 'notes' ? (
        sortedNotes.length === 0 ? (
          <div className="p-10 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center space-y-2">
            <NotePencil size={28} className="mx-auto text-[var(--text-muted)]" weight="duotone" />
            <p className="text-sm text-[var(--text-secondary)]">{t.history.noNotes}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedNotes.map((n) => {
              const tr = getTrackById(n.trackId);
              return (
                <div
                  key={n.id}
                  className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--accent-primary)]">
                      {tr ? (prefs.lang === 'he' ? tr.titleHe : tr.titleFr) : n.trackId}
                    </span>
                    <span>{n.date}</span>
                  </div>
                  <p className="text-sm text-[var(--text-primary)] whitespace-pre-line leading-relaxed">
                    {n.text}
                  </p>
                </div>
              );
            })}
          </div>
        )
      ) : monthEntries.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center space-y-4">
          <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            {t.history.emptyTitle}
          </h3>
          <p className="text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            {t.history.emptyDesc}
          </p>
          <Link
            to="/etudes"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-sm font-semibold"
          >
            <span>{t.history.goToStudies}</span>
          </Link>
        </div>
      ) : tab === 'monthly' ? (
        <div className="p-6 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[var(--bg-canvas)]">
            <div className="text-xs text-[var(--text-muted)]">{t.history.totalStudies}</div>
            <div className="mt-1 font-display text-3xl font-bold text-[var(--accent-primary)] tabular-nums">
              {monthTotals.studies}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-canvas)]">
            <div className="text-xs text-[var(--text-muted)]">{t.history.totalBlessings}</div>
            <div className="mt-1 font-display text-3xl font-bold text-[var(--accent-gold)] tabular-nums">
              {monthTotals.blessings}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[var(--bg-canvas)]">
            <div className="text-xs text-[var(--text-muted)]">{t.home.studyTimeLabel}</div>
            <div className="mt-1 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums">
              {monthTotals.minutes} {t.home.minutesShort}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {monthEntries.map(([iso, rec]) => {
            const bTotal = Object.values(rec.blessings).reduce((a, n) => a + (n || 0), 0);
            const niceDate = new Intl.DateTimeFormat(prefs.lang === 'he' ? 'he-IL' : 'fr-FR', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            }).format(new Date(iso + 'T12:00:00'));

            return (
              <div
                key={iso}
                className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold capitalize text-[var(--text-primary)]">
                    {niceDate}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {rec.completedTracks.map((tid) => {
                      const tr = getTrackById(tid);
                      return (
                        <span
                          key={tid}
                          className="px-2.5 py-0.5 rounded-full bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] text-xs font-medium"
                        >
                          {tr ? (prefs.lang === 'he' ? tr.titleHe : tr.titleFr) : tid}
                        </span>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-semibold shrink-0">
                  <span className="text-[var(--accent-gold)] tabular-nums">
                    {bTotal} / 100 {t.history.blessingsUnit}
                  </span>
                  {rec.studyMinutes > 0 && (
                    <span className="text-[var(--text-muted)] tabular-nums">
                      {rec.studyMinutes} {t.home.minutesShort}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
