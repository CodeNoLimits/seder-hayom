import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle, Sparkle } from '@phosphor-icons/react';
import { CORE_TRACKS, TrackCategory, TIKKUN_HAKLALI_PSALMS } from '../data/tracks';
import { useApp } from '../store/useAppStore';
import { TrackIcon } from '../components/TrackIcon';
import { getTrackRef } from '../services/sefaria';

export function StudiesPage() {
  const { prefs, t, todayRecord, hebrewDate, calendarInfo } = useApp();
  const [filter, setFilter] = useState<'all' | TrackCategory>('all');

  const filtered =
    filter === 'all' ? CORE_TRACKS : CORE_TRACKS.filter((tr) => tr.category === filter);

  const tikkunDoneCount = (todayRecord.tikkunPsalms || []).length;

  const filters: Array<{ id: 'all' | TrackCategory; label: string }> = [
    { id: 'all', label: t.studies.filterAll },
    { id: 'tanakh', label: t.studies.filterTanakh },
    { id: 'halakha', label: t.studies.filterHalakha },
    { id: 'breslev', label: t.studies.filterBreslev },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
          {t.studies.title}
        </h1>
        <p className="mt-1.5 text-sm sm:text-[15px] text-[var(--text-secondary)]">
          {t.studies.subtitle}
        </p>
      </div>

      {/* Featured Breslev Bonus: Tikkun HaKlali */}
      <Link
        to="/lecture/tikkun"
        className="block p-6 rounded-3xl bg-[var(--accent-primary)] text-[var(--accent-primary-text)] shadow-[var(--shadow-elevated)] relative overflow-hidden group transition-transform duration-200 hover:-translate-y-0.5"
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
              <Sparkle size={14} weight="fill" />
              <span>{t.studies.tikkunBadge}</span>
            </div>
            <div className="flex items-baseline gap-3">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold">
                {t.studies.tikkunTitle}
              </h2>
              <span className="font-hebrew text-xl opacity-90">תיקון הכללי</span>
            </div>
            <p className="text-sm opacity-85">{t.studies.tikkunDesc}</p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
            <div className="text-end">
              <div className="font-display text-3xl font-bold tabular-nums leading-none">
                {tikkunDoneCount} / {TIKKUN_HAKLALI_PSALMS.length}
              </div>
              <div className="text-xs opacity-80 mt-1">{t.reader.tikkunProgress}</div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#1b4332] text-xs font-semibold">
              <span>{t.studies.openTrack}</span>
              <ArrowRight size={14} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
            </span>
          </div>
        </div>
      </Link>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Study Track Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((track) => {
          const done = todayRecord.completedTracks.includes(track.id);
          const todayRef = getTrackRef(track.id, {
            hebrewDay: hebrewDate?.hd,
            parashaRef: calendarInfo?.parashaRef,
            parashaEn: calendarInfo?.parashaEn,
          });
          return (
            <Link
              key={track.id}
              to={`/lecture/${track.id}`}
              className="group p-6 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center"
                  style={{ backgroundColor: track.accentBg, color: track.accentText }}
                >
                  <TrackIcon id={track.id} size={22} />
                </div>
                <div className="flex items-center gap-2">
                  {done && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] text-xs font-semibold">
                      <CheckCircle size={14} weight="fill" />
                      {t.studies.completedToday}
                    </span>
                  )}
                  <span className="text-xs font-mono text-[var(--text-muted)]">{track.number}</span>
                </div>
              </div>

              <div>
                <div className="font-hebrew text-xl font-semibold text-[var(--text-primary)]">
                  {track.titleHe}
                </div>
                <div className="mt-0.5 text-base font-semibold text-[var(--accent-primary)]">
                  {track.titleFr}
                </div>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  {prefs.lang === 'he' ? track.subtitleHe : track.subtitleFr}
                </p>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="truncate max-w-[65%] font-medium">{todayRef}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] whitespace-nowrap">
                  <span>{track.minutes} {t.home.minutesShort}</span>
                  <ArrowRight size={13} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
