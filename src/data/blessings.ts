export interface BlessingCategory {
  id: string;
  titleFr: string;
  titleHe: string;
  descFr: string;
  descHe: string;
  sefariaRef: string;
  sefariaLabelFr: string;
  sefariaLabelHe: string;
  quickStep?: number;
  shabbatStep?: number;
}

export const BLESSING_CATEGORIES: BlessingCategory[] = [
  {
    id: 'morning',
    titleFr: 'Bénédictions du matin',
    titleHe: 'ברכות השחר',
    descFr: 'Au réveil, chaque bénédiction récitée',
    descHe: 'בהשכמת הבוקר, כל ברכה שנאמרה',
    sefariaRef: 'Siddur Edot HaMizrach, Preparatory Prayers, Morning Blessings',
    sefariaLabelFr: 'Birkot HaChahar (Edot HaMizrach)',
    sefariaLabelHe: 'ברכות השחר (עדות המזרח)',
    quickStep: 15,
  },
  {
    id: 'torah',
    titleFr: 'Bénédictions de la Torah',
    titleHe: 'ברכות התורה',
    descFr: 'Avant l’étude, selon votre usage',
    descHe: 'לפני הלימוד, לפי מנהגך',
    sefariaRef: 'Siddur Edot HaMizrach, Preparatory Prayers, Torah Blessings',
    sefariaLabelFr: 'Birkot HaTorah (Edot HaMizrach)',
    sefariaLabelHe: 'ברכות התורה (עדות המזרח)',
    quickStep: 2,
  },
  {
    id: 'asher_yatsar',
    titleFr: 'Asher Yatsar',
    titleHe: 'אשר יצר',
    descFr: 'Après être allé aux toilettes',
    descHe: 'לאחר עשיית צרכים',
    sefariaRef: 'Siddur Edot HaMizrach, Preparatory Prayers, Morning Blessings',
    sefariaLabelFr: 'Asher Yatsar (dans Birkot HaChahar)',
    sefariaLabelHe: 'אשר יצר (בברכות השחר)',
  },
  {
    id: 'amida',
    titleFr: 'Amida',
    titleHe: 'תפילת העמידה',
    descFr: 'Chaque bénédiction récitée · 19 en semaine, 7 le Chabbat',
    descHe: 'כל ברכה שנאמרה · 19 בחול, 7 בשבת',
    sefariaRef: 'Siddur Edot HaMizrach, Weekday Shacharit, Amida',
    sefariaLabelFr: 'Amida de semaine (Edot HaMizrach)',
    sefariaLabelHe: 'עמידה של חול (עדות המזרח)',
    quickStep: 19,
    shabbatStep: 7,
  },
  {
    id: 'netilat_hamotsi',
    titleFr: 'Netilat Yadayim et Hamotsi',
    titleHe: 'נטילת ידיים והמוציא',
    descFr: 'Avant un repas avec du pain',
    descHe: 'לפני סעודת פת',
    sefariaRef: 'Siddur Edot HaMizrach, Blessings on Enjoyments',
    sefariaLabelFr: 'Bénédictions avant le repas',
    sefariaLabelHe: 'ברכות הנהנין',
    quickStep: 2,
  },
  {
    id: 'birkat_hamazon',
    titleFr: 'Birkat Hamazon',
    titleHe: 'ברכת המזון',
    descFr: 'Après un repas de pain · 4 bénédictions',
    descHe: 'לאחר סעודת פת · 4 ברכות',
    sefariaRef: 'Siddur Edot HaMizrach, Post Meal Blessing',
    sefariaLabelFr: 'Birkat HaMazon (Edot HaMizrach)',
    sefariaLabelHe: 'ברכת המזון (עדות המזרח)',
    quickStep: 4,
  },
  {
    id: 'food_drink',
    titleFr: 'Aliments et boissons',
    titleHe: 'ברכות הנהנין',
    descFr: 'Avant de manger ou de boire',
    descHe: 'לפני אכילה או שתייה',
    sefariaRef: 'Siddur Edot HaMizrach, Blessings on Enjoyments',
    sefariaLabelFr: 'Birkot HaNéhénine (Edot HaMizrach)',
    sefariaLabelHe: 'ברכות הנהנין (עדות המזרח)',
  },
  {
    id: 'final_blessings',
    titleFr: 'Bénédictions finales',
    titleHe: 'ברכה אחרונה',
    descFr: 'Boré Néfachot ou Mé’éin Chaloch après avoir mangé ou bu',
    descHe: 'בורא נפשות או מעין שלוש לאחר אכילה ושתייה',
    sefariaRef: 'Siddur Edot HaMizrach, Al Hamihya',
    sefariaLabelFr: 'Al HaMihya & Boré Néfachot',
    sefariaLabelHe: 'מעין שלוש ובורא נפשות',
  },
  {
    id: 'hamapil',
    titleFr: 'Hamapil',
    titleHe: 'המפיל',
    descFr: 'Avant de dormir, avec le Chéma sur le lit',
    descHe: 'לפני השינה, עם קריאת שמע שעל המיטה',
    sefariaRef: 'Siddur Edot HaMizrach, Bedtime Shema',
    sefariaLabelFr: 'Kriat Chéma al HaMita & Hamapil',
    sefariaLabelHe: 'קריאת שמע שעל המיטה',
  },
  {
    id: 'other',
    titleFr: 'Autres bénédictions',
    titleHe: 'ברכות נוספות',
    descFr: 'Téfilat HaDerekh, bénédictions des fêtes et occasions spéciales',
    descHe: 'תפילת הדרך, ברכות החגים וברכות נוספות',
    sefariaRef: "Siddur Edot HaMizrach, Assorted Blessings and Prayers, Traveler's Prayer",
    sefariaLabelFr: 'Téfilat HaDerekh (Edot HaMizrach)',
    sefariaLabelHe: 'תפילת הדרך (עדות המזרח)',
  },
];
