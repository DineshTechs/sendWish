import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Field, Input, Select } from '@/components/ui/form';
import { formatDate } from '@/lib/i18n';
import { Badge, useSave } from './kit';

export type Rule = { type: string } & Record<string, string | number | undefined>;
type Spec = { key: string; label: string; options?: (readonly [string | number, string])[]; min?: number; max?: number; optional?: boolean };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((m, i) => [i + 1, m] as const);
const from = (names: string, start: number) => names.split(',').map((m, i) => [i + start, m] as const);
const HINDU = from('Chaitra,Vaishakha,Jyeshtha,Ashadha,Shravana,Bhadrapada,Ashwin,Kartik,Margashirsha,Pausha,Magha,Phalguna', 1);
const HIJRI = from("Muharram,Safar,Rabi al-Awwal,Rabi al-Thani,Jumada al-Ula,Jumada al-Akhirah,Rajab,Sha'ban,Ramadan,Shawwal,Dhu al-Qadah,Dhu al-Hijjah", 1);
const PERSIAN = from('Farvardin,Ordibehesht,Khordad,Tir,Mordad,Shahrivar,Mehr,Aban,Azar,Dey,Bahman,Esfand', 1);
const SIGNS = from('Mesha,Vrishabha,Mithuna,Karka,Simha,Kanya,Tula,Vrischika,Dhanu,Makara,Kumbha,Meena', 0);
const STARS = from('Ashwini,Bharani,Krittika,Rohini,Mrigashira,Ardra,Punarvasu,Pushya,Ashlesha,Magha,Purva Phalguni,Uttara Phalguni,Hasta,Chitra,Swati,Vishakha,Anuradha,Jyeshtha,Mula,Purva Ashadha,Uttara Ashadha,Shravana,Dhanishta,Shatabhisha,Purva Bhadrapada,Uttara Bhadrapada,Revati', 0);
const DAY: Spec = { key: 'day', label: 'Day', min: 1, max: 31 };
const SHIFT: Spec = { key: 'offset', label: 'Days after (or before, with a minus)', min: -60, max: 60, optional: true };
const TYPES: Record<string, { label: string; start: Rule; fields: Spec[] }> = {
  fixed: { label: 'Same date every year', start: { type: 'fixed', month: 1, day: 1 }, fields: [{ key: 'month', label: 'Month', options: MONTHS }, DAY] },
  nthWeekday: { label: 'A weekday of a month', start: { type: 'nthWeekday', month: 5, weekday: 0, nth: 2 }, fields: [{ key: 'month', label: 'Month', options: MONTHS }, { key: 'weekday', label: 'Weekday', options: from('Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday', 0) }, { key: 'nth', label: 'Which one', options: [[1, 'First'], [2, 'Second'], [3, 'Third'], [4, 'Fourth'], [5, 'Fifth'], [-1, 'Last']] }, SHIFT] },
  tithi: { label: 'Hindu lunar day', start: { type: 'tithi', month: 1, paksha: 'shukla', tithi: 1, at: 'sunrise' }, fields: [{ key: 'month', label: 'Lunar month (ending at new moon)', options: HINDU }, { key: 'paksha', label: 'Half', options: [['shukla', 'Shukla, waxing'], ['krishna', 'Krishna, waning']] }, { key: 'tithi', label: 'Lunar day', min: 1, max: 15 }, { key: 'at', label: 'Must be present at', options: [['sunrise', 'Sunrise'], ['midday', 'Midday'], ['afternoon', 'Afternoon'], ['dusk', 'Dusk'], ['midnight', 'Midnight'], ['moonrise', 'Moonrise'], ['holika', 'Dusk, Holika rule']] }, SHIFT] },
  sankranti: { label: 'Sun enters a sign', start: { type: 'sankranti', sign: 9 }, fields: [{ key: 'sign', label: 'Sign', options: SIGNS }, SHIFT] },
  nakshatra: { label: 'Star of a solar month', start: { type: 'nakshatra', sign: 4, nakshatra: 21 }, fields: [{ key: 'sign', label: 'Solar month', options: SIGNS }, { key: 'nakshatra', label: 'Star', options: STARS }] },
  hijri: { label: 'Hijri calendar date', start: { type: 'hijri', month: 10, day: 1 }, fields: [{ key: 'month', label: 'Month', options: HIJRI }, { ...DAY, max: 30 }] },
  easter: { label: 'Counted from Easter', start: { type: 'easter', offset: 0 }, fields: [{ ...SHIFT, min: -100, max: 100, optional: false }] },
  chinese: { label: 'Chinese calendar date', start: { type: 'chinese', month: 1, day: 1 }, fields: [{ key: 'month', label: 'Month', min: 1, max: 12 }, { ...DAY, max: 30 }] },
  hebrew: { label: 'Hebrew calendar date', start: { type: 'hebrew', month: 'Tishri', day: 1 }, fields: [{ key: 'month', label: 'Month', options: ['Tishri', 'Heshvan', 'Kislev', 'Tevet', 'Shevat', 'Adar', 'Nisan', 'Iyar', 'Sivan', 'Tamuz', 'Av', 'Elul'].map((m) => [m, m] as const) }, { ...DAY, max: 30 }] },
  persian: { label: 'Persian calendar date', start: { type: 'persian', month: 1, day: 1 }, fields: [{ key: 'month', label: 'Month', options: PERSIAN }, DAY] },
};
interface Found { date: string; confidence: string }
export function RuleEditor({ value, onChange }: { value: Rule | null; onChange: (r: Rule | null) => void }) {
  const { save, busy } = useSave();
  const [dates, setDates] = useState<Found[] | null>(null);
  const type = value ? TYPES[value.type] : undefined;
  const set = (r: Rule | null) => {
    onChange(r);
    setDates(null);
  };
  return (
    <div className="space-y-4">
      <Field label="Date rule" hint="The date is worked out for every year. Nothing is typed in by year.">{(p) => <Select {...p} value={value?.type ?? ''} onChange={(e) => set(e.target.value ? { ...TYPES[e.target.value]!.start } : null)}><option value="">None, only the verified dates</option>{Object.entries(TYPES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</Select>}</Field>
      {value && type?.fields.map((s) => (
        <Field key={s.key} label={s.label}>{(p) => {
          const typed = (v: string) => (s.options && typeof s.options[0]![0] === 'string' ? v : v === '' && s.optional ? undefined : Number(v));
          return s.options ? <Select {...p} value={value[s.key]} onChange={(e) => set({ ...value, [s.key]: typed(e.target.value) })}>{s.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</Select> : <Input {...p} type="number" min={s.min} max={s.max} value={value[s.key] ?? ''} onChange={(e) => set({ ...value, [s.key]: typed(e.target.value) } as Rule)} />;
        }}</Field>
      ))}
      {value && <Button variant="outline" size="sm" disabled={busy} onClick={async () => setDates((await save<{ dates: Found[] }>('/festivals/preview-dates', { rule: value }, 'POST', ''))?.dates ?? null)}>Check the next dates</Button>}
      {dates && <ul aria-label="Dates from this rule" className="space-y-1">{dates.map((d) => <li key={d.date}>{formatDate(d.date, 'medium')} <Badge>{d.confidence.toLowerCase()}</Badge></li>)}{dates.length === 0 && <li>This rule gives no dates.</li>}</ul>}
    </div>
  );
}
