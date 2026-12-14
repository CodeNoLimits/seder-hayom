import { TrackId, TIKKUN_HAKLALI_PSALMS } from '../data/tracks';

export interface TextSegment {
  label: string;
  he: string;
  fr?: string;
  aramaic?: string;
}

export interface SefariaLoadedText {
  ref: string;
  heRef: string;
  segments: TextSegment[];
  heVersionTitle?: string;
  frVersionTitle?: string;
  sefariaUrl: string;
  hasFrench: boolean;
}

export interface CalendarInfo {
  parashaEn: string;
  parashaHe: string;
  parashaRef: string;
  haftarahRef?: string;
  dafYomi?: string;
}

// Monthly Tehilim cycle (Hebrew day 1-30) — authentic traditional division
export const MONTHLY_TEHILIM: Record<number, string> = {
  1: 'Psalms 1-9',
  2: 'Psalms 10-17',
  3: 'Psalms 18-22',
  4: 'Psalms 23-28',
  5: 'Psalms 29-34',
  6: 'Psalms 35-38',
  7: 'Psalms 39-43',
  8: 'Psalms 44-48',
  9: 'Psalms 49-54',
  10: 'Psalms 55-59',
  11: 'Psalms 60-65',
  12: 'Psalms 66-68',
  13: 'Psalms 69-71',
  14: 'Psalms 72-76',
  15: 'Psalms 77-78',
  16: 'Psalms 79-82',
  17: 'Psalms 83-87',
  18: 'Psalms 88-89',
  19: 'Psalms 90-96',
  20: 'Psalms 97-103',
  21: 'Psalms 104-105',
  22: 'Psalms 106-107',
  23: 'Psalms 108-112',
  24: 'Psalms 113-118',
  25: 'Psalms 119:1-96',
  26: 'Psalms 119:97-176',
  27: 'Psalms 120-134',
  28: 'Psalms 135-139',
  29: 'Psalms 140-144',
  30: 'Psalms 145-150',
};

export const SEFER_HAMIDDOT_TOPICS = [
  { key: 'Truth', he: 'אמת', fr: 'Vérité (Emet)', hasParts: true },
  { key: 'Faith', he: 'אמונה', fr: 'Foi (Emouna)', hasParts: true },
  { key: 'Love', he: 'אהבה', fr: 'Amour (Ahava)', hasParts: true },
  { key: 'Trust', he: 'בטחון', fr: 'Confiance (Bitahon)', hasParts: true },
  { key: 'Blessing', he: 'ברכה', fr: 'Bénédiction (Brakha)', hasParts: false },
  { key: 'Seclusion', he: 'התבודדות', fr: 'Hitbodedout', hasParts: true },
  { key: 'Success', he: 'הצלחה', fr: 'Réussite (Hatslaha)', hasParts: true },
  { key: 'Hospitality', he: 'הכנסת אורחים', fr: 'Hospitalité', hasParts: true },
  { key: 'Children', he: 'בנים', fr: 'Enfants (Banim)', hasParts: true },
  { key: 'Sweetening of Judgements', he: 'המתקת דין', fr: 'Adoucissement des rigueurs', hasParts: true },
  { key: 'Cognizance', he: 'דעת', fr: 'Connaissance (Daat)', hasParts: true },
  { key: 'Memory', he: 'זכירה', fr: 'Mémoire (Zekhira)', hasParts: false },
  { key: 'House', he: 'בית', fr: 'Foyer (Bayit)', hasParts: true },
  { key: 'Eating', he: 'אכילה', fr: 'Alimentation (Akhila)', hasParts: true },
];

const NACH_BOOKS: Array<{ name: string; chapters: number }> = [
  { name: 'Joshua', chapters: 24 },
  { name: 'Judges', chapters: 21 },
  { name: 'I Samuel', chapters: 31 },
  { name: 'II Samuel', chapters: 24 },
  { name: 'I Kings', chapters: 22 },
  { name: 'II Kings', chapters: 25 },
  { name: 'Isaiah', chapters: 66 },
  { name: 'Jeremiah', chapters: 52 },
  { name: 'Ezekiel', chapters: 48 },
];

const memCache = new Map<string, unknown>();

async function fetchJson<T>(url: string): Promise<T> {
  if (memCache.has(url)) return memCache.get(url) as T;
  try {
    const cached = sessionStorage.getItem('sh_cache_' + url);
    if (cached) {
      const parsed = JSON.parse(cached) as T;
      memCache.set(url, parsed);
      return parsed;
    }
  } catch {
    // ignore storage quota errors
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as T;
  memCache.set(url, data);
  try {
    sessionStorage.setItem('sh_cache_' + url, JSON.stringify(data));
  } catch {
    // ignore
  }
  return data;
}

export function cleanSefariaHtml(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<sup[^>]*>.*?<\/sup>/gi, '')
    .replace(/<i class="footnote">.*?<\/i>/gi, '')
    .replace(/\{[פס]\}/g, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(big|b|strong|span|small|em|i|p|div|a)[^>]*>/gi, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&thinsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+\n/g, '\n')
    .trim();
}

