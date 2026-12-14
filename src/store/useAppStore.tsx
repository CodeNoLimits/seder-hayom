import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Lang, translations } from '../i18n/translations';
import { TrackId, CORE_TRACKS } from '../data/tracks';
import {
  CalendarInfo,
  fetchSefariaCalendar,
} from '../services/sefaria';
import {
  CityOption,
  fetchHebrewDate,
  fetchShabbatTimes,
  fetchZmanim,
  getCityById,
  HebrewDateInfo,
  ShabbatTimes,
  ZmanimData,
} from '../services/hebcal';

export type ThemeMode = 'light' | 'sepia' | 'dark';
export type Minhag = 'marocain' | 'sefarade' | 'ashkenaze';

export interface ShnaimCheck {
  m1?: boolean;
  m2?: boolean;
  t?: boolean;
}

export interface DayRecord {
  blessings: Record<string, number>;
  completedTracks: TrackId[];
  studyMinutes: number;
  tikkunPsalms?: number[];
  shnaimChecks?: Record<string, ShnaimCheck>;
}

export interface StudyNote {
  id: string;
  date: string;
  trackId: TrackId;
  text: string;
  updatedAt: number;
}

export interface UserPrefs {
  lang: Lang;
  theme: ThemeMode;
  minhag: Minhag;
  cityId: string;
  diaspora: boolean;
  fontSize: number;
  showFrench: boolean;
  showCantillation: boolean;
  shabbatGrace: boolean;
}

interface PersistedState {
  prefs: UserPrefs;
  days: Record<string, DayRecord>;
  notes: Record<string, StudyNote>;
  lastTrack?: TrackId;
}

const STORAGE_KEY = 'seder_hayom_pro_v1';

const DEFAULT_PREFS: UserPrefs = {
  lang: 'fr',
  theme: 'light',
  minhag: 'marocain',
  cityId: 'montreal',
  diaspora: true,
  fontSize: 23,
  showFrench: true,
  showCantillation: true,
  shabbatGrace: true,
};

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function emptyDay(): DayRecord {
  return {
    blessings: {},
    completedTracks: [],
    studyMinutes: 0,
    tikkunPsalms: [],
    shnaimChecks: {},
  };
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        prefs: { ...DEFAULT_PREFS, ...(parsed.prefs || {}) },
        days: parsed.days || {},
        notes: parsed.notes || {},
        lastTrack: parsed.lastTrack,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    prefs: DEFAULT_PREFS,
    days: {},
    notes: {},
  };
}

