/** Clock moments used to decide which civil day a lunar day belongs to. */
export type TithiMoment = 'sunrise' | 'midday' | 'afternoon' | 'dusk' | 'midnight' | 'moonrise' | 'holika';

export type DateRule =
  | { type: 'fixed'; month: number; day: number; since?: number }
  | { type: 'nthWeekday'; month: number; weekday: number; nth: number; offset?: number }
  | { type: 'easter'; offset: number }
  /** month: amanta lunar month, 1 = Chaitra. tithi: 1-15 within the paksha (krishna 15 = new moon). */
  | { type: 'tithi'; month: number; paksha: 'shukla' | 'krishna'; tithi: number; at: TithiMoment; offset?: number }
  /** sign: 0 = Mesha (Aries), 9 = Makara (Capricorn). */
  | { type: 'sankranti'; sign: number; offset?: number }
  | { type: 'nakshatra'; sign: number; nakshatra: number }
  | { type: 'hijri'; month: number; day: number }
  | { type: 'chinese'; month: number; day: number }
  | { type: 'hebrew'; month: string; day: number }
  | { type: 'persian'; month: number; day: number };

export type Confidence = 'EXACT' | 'CALCULATED' | 'EXPECTED' | 'VERIFIED';

/** Calendar date as YYYY-MM-DD, with no time zone attached. */
export type IsoDate = string;

export interface Occurrence {
  date: IsoDate;
  confidence: Confidence;
}

export interface Place {
  latitude: number;
  longitude: number;
  /** Fixed offset of local civil time from UTC, in minutes. */
  utcOffset: number;
}