export function stripCantillation(text: string): string {
  // Removes Hebrew cantillation marks (U+0591 to U+05AF) while preserving vowels/niqqud (U+05B0-U+05C7)
  return text.replace(/[\u0591-\u05AF]/g, '');
}

function flattenTextWithLabels(
  data: unknown,
  startSections?: Array<number | string>
): Array<{ label: string; text: string }> {
  const out: Array<{ label: string; text: string }> = [];
  if (typeof data === 'string') {
    const cleaned = cleanSefariaHtml(data);
    if (cleaned) out.push({ label: '1', text: cleaned });
    return out;
  }
  if (!Array.isArray(data)) return out;

  const sec0 =
    startSections && startSections.length >= 1 ? Number(startSections[0]) : NaN;
  const sec1 =
    startSections && startSections.length >= 2 ? Number(startSections[1]) : NaN;

  const isNested = data.some((item) => Array.isArray(item));
  if (!isNested) {
    const ch = Number.isFinite(sec0) ? sec0 : undefined;
    const startVerse = Number.isFinite(sec1) ? sec1 : 1;
    (data as unknown[]).forEach((item, idx) => {
      const cleaned = cleanSefariaHtml(typeof item === 'string' ? item : '');
      if (cleaned) {
        const vNum = startVerse + idx;
        const label =
          ch !== undefined && Number.isFinite(sec1) ? `${ch}:${vNum}` : `${vNum}`;
        out.push({ label, text: cleaned });
      }
    });
    return out;
  }

  const startCh = Number.isFinite(sec0) ? sec0 : 1;
  (data as unknown[]).forEach((sub, cIdx) => {
    const chNum = startCh + cIdx;
    const startVerse = cIdx === 0 && Number.isFinite(sec1) ? sec1 : 1;
    if (Array.isArray(sub)) {
      sub.forEach((item, vIdx) => {
        const cleaned = cleanSefariaHtml(typeof item === 'string' ? item : '');
        if (cleaned) {
          out.push({ label: `${chNum}:${startVerse + vIdx}`, text: cleaned });
        }
      });
    } else if (typeof sub === 'string') {
      const cleaned = cleanSefariaHtml(sub);
      if (cleaned) out.push({ label: `${chNum}`, text: cleaned });
    }
  });
  return out;
}

interface SefariaV3Response {
  ref: string;
  heRef?: string;
  sections?: number[];
  versions?: Array<{
    language: string;
    versionTitle: string;
    text: unknown;
  }>;
}

export async function fetchSefariaText(
  ref: string,
  includeFrench = false
): Promise<SefariaLoadedText> {
  const encoded = encodeURIComponent(ref);
  let url = `https://www.sefaria.org/api/v3/texts/${encoded}?version=hebrew`;
  if (includeFrench) {
    url += '&version=french';
  }
  const data = await fetchJson<SefariaV3Response>(url);
  const versions = data.versions || [];

  const heVer = versions.find((v) => v.language === 'he') || versions[0];
  // Sefaria returns French Rabbinat 1899 under language: "en" with "[fr]" in versionTitle
  const frVer = includeFrench
    ? versions.find(
        (v) =>
          v !== heVer &&
          (v.language === 'fr' ||
            v.versionTitle.toLowerCase().includes('[fr]') ||
            v.versionTitle.toLowerCase().includes('rabbinat') ||
            v.versionTitle.toLowerCase().includes('français'))
      )
    : undefined;

  const heFlat = heVer ? flattenTextWithLabels(heVer.text, data.sections) : [];
  const frFlat = frVer ? flattenTextWithLabels(frVer.text, data.sections) : [];

  const segments: TextSegment[] = heFlat.map((seg, i) => ({
    label: seg.label,
    he: seg.text,
    fr: frFlat[i]?.text || undefined,
  }));

  return {
    ref: data.ref || ref,
    heRef: data.heRef || ref,
    segments,
    heVersionTitle: heVer?.versionTitle,
    frVersionTitle: frVer?.versionTitle,
    sefariaUrl: `https://www.sefaria.org/${encodeURIComponent((data.ref || ref).replace(/ /g, '_'))}`,
    hasFrench: Boolean(frVer && frFlat.length > 0),
  };
}

export async function fetchShnaimMikra(ref: string): Promise<SefariaLoadedText> {
  const [mikra, targum] = await Promise.all([
    fetchSefariaText(ref, true),
    fetchSefariaText(`Onkelos ${ref}`, false).catch(() => null),
  ]);

  const segments: TextSegment[] = mikra.segments.map((seg, i) => ({
    ...seg,
    aramaic: targum?.segments[i]?.he || undefined,
  }));

  return {
    ...mikra,
    segments,
  };
}

