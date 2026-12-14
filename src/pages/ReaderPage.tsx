import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowsInSimple,
  ArrowsOutSimple,
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  Check,
  CheckCircle,
  Clock,
  Minus,
  NotePencil,
  Plus,
  TextAa,
  Translate,
} from '@phosphor-icons/react';
import {
  getTrackById,
  STUDY_TRACKS,
  TIKKUN_HAKLALI_PSALMS,
  TrackId,
} from '../data/tracks';
import {
  fetchSefariaText,
  fetchShnaimMikra,
  getDayOfYear,
  getTrackRef,
  SefariaLoadedText,
  SEFER_HAMIDDOT_TOPICS,
  stripCantillation,
} from '../services/sefaria';
import { useApp } from '../store/useAppStore';
import { TrackIcon } from '../components/TrackIcon';

export function ReaderPage() {
  const { studyId } = useParams<{ studyId: string }>();
  const navigate = useNavigate();
  const track = getTrackById(studyId || 'tehilim');

  const {
    prefs,
    setPref,
    t,
    todayRecord,
    toggleTrackCompleted,
    addStudyMinute,
    toggleTikkunPsalm,
    toggleShnaimVerse,
    setLastTrack,
    saveNote,
    getNote,
    hebrewDate,
    calendarInfo,
  } = useApp();

  const [offset, setOffset] = useState(0);
  const [tikkunIdx, setTikkunIdx] = useState(0);
  const [halakhaSub, setHalakhaSub] = useState<'sa' | 'bih' | 'mb'>('sa');
  const [shnaimInteractive, setShnaimInteractive] = useState(true);
  const [focusMode, setFocusMode] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [visibleCount, setVisibleCount] = useState(14);
  const [sessionSeconds, setSessionSeconds] = useState(0);

  const [data, setData] = useState<SefariaLoadedText | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const trackId = (track?.id || 'tehilim') as TrackId;

  // Reset local view state when switching tracks
  useEffect(() => {
    setOffset(0);
    setVisibleCount(14);
    setData(null);
    setLoading(true);
    setHalakhaSub(prefs.minhag === 'ashkenaze' ? 'sa' : 'sa');
    if (track) {
      setLastTrack(track.id);
      setNoteDraft(getNote(track.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId]);

  // Gentle reading timer (adds 1 minute every 60s of active reading)
  useEffect(() => {
    const interval = setInterval(() => {
      setSessionSeconds((s) => {
        const next = s + 1;
        if (next > 0 && next % 60 === 0) {
          addStudyMinute();
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId]);

  const activeRef = useMemo(() => {
    return getTrackRef(trackId, {
      hebrewDay: hebrewDate?.hd,
      parashaRef: calendarInfo?.parashaRef,
      parashaEn: calendarInfo?.parashaEn,
      offset,
      tikkunIndex: tikkunIdx,
      halakhaSub,
    });
  }, [trackId, hebrewDate?.hd, calendarInfo?.parashaRef, calendarInfo?.parashaEn, offset, tikkunIdx, halakhaSub]);

  // Fetch live verbatim text from Sefaria
  useEffect(() => {
    if (!track) return;
    let active = true;
    setLoading(true);
    setError(false);

    const loader =
      track.id === 'mikra'
        ? fetchShnaimMikra(activeRef)
        : track.id === 'halakha' && halakhaSub === 'bih'
          ? fetchSefariaText(activeRef, false).catch(() =>
              fetchSefariaText('Ben Ish Hai, Halachot 1st Year, Bereshit 1', false)
            )
          : fetchSefariaText(activeRef, track.hasFrench);

    loader
      .then((res) => {
        if (active) {
          setData(res);
          setVisibleCount(Math.max(14, Math.min(20, res.segments.length)));
        }
      })
      .catch(() => {
        if (active) {
          setError(true);
          setData(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [track, activeRef, reloadNonce]);

  if (!track) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="text-base text-[var(--text-secondary)]">{t.notFound.desc}</p>
        <Link
          to="/etudes"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-sm font-semibold"
        >
          {t.reader.backToStudies}
        </Link>
      </div>
    );
  }

  const isCompleted = todayRecord.completedTracks.includes(track.id);
  const tikkunPsalmsRead = todayRecord.tikkunPsalms || [];
  const currentTikkunPsalm = TIKKUN_HAKLALI_PSALMS[tikkunIdx];

  const currentIdx = STUDY_TRACKS.findIndex((tr) => tr.id === track.id);
  const nextTrack = STUDY_TRACKS[(currentIdx + 1) % STUDY_TRACKS.length];

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const renderHebrew = (text: string) =>
    prefs.showCantillation ? text : stripCantillation(text);

  const visibleSegments = data ? data.segments.slice(0, visibleCount) : [];
  const remainingSegments = data ? Math.max(0, data.segments.length - visibleCount) : 0;

  return (
    <div
      className={
        focusMode
          ? 'fixed inset-0 z-40 overflow-y-auto bg-[var(--bg-canvas)] px-4 sm:px-8 py-6'
          : 'space-y-6'
      }
    >
      <div className={focusMode ? 'max-w-3xl mx-auto space-y-6 pb-20' : 'space-y-6'}>
        {/* Top Breadcrumb + Timer */}
        <div className="flex items-center justify-between gap-3">
          <Link
            to="/etudes"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={16} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
            <span>{t.reader.backToStudies}</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)] tabular-nums">
              <Clock size={13} />
              <span>{formatTimer(sessionSeconds)}</span>
            </span>
            <button
              type="button"
              onClick={() => setFocusMode((f) => !f)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {focusMode ? <ArrowsInSimple size={14} /> : <ArrowsOutSimple size={14} />}
              <span className="hidden sm:inline">
                {focusMode ? t.reader.exitFocus : t.reader.focusMode}
              </span>
            </button>
          </div>
        </div>

        {/* Title Header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
              {t.reader.dailyReading} · {hebrewDate?.hebrew || ''}
            </div>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)]">
              {prefs.lang === 'he' ? track.titleHe : track.titleFr}
            </h1>
            <div className="mt-0.5 font-hebrew text-xl text-[var(--accent-primary)]">
              {data?.heRef || track.titleHe}
            </div>
          </div>
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: track.accentBg, color: track.accentText }}
          >
            <TrackIcon id={track.id} size={24} />
          </div>
        </div>

        {/* Special Sub-Controls per Track */}
        {track.id === 'tikkun' && (
          <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--text-secondary)]">{t.reader.tikkunProgress}</span>
              <span className="text-[var(--accent-primary)] tabular-nums">
                {tikkunPsalmsRead.length} / {TIKKUN_HAKLALI_PSALMS.length}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {TIKKUN_HAKLALI_PSALMS.map((pNum, idx) => {
                const active = idx === tikkunIdx;
                const done = tikkunPsalmsRead.includes(pNum);
                return (
                  <button
                    key={pNum}
                    type="button"
                    onClick={() => setTikkunIdx(idx)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                        : done
                          ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {done && <Check size={12} weight="bold" />}
                    <span>{pNum}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {track.id === 'halakha' && (
          <div className="space-y-2.5">
            <div className="inline-flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
              {(
                [
                  ['sa', t.reader.halakhaTabs.sa],
                  ['bih', t.reader.halakhaTabs.bih],
                  ['mb', t.reader.halakhaTabs.mb],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setHalakhaSub(key)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    halakhaSub === key
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {halakhaSub === 'bih' && (
              <p className="text-xs text-[var(--accent-primary)] font-medium">
                {t.reader.benIshHaiNote}
              </p>
            )}
            {halakhaSub === 'mb' && (
              <p className="text-xs text-[var(--text-muted)]">{t.reader.mbNote}</p>
            )}
          </div>
        )}

        {track.id === 'midot' && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {SEFER_HAMIDDOT_TOPICS.map((topic, idx) => {
              const baseIdx = getDayOfYear(new Date()) % SEFER_HAMIDDOT_TOPICS.length;
              return (
                <button
                  key={topic.key}
                  type="button"
                  onClick={() => setOffset(idx - baseIdx)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    activeRef.includes(`Sefer HaMiddot, ${topic.key}`)
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)] font-semibold'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {prefs.lang === 'he' ? topic.he : `${topic.fr} · ${topic.he}`}
                </button>
              );
            })}
          </div>
        )}

        {/* Reading Studio Controls Toolbar */}
        <div className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          {/* Chapter Navigation */}
          <div className="flex items-center gap-1.5">
            {track.id !== 'tikkun' && (
              <>
                <button
                  type="button"
                  onClick={() => setOffset((o) => o - 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <ArrowLeft size={13} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
                  <span>{t.reader.prevChapter}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOffset((o) => o + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <span>{t.reader.nextChapter}</span>
                  <ArrowRight size={13} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
                </button>
              </>
            )}

            {track.id === 'mikra' && (
              <button
                type="button"
                onClick={() => setShnaimInteractive((v) => !v)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  shnaimInteractive
                    ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                {shnaimInteractive ? t.reader.interactiveView : t.reader.classicView}
              </button>
            )}
          </div>

          {/* Typography & Display Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {track.hasFrench && (
              <button
                type="button"
                onClick={() => setPref('showFrench', !prefs.showFrench)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  prefs.showFrench
                    ? 'bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                }`}
              >
                <Translate size={14} />
                <span>{prefs.showFrench ? t.reader.bilingual : t.reader.hebrewOnly}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setPref('showCantillation', !prefs.showCantillation)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                prefs.showCantillation
                  ? 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-muted)]'
              }`}
            >
              {t.reader.cantillation}
            </button>

            <button
              type="button"
              onClick={() => setNotesOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                notesOpen || noteDraft.trim()
                  ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold-border)] text-[var(--accent-gold)]'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <NotePencil size={14} />
              <span>{t.reader.notes}</span>
            </button>

            <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1">
              <button
                type="button"
                onClick={() => setPref('fontSize', Math.max(16, prefs.fontSize - 2))}
                aria-label="Réduire la taille"
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Minus size={13} />
              </button>
              <TextAa size={15} className="mx-0.5 text-[var(--text-primary)]" />
              <button
                type="button"
                onClick={() => setPref('fontSize', Math.min(34, prefs.fontSize + 2))}
                aria-label="Agrandir la taille"
                className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Plus size={13} />
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Personal Notes (Hidouchim) */}
        {notesOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl bg-[var(--accent-gold-soft)] border border-[var(--accent-gold-border)] space-y-2"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--accent-gold)]">
              <span>{t.reader.notes} · {prefs.lang === 'he' ? track.titleHe : track.titleFr}</span>
              <span>{t.reader.notesSaved}</span>
            </div>
            <textarea
              value={noteDraft}
              onChange={(e) => {
                setNoteDraft(e.target.value);
                saveNote(track.id, e.target.value);
              }}
              rows={3}
              placeholder={t.reader.notesPlaceholder}
              className="w-full rounded-xl border border-[var(--accent-gold-border)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
            />
          </motion.div>
        )}

        {/* Shnaim Mikra hint */}
        {track.id === 'mikra' && shnaimInteractive && (
          <div className="px-4 py-3 rounded-2xl bg-[var(--accent-primary-soft)] text-xs sm:text-sm text-[var(--accent-primary)] font-medium">
            {t.reader.shnaimHint}
          </div>
        )}

        {/* Main Reading Surface */}
        <article className="p-6 sm:p-10 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]">
          {loading && (
            <div className="space-y-6">
              <div className="text-xs text-[var(--text-muted)]">{t.reader.loadingText}</div>
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="space-y-2.5 pb-5 border-b border-[var(--border-subtle)]">
                  <div className="h-6 w-11/12 ms-auto rounded-lg skeleton" />
                  <div className="h-6 w-3/4 ms-auto rounded-lg skeleton" />
                  <div className="h-4 w-2/3 rounded-lg skeleton" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="py-10 text-center space-y-4">
              <p className="text-sm text-[var(--text-secondary)]">{t.reader.errorLoad}</p>
              <button
                type="button"
                onClick={() => setReloadNonce((n) => n + 1)}
                className="px-5 py-2.5 rounded-full bg-[var(--accent-primary)] text-[var(--accent-primary-text)] text-sm font-semibold cursor-pointer"
              >
                {t.reader.retry}
              </button>
            </div>
          )}

          {!loading && data && (
            <div className="space-y-7">
              {visibleSegments.map((seg, idx) => {
                const verseKey = `${activeRef}_${seg.label}_${idx}`;
                const shCheck = todayRecord.shnaimChecks?.[verseKey] || {};
                const allShnaimDone = shCheck.m1 && shCheck.m2 && shCheck.t;

                return (
                  <div
                    key={verseKey}
                    className={`pb-6 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0 transition-opacity ${
                      track.id === 'mikra' && shnaimInteractive && allShnaimDone ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span className="shrink-0 mt-2 text-[11px] font-mono font-semibold text-[var(--text-muted)] min-w-[32px]">
                        {seg.label}
                      </span>

                      <div className="flex-1 space-y-3 min-w-0">
                        {/* Hebrew Verbatim Text */}
                        <p
                          className="hebrew-reading text-[var(--text-primary)] whitespace-pre-line"
                          style={{ fontSize: `${prefs.fontSize}px` }}
                        >
                          {renderHebrew(seg.he)}
                        </p>

                        {/* Aramaic Targum Onkelos (Shnaim Mikra) */}
                        {seg.aramaic && (
                          <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)]">
                            <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-1">
                              תרגום אונקלוס · Targum Onkelos
                            </div>
                            <p
                              className="hebrew-reading text-[var(--text-secondary)]"
                              style={{ fontSize: `${Math.max(16, prefs.fontSize - 3)}px` }}
                            >
                              {renderHebrew(seg.aramaic)}
                            </p>
                          </div>
                        )}

                        {/* French Rabbinat 1899 Translation (Verbatim from Sefaria) */}
                        {prefs.showFrench && seg.fr && (
                          <p
                            dir="ltr"
                            className="text-left text-[15px] leading-relaxed text-[var(--text-secondary)]"
                          >
                            {seg.fr}
                          </p>
                        )}

                        {/* Interactive Shnaim Mikra 2×+1 Check Chips */}
                        {track.id === 'mikra' && shnaimInteractive && (
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {(
                              [
                                ['m1', t.reader.mikra1],
                                ['m2', t.reader.mikra2],
                                ['t', t.reader.targum],
                              ] as const
                            ).map(([step, label]) => {
                              const checked = Boolean(shCheck[step]);
                              return (
                                <button
                                  key={step}
                                  type="button"
                                  onClick={() => toggleShnaimVerse(verseKey, step)}
                                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all active:scale-[0.96] cursor-pointer ${
                                    checked
                                      ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                                      : 'bg-[var(--bg-canvas)] border-[var(--border-strong)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)]'
                                  }`}
                                >
                                  {checked && <Check size={12} weight="bold" />}
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Show More / Show All */}
              {remainingSegments > 0 && (
                <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 15)}
                    className="px-5 py-2.5 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] text-sm font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    {t.reader.showMore} ({remainingSegments} {t.reader.versesCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(data.segments.length)}
                    className="px-4 py-2.5 rounded-full border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {t.reader.showAll}
                  </button>
                </div>
              )}

              {/* Verified Sefaria Attribution Footer */}
              <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <div>
                  {data.hasFrench ? t.reader.frenchSourceNote : t.reader.noFrenchNote}
                  {data.heVersionTitle ? ` · ${data.heVersionTitle}` : ''}
                </div>
                <a
                  href={data.sefariaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                >
                  <span>{t.reader.sourceLabel} (Sefaria)</span>
                  <ArrowSquareOut size={13} />
                </a>
              </div>
            </div>
          )}
        </article>

        {/* Completion Action Bar */}
        <div className="p-5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {track.id === 'tikkun' ? (
            <button
              type="button"
              onClick={() => {
                if (!tikkunPsalmsRead.includes(currentTikkunPsalm)) {
                  toggleTikkunPsalm(currentTikkunPsalm);
                }
                if (tikkunIdx < TIKKUN_HAKLALI_PSALMS.length - 1) {
                  setTikkunIdx((i) => i + 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                tikkunPsalmsRead.includes(currentTikkunPsalm)
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-[var(--accent-primary)]'
                  : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-text)]'
              }`}
            >
              <CheckCircle size={18} weight="fill" />
              <span>
                {tikkunPsalmsRead.includes(currentTikkunPsalm)
                  ? `${t.reader.psalmRead} (${currentTikkunPsalm})`
                  : `${t.reader.markPsalmRead} (${currentTikkunPsalm})`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => toggleTrackCompleted(track.id)}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold transition-all active:scale-[0.98] cursor-pointer ${
                isCompleted
                  ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border border-[var(--accent-primary)]'
                  : 'bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--accent-primary-text)]'
              }`}
            >
              <CheckCircle size={18} weight={isCompleted ? 'fill' : 'regular'} />
              <span>{isCompleted ? t.reader.markedDone : t.reader.markDone}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              navigate(`/lecture/${nextTrack.id}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--border-subtle)] text-sm font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <span>
              {t.reader.nextStudy} : {prefs.lang === 'he' ? nextTrack.titleHe : nextTrack.titleFr}
            </span>
            <ArrowRight size={15} className={prefs.lang === 'he' ? 'rotate-180' : ''} />
          </button>
        </div>

        {/* Bottom Quick Track Switcher */}
        <div className="flex flex-wrap gap-2 pt-2">
          {STUDY_TRACKS.map((tr) => {
            const active = tr.id === track.id;
            const done = todayRecord.completedTracks.includes(tr.id);
            return (
              <Link
                key={tr.id}
                to={`/lecture/${tr.id}`}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-text)]'
                    : done
                      ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {done && !active && <Check size={12} weight="bold" />}
                <span>{prefs.lang === 'he' ? tr.titleHe : tr.titleFr}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
