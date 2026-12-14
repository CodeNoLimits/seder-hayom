import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  Clock,
  Fire,
  Flame,
  Leaf,
  Sparkle,
  Sun,
} from '@phosphor-icons/react';
import { useApp } from '../store/useAppStore';
import { CORE_TRACKS, STUDY_TRACKS } from '../data/tracks';
import { TrackIcon } from '../components/TrackIcon';
import { formatTime } from '../services/hebcal';

export function HomePage() {
  const {
    prefs,
    t,
    todayRecord,
    todayBlessingsTotal,
    currentStreak,
    hebrewDate,
    calendarInfo,
    shabbat,
    city,
    lastTrack,
  } = useApp();

  const completedCoreCount = CORE_TRACKS.filter((tr) =>
    todayRecord.completedTracks.includes(tr.id)
  ).length;
  const corePercent = Math.round((completedCoreCount / CORE_TRACKS.length) * 100);
  const blessingsPercent = Math.min(100, todayBlessingsTotal);

  const todayFormatted = new Intl.DateTimeFormat(prefs.lang === 'he' ? 'he-IL' : 'fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const resumeTrack =
    STUDY_TRACKS.find((tr) => !todayRecord.completedTracks.includes(tr.id)) ||
    STUDY_TRACKS.find((tr) => tr.id === lastTrack) ||
    STUDY_TRACKS[0];

  const minhagLabel =
    prefs.minhag === 'marocain'
      ? t.settings.minhagMarocain
      : prefs.minhag === 'sefarade'
        ? t.settings.minhagSefarade
        : t.settings.minhagAshkenaze;

  const parashaDisplay =
    prefs.lang === 'he'
      ? shabbat?.parashaHe || calendarInfo?.parashaHe || 'ויגש'
      : shabbat?.parasha || calendarInfo?.parashaEn || 'Vayigash';

  return (
    <div className="space-y-8">
      {/* Top Greeting + Hebrew Date */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-[42px] font-semibold tracking-tight leading-[1.08] text-[var(--text-primary)]">
            {t.home.title}
          </h1>
          <p className="mt-1.5 text-[15px] text-[var(--text-secondary)]">{t.home.subtitle}</p>
        </div>

        <div className="sm:text-end">
          <div className="font-hebrew text-xl sm:text-2xl font-semibold text-[var(--accent-primary)]">
            {hebrewDate?.hebrew || 'ד׳ טֵבֵת תשפ״ז'}
          </div>
          <div className="text-xs sm:text-sm text-[var(--text-muted)] capitalize">
            {todayFormatted}
          </div>
        </div>
      </div>

      {/* Bespoke Editorial Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] shadow-[var(--shadow-card)] min-h-[250px] sm:min-h-[280px] flex items-center"
      >
        <img
          src={`${import.meta.env.BASE_URL}hero-seder-hayom.jpg`}
          alt="Seder Hayom"
          className={`absolute inset-0 w-full h-full object-cover object-right select-none transition-opacity duration-300 ${
            prefs.theme === 'dark' ? 'opacity-40' : 'opacity-100'
          }`}
        />
        {/* Theme-aware protective scrim for WCAG AAA legibility in Light, Sepia, and Dark modes */}
        <div
          className="absolute inset-0"
          style={{
            background:
              prefs.theme === 'dark'
                ? prefs.lang === 'he'
                  ? 'linear-gradient(270deg, rgba(16,25,21,0.97) 0%, rgba(16,25,21,0.88) 48%, rgba(16,25,21,0.35) 100%)'
                  : 'linear-gradient(90deg, rgba(16,25,21,0.97) 0%, rgba(16,25,21,0.88) 48%, rgba(16,25,21,0.35) 100%)'
                : prefs.lang === 'he'
                  ? 'linear-gradient(270deg, rgba(246,244,238,0.96) 0%, rgba(246,244,238,0.88) 46%, rgba(246,244,238,0.18) 100%)'
                  : 'linear-gradient(90deg, rgba(246,244,238,0.96) 0%, rgba(246,244,238,0.88) 46%, rgba(246,244,238,0.18) 100%)',
          }}
        />

        <div className="relative z-10 p-6 sm:p-10 max-w-lg">
          <h2
            className={`font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.12] ${
              prefs.theme === 'dark' ? 'text-[#edf3ef]' : 'text-[#14211a]'
            }`}
          >
            {t.home.heroTitle}
          </h2>
          <p
            className={`mt-3 text-sm sm:text-[15px] leading-relaxed max-w-[42ch] ${
              prefs.theme === 'dark' ? 'text-[#b6c9be]' : 'text-[#3a4b41]'
            }`}
          >
            {t.home.heroSubtitle}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to={`/lecture/${resumeTrack.id}`}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-text)] text-sm font-semibold shadow-sm transition-all active:scale-[0.98] whitespace-nowrap"
            >
              <span>
                {completedCoreCount > 0 ? `${t.home.continueReading} · ${prefs.lang === 'he' ? resumeTrack.titleHe : resumeTrack.titleFr}` : t.home.startReading}
              </span>
              <ArrowRight size={16} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
            </Link>

            <Link
              to="/lecture/tikkun"
              className={`inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-semibold transition-all whitespace-nowrap backdrop-blur-sm border ${
                prefs.theme === 'dark'
                  ? 'bg-[#1b2a23]/85 hover:bg-[#24362d] text-[#edf3ef] border-[#324a3e]'
                  : 'bg-white/85 hover:bg-white text-[#1b4332] border-[#cdd6c5]'
              }`}
            >
              <Sparkle size={16} weight="duotone" className="text-[var(--accent-gold)]" />
              <span>{t.studies.tikkunTitle}</span>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* 4-Item Context Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
            <CalendarBlank size={18} weight="duotone" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--text-muted)]">
              {prefs.lang === 'he' ? t.home.parashaLabel : 'Paracha'}
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
              {parashaDisplay}
            </div>
          </div>
        </div>

        <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
            <Leaf size={18} weight="duotone" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--text-muted)]">
              {prefs.lang === 'he' ? t.home.traditionLabel : 'Minhag'}
            </div>
            <div className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] leading-tight">
              {minhagLabel}
            </div>
          </div>
        </div>

        <Link
          to="/zmanim"
          className="p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors flex items-center gap-3"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] flex items-center justify-center shrink-0">
            <Flame size={18} weight="duotone" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--text-muted)] truncate">
              {t.home.shabbatLabel} · {prefs.lang === 'he' ? city.nameHe : city.nameFr}
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
              {shabbat?.candleLighting ? formatTime(shabbat.candleLighting, city.tzid) : '—'}
            </div>
          </div>
        </Link>

        <div className="p-3.5 sm:p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] flex items-center justify-center shrink-0">
            <Clock size={18} weight="duotone" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[var(--text-muted)]">
              {prefs.lang === 'he' ? t.home.studyTimeLabel : 'Étude du jour'}
            </div>
            <div className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
              {todayRecord.studyMinutes || 0} {t.home.minutesShort}
            </div>
          </div>
        </div>
      </section>

      {/* Bento Progress Overview: Studies + 100 Blessings */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Study Progress Card */}
        <div className="md:col-span-7 p-6 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                {t.home.progressTitle}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)] tabular-nums">
                  {completedCoreCount} / {CORE_TRACKS.length}
                </strong>{' '}
                {t.home.studiesCompleted}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--accent-gold-soft)] border border-[var(--accent-gold-border)] text-xs font-semibold text-[var(--accent-gold)]">
              <Fire size={15} weight="fill" />
              <span className="tabular-nums">
                {currentStreak} {currentStreak <= 1 ? t.home.day : t.home.days}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="h-2.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${corePercent}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full rounded-full bg-[var(--accent-primary)]"
              />
            </div>

            {completedCoreCount === CORE_TRACKS.length ? (
              <p className="text-xs font-semibold text-[var(--accent-primary)]">
                {t.home.allDoneBanner}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {CORE_TRACKS.map((tr) => {
                  const done = todayRecord.completedTracks.includes(tr.id);
                  return (
                    <Link
                      key={tr.id}
                      to={`/lecture/${tr.id}`}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                        done
                          ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {done && <CheckCircle size={13} weight="fill" />}
                      <span>{prefs.lang === 'he' ? tr.titleHe : tr.titleFr}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* 100 Blessings Highlight Card */}
        <Link
          to="/benedictions"
          className="md:col-span-5 p-6 rounded-3xl bg-[var(--accent-gold-soft)] border border-[var(--accent-gold-border)] shadow-[var(--shadow-card)] flex flex-col justify-between gap-5 group transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                {t.home.blessingsTitle}
              </div>
              <div className="font-hebrew text-sm text-[var(--accent-gold)] font-medium">
                מאה ברכות
              </div>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-[var(--bg-surface)]/80 flex items-center justify-center text-[var(--accent-gold)]">
              <Sun size={22} weight="duotone" />
            </div>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl font-bold text-[var(--accent-gold)] tabular-nums leading-none">
                  {todayBlessingsTotal}
                </span>
                <span className="text-sm font-medium text-[var(--text-secondary)]">/ 100</span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {t.home.blessingsSubtitle}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] group-hover:underline whitespace-nowrap">
              <span>{t.home.openBlessings}</span>
              <ArrowRight size={13} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
            </span>
          </div>

          <div className="h-2 w-full rounded-full bg-[var(--bg-surface)]/70 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${blessingsPercent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full rounded-full bg-[var(--accent-gold)]"
            />
          </div>
        </Link>
      </section>

      {/* Daily Study Tracks Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text-primary)]">
              {t.home.todayStudiesTitle}
            </h2>
            <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
              {t.home.todayStudiesSubtitle}
            </p>
          </div>
          <Link
            to="/etudes"
            className="text-xs sm:text-sm font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
          >
            {t.home.seeAllStudies}
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {CORE_TRACKS.map((track) => {
            const done = todayRecord.completedTracks.includes(track.id);
            return (
              <Link
                key={track.id}
                to={`/lecture/${track.id}`}
                className="group p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: track.accentBg, color: track.accentText }}
                  >
                    <TrackIcon id={track.id} size={20} />
                  </div>
                  <div className="flex items-center gap-2">
                    {done ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] text-[11px] font-semibold">
                        <CheckCircle size={13} weight="fill" />
                        {t.home.doneBadge}
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
                        {track.minutes} {t.home.minutesShort}
                      </span>
                    )}
                    <span className="text-xs font-mono text-[var(--text-muted)]">
                      {track.number}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[16px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      {prefs.lang === 'he' ? track.titleHe : track.titleFr}
                    </h3>
                    <span className="font-hebrew text-base text-[var(--text-secondary)]">
                      {prefs.lang === 'he' ? track.titleFr : track.titleHe}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                    {prefs.lang === 'he' ? track.subtitleHe : track.subtitleFr}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
