export interface CityOption {
  id: string;
  nameFr: string;
  nameHe: string;
  geonameid: number;
  tzid: string;
  diaspora: boolean;
}

export const CITIES: CityOption[] = [
  { id: 'montreal', nameFr: 'Montréal', nameHe: 'מונטריאול', geonameid: 6077243, tzid: 'America/Toronto', diaspora: true },
  { id: 'jerusalem', nameFr: 'Jérusalem', nameHe: 'ירושלים', geonameid: 281184, tzid: 'Asia/Jerusalem', diaspora: false },
  { id: 'telaviv', nameFr: 'Tel Aviv', nameHe: 'תל אביב', geonameid: 293397, tzid: 'Asia/Jerusalem', diaspora: false },
  { id: 'paris', nameFr: 'Paris', nameHe: 'פריז', geonameid: 2988507, tzid: 'Europe/Paris', diaspora: true },
  { id: 'lyon', nameFr: 'Lyon', nameHe: 'ליון', geonameid: 2996944, tzid: 'Europe/Paris', diaspora: true },
  { id: 'marseille', nameFr: 'Marseille', nameHe: 'מרסיי', geonameid: 2995469, tzid: 'Europe/Paris', diaspora: true },
  { id: 'newyork', nameFr: 'New York', nameHe: 'ניו יורק', geonameid: 5128581, tzid: 'America/New_York', diaspora: true },
  { id: 'casablanca', nameFr: 'Casablanca', nameHe: 'קזבלנקה', geonameid: 2553604, tzid: 'Africa/Casablanca', diaspora: true },
];

export interface HebrewDateInfo {
  hebrew: string;
  hy: number;
  hm: string;
  hd: number;
  events: string[];
}

export interface ZmanimData {
  city: CityOption;
  date: string;
  times: Record<string, string>;
}

export interface ShabbatTimes {
  candleLighting?: string;
  havdalah?: string;
  parasha?: string;
  parashaHe?: string;
}

export function getCityById(id: string): CityOption {
  return CITIES.find((c) => c.id === id) || CITIES[0];
}

export async function fetchHebrewDate(date = new Date()): Promise<HebrewDateInfo> {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();
  const url = `https://www.hebcal.com/converter?cfg=json&gy=${gy}&gm=${gm}&gd=${gd}&g2h=1`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Hebcal converter error');
  const data = (await res.json()) as HebrewDateInfo;
  return data;
}

export async function fetchZmanim(city: CityOption, date = new Date()): Promise<ZmanimData> {
  const iso = date.toISOString().slice(0, 10);
  const url = `https://www.hebcal.com/zmanim?cfg=json&geonameid=${city.geonameid}&date=${iso}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Hebcal zmanim error');
  const data = (await res.json()) as { date: string; times: Record<string, string> };
  return {
    city,
    date: data.date,
    times: data.times || {},
  };
}

export async function fetchShabbatTimes(city: CityOption): Promise<ShabbatTimes> {
  const url = `https://www.hebcal.com/shabbat?cfg=json&geonameid=${city.geonameid}&M=on`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Hebcal shabbat error');
  const data = (await res.json()) as {
    items?: Array<{ category: string; date?: string; title?: string; hebrew?: string }>;
  };
  const items = data.items || [];
  const candles = items.find((i) => i.category === 'candles');
  const havdalah = items.find((i) => i.category === 'havdalah');
  const parasha = items.find((i) => i.category === 'parashat');
  return {
    candleLighting: candles?.date,
    havdalah: havdalah?.date,
    parasha: parasha?.title?.replace(/^Parashat\s+/i, ''),
    parashaHe: parasha?.hebrew,
  };
}

export function formatTime(iso: string | undefined, tzid: string): string {
  if (!iso) return '—';
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: tzid,
    }).format(new Date(iso));
  } catch {
    return iso.slice(11, 16);
  }
}

export const ORDERED_ZMAN_KEYS = [
  'alotHaShachar',
  'misheyakir',
  'sunrise',
  'sofZmanShmaMGA',
  'sofZmanShma',
  'sofZmanTfillaMGA',
  'sofZmanTfilla',
  'chatzot',
  'minchaGedola',
  'minchaKetana',
  'plagHaMincha',
  'sunset',
  'tzeit7083deg',
] as const;

export function getNextZman(
  times: Record<string, string> | undefined,
  now = new Date()
): { key: (typeof ORDERED_ZMAN_KEYS)[number]; iso: string; diffMinutes: number } | null {
  if (!times) return null;
  const nowMs = now.getTime();
  for (const key of ORDERED_ZMAN_KEYS) {
    const iso = times[key];
    if (!iso) continue;
    const t = new Date(iso).getTime();
    if (t > nowMs) {
      return {
        key,
        iso,
        diffMinutes: Math.max(1, Math.round((t - nowMs) / 60000)),
      };
    }
  }
  return null;
}
