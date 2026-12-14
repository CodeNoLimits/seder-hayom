import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  DownloadSimple,
  Moon,
  Scroll,
  Sun,
  UploadSimple,
  X,
} from '@phosphor-icons/react';
import { Minhag, ThemeMode, useApp } from '../store/useAppStore';
import { CITIES } from '../services/hebcal';

export function SettingsModal() {
  const { prefs, setPref, t, settingsOpen, setSettingsOpen, exportBackup, importBackup } = useApp();
  const [importStatus, setImportStatus] = useState<'idle' | 'ok' | 'err'>('idle');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seder-hayom-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importBackup(String(reader.result || ''));
      setImportStatus(ok ? 'ok' : 'err');
      setTimeout(() => setImportStatus('idle'), 3500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const themes: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
    { id: 'light', label: t.topbar.themeLight, icon: Sun },
    { id: 'sepia', label: t.topbar.themeSepia, icon: Scroll },
    { id: 'dark', label: t.topbar.themeDark, icon: Moon },
  ];

  const minhags: Array<{ id: Minhag; label: string }> = [
    { id: 'marocain', label: t.settings.minhagMarocain },
    { id: 'sefarade', label: t.settings.minhagSefarade },
    { id: 'ashkenaze', label: t.settings.minhagAshkenaze },
  ];

  return (
    <AnimatePresence>
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSettingsOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-2xl p-6 sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                  {t.settings.title}
                </h2>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">{t.settings.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label={t.settings.close}
              >
                <X size={18} />
              </button>
            </div>

            <div className="py-5 space-y-6">
              {/* Theme Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2.5">
                  {t.settings.themeLabel}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {themes.map((th) => {
                    const Icon = th.icon;
                    const active = prefs.theme === th.id;
                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => setPref('theme', th.id)}
                        className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-medium transition-all cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <Icon size={16} weight={active ? 'fill' : 'regular'} />
                        <span>{th.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* City Selector */}
              <div>
                <label
                  htmlFor="city-select"
                  className="block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2"
                >
                  {t.settings.cityLabel}
                </label>
                <select
                  id="city-select"
                  value={prefs.cityId}
                  onChange={(e) => setPref('cityId', e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                >
                  {CITIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {prefs.lang === 'he' ? c.nameHe : c.nameFr} (
                      {c.diaspora ? t.settings.diaspora : t.settings.israel})
                    </option>
                  ))}
                </select>
              </div>

              {/* Minhag Selector */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2.5">
                  {t.settings.minhagLabel}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {minhags.map((m) => {
                    const active = prefs.minhag === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPref('minhag', m.id)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-medium text-center transition-all cursor-pointer ${
                          active
                            ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold'
                            : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                        }`}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Shabbat Streak Grace Toggle */}
              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.settings.shabbatGraceLabel}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {t.settings.shabbatGraceDesc}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs.shabbatGrace}
                  onClick={() => setPref('shabbatGrace', !prefs.shabbatGrace)}
                  className={`w-12 h-7 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                    prefs.shabbatGrace ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-strong)]'
                  }`}
                >
                  <span
                    className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform ${
                      prefs.shabbatGrace
                        ? prefs.lang === 'he'
                          ? '-translate-x-5'
                          : 'translate-x-5'
                        : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Local Backup Export / Import */}
              <div className="p-4 rounded-2xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] space-y-3">
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t.settings.backupTitle}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {t.settings.backupDesc}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
                  >
                    <DownloadSimple size={15} />
                    <span>{t.settings.exportBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
                  >
                    <UploadSimple size={15} />
                    <span>{t.settings.importBtn}</span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="application/json"
                    onChange={handleImport}
                    className="hidden"
                  />
                </div>
                {importStatus === 'ok' && (
                  <p className="text-xs font-medium text-[var(--accent-primary)] flex items-center gap-1.5">
                    <Check size={14} weight="bold" />
                    {t.settings.importSuccess}
                  </p>
                )}
                {importStatus === 'err' && (
                  <p className="text-xs font-medium text-red-600">{t.settings.importError}</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