interface AppContextValue {
  prefs: UserPrefs;
  setPref: <K extends keyof UserPrefs>(key: K, value: UserPrefs[K]) => void;
  t: (typeof translations)[Lang];
  todayIso: string;
  todayRecord: DayRecord;
  days: Record<string, DayRecord>;
  notes: Record<string, StudyNote>;
  lastTrack?: TrackId;
  setLastTrack: (track: TrackId) => void;
  todayBlessingsTotal: number;
  incrementBlessing: (categoryId: string, delta: number) => void;
  resetTodayBlessings: () => void;
  toggleTrackCompleted: (trackId: TrackId) => void;
  addStudyMinute: () => void;
  toggleTikkunPsalm: (psalmNum: number) => void;
  toggleShnaimVerse: (verseKey: string, step: 'm1' | 'm2' | 't') => void;
  saveNote: (trackId: TrackId, text: string) => void;
  getNote: (trackId: TrackId, date?: string) => string;
  currentStreak: number;
  bestStreak: number;
  totalStudiesAllTime: number;
  totalBlessingsAllTime: number;
  exportBackup: () => string;
  importBackup: (json: string) => boolean;
  // Live external data
  hebrewDate: HebrewDateInfo | null;
  calendarInfo: CalendarInfo | null;
  zmanim: ZmanimData | null;
  shabbat: ShabbatTimes | null;
  city: CityOption;
  isShabbatToday: boolean;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [todayIso] = useState<string>(() => getTodayIso());
  const [hebrewDate, setHebrewDate] = useState<HebrewDateInfo | null>(null);
  const [calendarInfo, setCalendarInfo] = useState<CalendarInfo | null>(null);
  const [zmanim, setZmanim] = useState<ZmanimData | null>(null);
  const [shabbat, setShabbat] = useState<ShabbatTimes | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const city = useMemo(() => getCityById(state.prefs.cityId), [state.prefs.cityId]);
  const isShabbatToday = new Date().getDay() === 6;

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Apply theme & RTL/LTR direction on document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.prefs.theme);
    document.documentElement.dir = state.prefs.lang === 'he' ? 'rtl' : 'ltr';
    document.documentElement.lang = state.prefs.lang;
  }, [state.prefs.theme, state.prefs.lang]);

  // Load live Hebrew date & Sefaria calendar
  useEffect(() => {
    let active = true;
    fetchHebrewDate()
      .then((d) => active && setHebrewDate(d))
      .catch(() => {});
    fetchSefariaCalendar(state.prefs.diaspora)
      .then((c) => active && setCalendarInfo(c))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [state.prefs.diaspora]);

  // Load live Zmanim & Shabbat times when city changes
  useEffect(() => {
    let active = true;
    fetchZmanim(city)
      .then((z) => active && setZmanim(z))
      .catch(() => {});
    fetchShabbatTimes(city)
      .then((s) => active && setShabbat(s))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [city]);

  const setPref = <K extends keyof UserPrefs>(key: K, value: UserPrefs[K]) => {
    setState((prev) => {
      const nextPrefs = { ...prev.prefs, [key]: value };
      if (key === 'cityId') {
        const chosen = getCityById(value as string);
        nextPrefs.diaspora = chosen.diaspora;
      }
      return { ...prev, prefs: nextPrefs };
    });
  };

  const todayRecord = state.days[todayIso] || emptyDay();

  const todayBlessingsTotal = useMemo(
    () => Object.values(todayRecord.blessings).reduce((acc, n) => acc + (n || 0), 0),
    [todayRecord.blessings]
  );

  const incrementBlessing = (categoryId: string, delta: number) => {
    setState((prev) => {
      const cur = prev.days[todayIso] || emptyDay();
      const nextVal = Math.max(0, (cur.blessings[categoryId] || 0) + delta);
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayIso]: {
            ...cur,
            blessings: { ...cur.blessings, [categoryId]: nextVal },
          },
        },
      };
    });
  };

  const resetTodayBlessings = () => {
    setState((prev) => {
      const cur = prev.days[todayIso] || emptyDay();
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayIso]: { ...cur, blessings: {} },
        },
      };
    });
  };

  const toggleTrackCompleted = (trackId: TrackId) => {
    setState((prev) => {
      const cur = prev.days[todayIso] || emptyDay();
      const exists = cur.completedTracks.includes(trackId);
      const nextTracks = exists
        ? cur.completedTracks.filter((id) => id !== trackId)
        : [...cur.completedTracks, trackId];
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayIso]: { ...cur, completedTracks: nextTracks },
        },
      };
    });
  };

  const addStudyMinute = () => {
    setState((prev) => {
      const cur = prev.days[todayIso] || emptyDay();
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayIso]: { ...cur, studyMinutes: (cur.studyMinutes || 0) + 1 },
        },
      };
    });
  };

  const toggleTikkunPsalm = (psalmNum: number) => {
    setState((prev) => {
      const cur = prev.days[todayIso] || emptyDay();
      const list = cur.tikkunPsalms || [];
      const exists = list.includes(psalmNum);
      const nextList = exists ? list.filter((n) => n !== psalmNum) : [...list, psalmNum];
      const nextCompleted =
        nextList.length === 10 && !cur.completedTracks.includes('tikkun')
          ? [...cur.completedTracks, 'tikkun' as TrackId]
          : cur.completedTracks;
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayIso]: { ...cur, tikkunPsalms: nextList, completedTracks: nextCompleted },
        },
      };
    });
  };

  const toggleShnaimVerse = (verseKey: string, step: 'm1' | 'm2' | 't') => {
    setState((prev) => {
      const cur = prev.days[todayIso] || emptyDay();
      const checks = cur.shnaimChecks || {};
      const entry = checks[verseKey] || {};
      return {
        ...prev,
        days: {
          ...prev.days,
          [todayIso]: {
            ...cur,
            shnaimChecks: {
              ...checks,
              [verseKey]: { ...entry, [step]: !entry[step] },
            },
          },
        },
      };
    });
  };

  const setLastTrack = (track: TrackId) => {
    setState((prev) => (prev.lastTrack === track ? prev : { ...prev, lastTrack: track }));
  };

  const saveNote = (trackId: TrackId, text: string) => {
    const id = `${todayIso}_${trackId}`;
    setState((prev) => {
      const nextNotes = { ...prev.notes };
      if (!text.trim()) {
        delete nextNotes[id];
      } else {
        nextNotes[id] = { id, date: todayIso, trackId, text, updatedAt: Date.now() };
      }
      return { ...prev, notes: nextNotes };
    });
  };

  const getNote = (trackId: TrackId, date = todayIso) => {
    return state.notes[`${date}_${trackId}`]?.text || '';
  };

  // Compute streaks & lifetime stats
  const { currentStreak, bestStreak, totalStudiesAllTime, totalBlessingsAllTime } = useMemo(() => {
    const isActiveDay = (rec?: DayRecord) => {
      if (!rec) return false;
      const b = Object.values(rec.blessings || {}).reduce((a, n) => a + (n || 0), 0);
      return rec.completedTracks.length > 0 || b >= 10;
    };

    let totalStudies = 0;
    let totalBlessings = 0;
    for (const rec of Object.values(state.days)) {
      totalStudies += rec.completedTracks.length;
      totalBlessings += Object.values(rec.blessings || {}).reduce((a, n) => a + (n || 0), 0);
    }

    // Walk backward from today up to 365 days
    let curStreak = 0;
    const today = new Date();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (isActiveDay(state.days[iso])) {
        curStreak++;
      } else if (i === 0) {
        // today not finished yet, don't break yesterday's streak
        continue;
      } else if (state.prefs.shabbatGrace && d.getDay() === 6) {
        continue;
      } else {
        break;
      }
    }

    // Best streak across recorded dates
    const sortedDates = Object.keys(state.days).sort();
    let best = curStreak;
    let running = 0;
    let prevDate: Date | null = null;
    for (const iso of sortedDates) {
      if (!isActiveDay(state.days[iso])) continue;
      const curD = new Date(iso + 'T12:00:00');
      if (prevDate) {
        const diffDays = Math.round((curD.getTime() - prevDate.getTime()) / 86400000);
        if (diffDays === 1 || (state.prefs.shabbatGrace && diffDays === 2 && curD.getDay() === 0)) {
          running++;
        } else {
          running = 1;
        }
      } else {
        running = 1;
      }
      if (running > best) best = running;
      prevDate = curD;
    }

    return {
      currentStreak: curStreak,
      bestStreak: best,
      totalStudiesAllTime: totalStudies,
      totalBlessingsAllTime: totalBlessings,
    };
  }, [state.days, state.prefs.shabbatGrace]);

  const exportBackup = () => JSON.stringify(state, null, 2);

  const importBackup = (json: string): boolean => {
    try {
      const parsed = JSON.parse(json) as Partial<PersistedState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.days) return false;
      setState({
        prefs: { ...DEFAULT_PREFS, ...(parsed.prefs || {}) },
        days: parsed.days,
        notes: parsed.notes || {},
        lastTrack: parsed.lastTrack,
      });
      return true;
    } catch {
      return false;
    }
  };

  // Expose core count helper if needed
  void CORE_TRACKS;

  return (
    <AppContext.Provider
      value={{
        prefs: state.prefs,
        setPref,
        t: translations[state.prefs.lang],
        todayIso,
        todayRecord,
        days: state.days,
        notes: state.notes,
        lastTrack: state.lastTrack,
        setLastTrack,
        todayBlessingsTotal,
        incrementBlessing,
        resetTodayBlessings,
        toggleTrackCompleted,
        addStudyMinute,
        toggleTikkunPsalm,
        toggleShnaimVerse,
        saveNote,
        getNote,
        currentStreak,
        bestStreak,
        totalStudiesAllTime,
        totalBlessingsAllTime,
        exportBackup,
        importBackup,
        hebrewDate,
        calendarInfo,
        zmanim,
        shabbat,
        city,
        isShabbatToday,
        settingsOpen,
        setSettingsOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
