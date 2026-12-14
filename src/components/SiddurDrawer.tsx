import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowSquareOut,
  Minus,
  Plus,
  TextAa,
  X,
} from '@phosphor-icons/react';
import { BlessingCategory } from '../data/blessings';
import { fetchSefariaText, SefariaLoadedText } from '../services/sefaria';
import { useApp } from '../store/useAppStore';

interface SiddurDrawerProps {
  category: BlessingCategory | null;
  onClose: () => void;
  onAddCount: (categoryId: string, delta: number) => void;
}

export function SiddurDrawer({ category, onClose, onAddCount }: SiddurDrawerProps) {
  const { prefs, setPref, t } = useApp();
  const [data, setData] = useState<SefariaLoadedText | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!category) return;
    let active = true;
    setLoading(true);
    setError(false);
    setData(null);

    fetchSefariaText(category.sefariaRef, false)
      .then((res) => {
        if (active) setData(res);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category]);

  return (
    <AnimatePresence>
      {category && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={prefs.lang === 'he' ? category.titleHe : category.titleFr}
            initial={{ x: prefs.lang === 'he' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: prefs.lang === 'he' ? '-100%' : '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="relative w-full max-w-xl bg-[var(--bg-surface)] border-s border-[var(--border-subtle)] shadow-2xl flex flex-col h-[100dvh]"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-primary)]">
                  {t.benedictions.siddurDrawerTitle}
                </div>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--text-primary)]">
                  {prefs.lang === 'he' ? category.titleHe : category.titleFr}
                </h2>
                <p className="font-hebrew text-base text-[var(--text-secondary)]">
                  {prefs.lang === 'he' ? category.sefariaLabelHe : category.sefariaLabelFr}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label={t.settings.close}
              >
                <X size={18} />
              </button>
            </div>

            {/* Font size toolbar */}
            <div className="px-6 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>{t.benedictions.siddurSource}</span>
              <div className="inline-flex items-center gap-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-full px-2 py-1">
                <button
                  type="button"
                  onClick={() => setPref('fontSize', Math.max(16, prefs.fontSize - 2))}
                  className="p-1 hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Réduire"
                >
                  <Minus size={13} />
                </button>
                <TextAa size={15} className="mx-1 text-[var(--text-primary)]" />
                <button
                  type="button"
                  onClick={() => setPref('fontSize', Math.min(34, prefs.fontSize + 2))}
                  className="p-1 hover:text-[var(--text-primary)] cursor-pointer"
                  aria-label="Agrandir"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {loading && (
                <div className="space-y-4">
                  <div className="h-6 w-3/4 ms-auto rounded-lg skeleton" />
                  <div className="h-6 w-full rounded-lg skeleton" />
                  <div className="h-6 w-5/6 ms-auto rounded-lg skeleton" />
                  <div className="h-6 w-full rounded-lg skeleton" />
                </div>
              )}

              {error && (
                <div className="p-6 rounded-2xl bg-[var(--bg-subtle)] text-center space-y-3">
                  <p className="text-sm text-[var(--text-secondary)]">{t.reader.errorLoad}</p>
                </div>
              )}

              {!loading && data && (
                <div className="space-y-5">
                  {data.segments.map((seg, i) => (
                    <p
                      key={i}
                      className="hebrew-reading text-[var(--text-primary)] whitespace-pre-line pb-4 border-b border-[var(--border-subtle)]/70 last:border-b-0"
                      style={{ fontSize: `${prefs.fontSize}px` }}
                    >
                      {seg.he}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Sticky Bottom Bar */}
            <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-center justify-between gap-3 pb-safe">
              {data ? (
                <a
                  href={data.sefariaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                >
                  <span>{t.benedictions.openOnSefaria}</span>
                  <ArrowSquareOut size={14} />
                </a>
              ) : (
                <span />
              )}

              <button
                type="button"
                onClick={() => {
                  onAddCount(category.id, 1);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-text)] text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer"
              >
                <Plus size={16} weight="bold" />
                <span>{t.benedictions.addOneAndClose}</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