export async function fetchSefariaCalendar(diaspora = true): Promise<CalendarInfo> {
  const url = `https://www.sefaria.org/api/calendars?diaspora=${diaspora ? 1 : 0}`;
  const data = await fetchJson<{
    calendar_items?: Array<{
      title?: { en?: string; he?: string };
      displayValue?: { en?: string; he?: string };
      ref?: string;
    }>;
  }>(url);

  const items = data.calendar_items || [];
  const parasha = items.find((i) => i.title?.en === 'Parashat Hashavua');
  const haftarah = items.find((i) => i.title?.en === 'Haftarah');
  const daf = items.find((i) => i.title?.en === 'Daf Yomi');

  return {
    parashaEn: parasha?.displayValue?.en || 'Vayigash',
    parashaHe: parasha?.displayValue?.he || 'ויגש',
    parashaRef: parasha?.ref || 'Genesis 44:18-47:27',
    haftarahRef: haftarah?.ref,
    dafYomi: daf?.displayValue?.en,
  };
}

// Split a parasha ref like "Genesis 44:18-47:27" into a readable daily slice for day 0..6 (Sun..Sat)
export function getDailyParashaSlice(parashaRef: string, dayOfWeek: number): string {
  const match = parashaRef.match(/^([A-Za-z ]+)\s+(\d+):(\d+)-(\d+):(\d+)$/);
  if (!match) return parashaRef;
  const book = match[1].trim();
  const startCh = parseInt(match[2], 10);
  const startV = parseInt(match[3], 10);
  const endCh = parseInt(match[4], 10);

  // Pick a clean manageable daily chapter/range based on dayOfWeek (0=Sun..6=Sat)
  const totalChapters = Math.max(1, endCh - startCh + 1);
  const chOffset = Math.min(totalChapters - 1, Math.floor((dayOfWeek / 7) * totalChapters));
  const targetCh = startCh + chOffset;
  if (targetCh === startCh) {
    return `${book} ${startCh}:${startV}-${startCh}:${Math.min(startV + 14, 34)}`;
  }
  return `${book} ${targetCh}:1-${targetCh}:16`;
}

export function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / 86400000);
}

export function getTrackRef(
  trackId: TrackId,
  options: {
    hebrewDay?: number;
    dayOfWeek?: number;
    dayOfYear?: number;
    parashaRef?: string;
    parashaEn?: string;
    offset?: number;
    tikkunIndex?: number;
    halakhaSub?: 'sa' | 'bih' | 'mb';
  }
): string {
  const offset = options.offset || 0;
  const dayOfYear = options.dayOfYear || getDayOfYear(new Date());
  const hebrewDay = options.hebrewDay || 4;
  const dayOfWeek = options.dayOfWeek ?? new Date().getDay();

  switch (trackId) {
    case 'tehilim': {
      const idx = (((hebrewDay - 1 + offset) % 30) + 30) % 30 + 1;
      return MONTHLY_TEHILIM[idx] || 'Psalms 23-28';
    }
    case 'mikra': {
      const base = options.parashaRef || 'Genesis 44:18-47:27';
      const targetDay = (((dayOfWeek + offset) % 7) + 7) % 7;
      return getDailyParashaSlice(base, targetDay);
    }
    case 'halakha': {
      const siman = Math.max(1, ((dayOfYear + offset) % 60) + 1);
      if (options.halakhaSub === 'mb') {
        return `Mishnah Berurah ${siman}:1-6`;
      }
      if (options.halakhaSub === 'bih') {
        const cleanParasha = (options.parashaEn || 'Vayigash').split('-')[0].trim();
        const section = Math.max(1, (Math.abs(offset) % 5) + 1);
        return `Ben Ish Hai, Halachot 1st Year, ${cleanParasha} ${section}`;
      }
      return `Shulchan Arukh, Orach Chayim ${siman}:1-3`;
    }
    case 'nach': {
      const total = NACH_BOOKS.reduce((a, b) => a + b.chapters, 0);
      let idx = (((dayOfYear - 1 + offset) % total) + total) % total;
      for (const b of NACH_BOOKS) {
        if (idx < b.chapters) return `${b.name} ${idx + 1}`;
        idx -= b.chapters;
      }
      return 'Joshua 1';
    }
    case 'mishlei': {
      const ch = (((dayOfYear - 1 + offset) % 31) + 31) % 31 + 1;
      return `Proverbs ${ch}:1-6`;
    }
    case 'midot': {
      const topicIdx = (((dayOfYear + offset) % SEFER_HAMIDDOT_TOPICS.length) + SEFER_HAMIDDOT_TOPICS.length) % SEFER_HAMIDDOT_TOPICS.length;
      const topic = SEFER_HAMIDDOT_TOPICS[topicIdx];
      return topic.hasParts ? `Sefer HaMiddot, ${topic.key}, Part I 1-5` : `Sefer HaMiddot, ${topic.key} 1-5`;
    }
    case 'moharan': {
      const torah = (((dayOfYear - 1 + offset) % 60) + 60) % 60 + 1;
      return `Likutei Moharan ${torah}`;
    }
    case 'tefilot': {
      const prayer = (((dayOfYear - 1 + offset) % 60) + 60) % 60 + 1;
      return `Likutei Tefilot, Volume I ${prayer}`;
    }
    case 'tikkun': {
      const pIdx = Math.max(0, Math.min(TIKKUN_HAKLALI_PSALMS.length - 1, options.tikkunIndex ?? 0));
      return `Psalms ${TIKKUN_HAKLALI_PSALMS[pIdx]}`;
    }
  }
}
