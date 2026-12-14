import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowCounterClockwise,
  BookOpenText,
  CheckCircle,
  Minus,
  Plus,
  Sparkle,
} from '@phosphor-icons/react';
import { BLESSING_CATEGORIES, BlessingCategory } from '../data/blessings';
import { useApp } from '../store/useAppStore';
import { SiddurDrawer } from '../components/SiddurDrawer';

export function BenedictionsPage() {
  const {
    prefs,
    t,
    todayRecord,
    todayBlessingsTotal,
    incrementBlessing,
    resetTodayBlessings,
    isShabbatToday,
    hebrewDate,
  } = useApp();

  const [activeSiddur, setActiveSiddur] = useState<BlessingCategory | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const pct = Math.min(100, todayBlessingsTotal);
  const remaining = Math.max(0, 100 - todayBlessingsTotal);
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const milestoneText =
    todayBlessingsTotal >= 100
      ? t.benedictions.milestones.m100
      : todayBlessingsTotal >= 75
        ? t.benedictions.milestones.m75
        : todayBlessingsTotal >= 50
          ? t.benedictions.milestones.m50
          : todayBlessingsTotal >= 25
            ? t.benedictions.milestones.m25
            : null;

  const amidaStep = isShabbatToday ? 7 : 19;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-3 flex-wrap">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              {t.benedictions.title}
            </h1>
            <span className="font-hebrew text-xl sm:text-2xl text-[var(--accent-primary)] font-medium">
              מאה ברכות
            </span>
          </div>
          <p className="mt-1.5 text-sm sm:text-[15px] text-[var(--text-secondary)]">
            {t.benedictions.subtitle}
          </p>
        </div>
        <div className="text-xs sm:text-sm font-hebrew text-[var(--text-muted)]">
          {hebrewDate?.hebrew || ''}
        </div>
      </div>

      {/* Main Radial Progress Card */}
      <section className="p-6 sm:p-7 rounded-3xl bg-[var(--accent-gold-soft)] border border-[var(--accent-gold-border)] shadow-[var(--shadow-card)]">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            {/* Circular SVG Gauge */}
            <div className="relative w-28 h-28 shrink-0">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 104 104">
                <circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  stroke="var(--bg-surface)"
                  strokeWidth="8"
                  opacity="0.7"
                />
                <motion.circle
                  cx="52"
                  cy="52"
                  r={radius}
                  fill="none"
                  stroke={todayBlessingsTotal >= 100 ? 'var(--accent-primary)' : 'var(--accent-gold)'}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset }}
                  transition={{ type: 'spring', stiffness: 120, damping: 22 }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-bold tabular-nums leading-none text-[var(--text-primary)]">
                  {todayBlessingsTotal}
                </span>
                <span className="text-[11px] font-medium text-[var(--text-muted)]">/ 100</span>
              </div>
            </div>

            <div className="space-y-1.5">
              {todayBlessingsTotal >= 100 ? (
                <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)]">
                  <CheckCircle size={18} weight="fill" />
                  <span>{t.benedictions.goalReached}</span>
                </div>
              ) : (
                <div className="text-base sm:text-lg font-semibold text-[var(--text-primary)]">
                  <span className="tabular-nums">{remaining}</span> {t.benedictions.remaining}
                </div>
              )}

              <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
                {isShabbatToday ? t.benedictions.shabbatRule : t.benedictions.weekdayRule}
              </div>

              {milestoneText && (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-surface)]/80 text-xs font-semibold text-[var(--accent-gold)]">
                  <Sparkle size={13} weight="fill" />
                  <span>{milestoneText}</span>
                </div>
              )}
            </div>
          </div>

          {/* Quick-Add Presets */}
          <div className="w-full sm:w-auto flex flex-col items-stretch sm:items-end gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {t.benedictions.quickPresets}
            </span>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <button
                type="button"
                onClick={() => incrementBlessing('morning', 15)}
                className="px-3.5 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-text)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] transition-all active:scale-[0.97] cursor-pointer"
              >
                {t.benedictions.presetMorning}
              </button>
              <button
                type="button"
                onClick={() => incrementBlessing('amida', amidaStep)}
                className="px-3.5 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-text)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] transition-all active:scale-[0.97] cursor-pointer"
              >
                {isShabbatToday ? t.benedictions.presetAmidaShabbat : t.benedictions.presetAmidaWeek}
              </button>
              <button
                type="button"
                onClick={() => incrementBlessing('birkat_hamazon', 4)}
                className="px-3.5 py-2 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-text)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-primary)] transition-all active:scale-[0.97] cursor-pointer"
              >
                {t.benedictions.presetBirkat}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* All 10 Blessing Categories */}
      <section className="space-y-3">
        {BLESSING_CATEGORIES.map((cat) => {
          const count = todayRecord.blessings[cat.id] || 0;
          const quickNum =
            cat.id === 'amida'
              ? amidaStep
              : cat.quickStep;

          return (
            <div
              key={cat.id}
              className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <h3 className="text-[15px] sm:text-base font-semibold text-[var(--text-primary)]">
                    {prefs.lang === 'he' ? cat.titleHe : cat.titleFr}
                  </h3>
                  <span className="font-hebrew text-base text-[var(--accent-primary)] font-medium">
                    {prefs.lang === 'he' ? cat.titleFr : cat.titleHe}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                  {prefs.lang === 'he' ? cat.descHe : cat.descFr}
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveSiddur(cat)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    <BookOpenText size={14} weight="duotone" />
                    <span>{t.benedictions.readSiddur}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                {quickNum && (
                  <button
                    type="button"
                    onClick={() => incrementBlessing(cat.id, quickNum)}
                    className="px-3 py-2 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] text-xs font-bold tabular-nums transition-colors active:scale-[0.96] cursor-pointer"
                  >
                    +{quickNum}
                  </button>
                )}

                <div className="inline-flex items-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] p-1">
                  <button
                    type="button"
                    disabled={count <= 0}
                    onClick={() => incrementBlessing(cat.id, -1)}
                    aria-label="Retirer 1"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Minus size={15} weight="bold" />
                  </button>
                  <span className="min-w-[40px] text-center text-base font-bold tabular-nums text-[var(--text-primary)]">
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => incrementBlessing(cat.id, 1)}
                    aria-label="Ajouter 1"
                    className="w-9 h-9 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-text)] flex items-center justify-center transition-all active:scale-[0.94] cursor-pointer"
                  >
                    <Plus size={15} weight="bold" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Reset Today Button */}
      {todayBlessingsTotal > 0 && (
        <div className="flex justify-end">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <ArrowCounterClockwise size={14} />
              <span>{t.benedictions.resetToday}</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs">
              <span className="text-[var(--text-secondary)]">{t.benedictions.resetConfirm}</span>
              <button
                type="button"
                onClick={() => {
                  resetTodayBlessings();
                  setConfirmReset(false);
                }}
                className="font-semibold text-red-600 hover:underline cursor-pointer"
              >
                OK
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="font-medium text-[var(--text-muted)] hover:underline cursor-pointer"
              >
                {t.settings.close}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Verbatim Sefaria Siddur Edot HaMizrach Drawer */}
      <SiddurDrawer
        category={activeSiddur}
        onClose={() => setActiveSiddur(null)}
        onAddCount={incrementBlessing}
      />
    </div>
  );
}
