export type TrackId =
  | 'tehilim'
  | 'mikra'
  | 'halakha'
  | 'nach'
  | 'mishlei'
  | 'midot'
  | 'moharan'
  | 'tefilot'
  | 'tikkun';

export type TrackCategory = 'tanakh' | 'halakha' | 'breslev';

export interface StudyTrack {
  id: TrackId;
  number: string;
  titleFr: string;
  titleHe: string;
  subtitleFr: string;
  subtitleHe: string;
  minutes: number;
  category: TrackCategory;
  accentBg: string;
  accentText: string;
  hasFrench: boolean;
  isBonus?: boolean;
}

export const STUDY_TRACKS: StudyTrack[] = [
  {
    id: 'tehilim',
    number: '01',
    titleFr: 'Tehilim',
    titleHe: 'תהילים',
    subtitleFr: 'La force des psaumes, cycle du mois',
    subtitleHe: 'כוח התהילים, לפי יום החודש',
    minutes: 15,
    category: 'tanakh',
    accentBg: 'rgba(27, 67, 50, 0.11)',
    accentText: '#1b4332',
    hasFrench: true,
  },
  {
    id: 'mikra',
    number: '02',
    titleFr: 'Shnaim Mikra',
    titleHe: 'שנים מקרא ואחד תרגום',
    subtitleFr: 'Paracha du jour + Targum Onkelos interactif',
    subtitleHe: 'עליית היום עם תרגום אונקלוס',
    minutes: 10,
    category: 'tanakh',
    accentBg: 'rgba(42, 92, 130, 0.11)',
    accentText: '#2a5c82',
    hasFrench: true,
  },
  {
    id: 'halakha',
    number: '03',
    titleFr: 'Halakha',
    titleHe: 'שולחן ערוך · בן איש חי',
    subtitleFr: 'Shoul’han Aroukh, Ben Ish Hai et Mishnah Berurah',
    subtitleHe: 'שולחן ערוך, בן איש חי ומשנה ברורה',
    minutes: 8,
    category: 'halakha',
    accentBg: 'rgba(166, 114, 31, 0.12)',
    accentText: '#9c6816',
    hasFrench: false,
  },
  {
    id: 'nach',
    number: '04',
    titleFr: 'Nach',
    titleHe: 'נ״ך יומי',
    subtitleFr: 'Un chapitre des Prophètes, verset après verset',
    subtitleHe: 'פרק יומי בנביאים וכתובים',
    minutes: 10,
    category: 'tanakh',
    accentBg: 'rgba(139, 76, 62, 0.11)',
    accentText: '#8b4c3e',
    hasFrench: true,
  },
  {
    id: 'mishlei',
    number: '05',
    titleFr: 'Mishlei',
    titleHe: 'משלי',
    subtitleFr: 'Trois versets de sagesse du roi Salomon',
    subtitleHe: 'פסוקי חוכמה יומיים מספר משלי',
    minutes: 3,
    category: 'tanakh',
    accentBg: 'rgba(65, 110, 90, 0.12)',
    accentText: '#31624c',
    hasFrench: true,
  },
  {
    id: 'midot',
    number: '06',
    titleFr: 'Sefer HaMiddot',
    titleHe: 'ספר המידות',
    subtitleFr: 'Cinq enseignements de Rabbi Nahman',
    subtitleHe: 'הנהגות ועצות מרבי נחמן מברסלב',
    minutes: 5,
    category: 'breslev',
    accentBg: 'rgba(146, 98, 48, 0.12)',
    accentText: '#8a5824',
    hasFrench: false,
  },
  {
    id: 'moharan',
    number: '07',
    titleFr: 'Likutei Moharan',
    titleHe: 'ליקוטי מוהר״ן',
    subtitleFr: 'Un enseignement pour éclairer la journée',
    subtitleHe: 'תורה יומית להאיר את היום',
    minutes: 7,
    category: 'breslev',
    accentBg: 'rgba(46, 91, 78, 0.12)',
    accentText: '#265346',
    hasFrench: false,
  },
  {
    id: 'tefilot',
    number: '08',
    titleFr: 'Likutei Tefilot',
    titleHe: 'ליקוטי תפילות',
    subtitleFr: 'Les prières de Rabbi Nathan de Breslev',
    subtitleHe: 'תפילותיו של רבי נתן מברסלב',
    minutes: 8,
    category: 'breslev',
    accentBg: 'rgba(104, 78, 120, 0.11)',
    accentText: '#5e456e',
    hasFrench: false,
  },
  {
    id: 'tikkun',
    number: '09',
    titleFr: 'Tikkun HaKlali',
    titleHe: 'תיקון הכללי',
    subtitleFr: 'Les dix psaumes de Rabbi Nahman de Breslev',
    subtitleHe: 'עשרת המזמורים של רבי נחמן מברסלב',
    minutes: 10,
    category: 'breslev',
    accentBg: 'rgba(184, 130, 40, 0.15)',
    accentText: '#9c6b17',
    hasFrench: true,
    isBonus: true,
  },
];

export const TIKKUN_HAKLALI_PSALMS = [16, 32, 41, 42, 59, 77, 90, 105, 137, 150] as const;

export const CORE_TRACKS = STUDY_TRACKS.filter((t) => !t.isBonus);

export function getTrackById(id: string): StudyTrack | undefined {
  return STUDY_TRACKS.find((t) => t.id === id);
}
