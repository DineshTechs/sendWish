import { MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRevalidator } from 'react-router';
import { regionName, useLocale, useT } from '@/lib/i18n';
import { COUNTRIES, countryName, STATES, stateName } from '@/lib/places';
import { getPrefs, setPrefs, type Prefs } from '@/lib/prefs';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogTrigger } from './ui/dialog';
import { Field, Select } from './ui/form';

/** Country, state and time zone. They decide which dates and which "today" the visitor sees. */
export function PlaceDialog({ prefs }: { prefs: Prefs }) {
  const t = useT();
  const revalidator = useRevalidator();
  const { lang } = useLocale();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState<Prefs>(prefs);
  const [zones, setZones] = useState<string[]>([prefs.tz]);
  useEffect(() => {
    if (!open) return;
    const now = getPrefs();
    // Offer the device's own time zone the first time.
    const device = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setValue({ country: now.country, state: now.state, tz: now.chosen ? now.tz : device || now.tz });
    setZones([...new Set([device, now.tz, ...(Intl.supportedValuesOf?.('timeZone') ?? [])].filter(Boolean))]);
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button id="place" variant="outline"><MapPin />{prefs.state && prefs.country === 'IN' ? `${t(stateName(prefs.state))}, ` : ''}{regionName(prefs.country, lang, countryName(prefs.country))}</Button></DialogTrigger>
      <DialogContent title={t('Your place')} description={t('Some festivals fall on different days in different places.')}>
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          setPrefs(value);
          setOpen(false);
          void revalidator.revalidate();
        }}>
          <Field label={t('Country')}>{(p) => <Select {...p} value={value.country} onChange={(e) => setValue({ ...value, country: e.target.value, state: '' })}>{COUNTRIES.map(([c, n]) => <option key={c} value={c}>{regionName(c, lang, n)}</option>)}</Select>}</Field>
          {value.country === 'IN' && <Field label={t('State or union territory')}>{(p) => <Select {...p} value={value.state} onChange={(e) => setValue({ ...value, state: e.target.value })}><option value="">{t('All of India')}</option>{STATES.map(([c, n]) => <option key={c} value={c}>{t(n)}</option>)}</Select>}</Field>}
          <Field label={t('Time zone')} hint={t('Decides when “today” begins.')}>{(p) => <Select {...p} value={value.tz} onChange={(e) => setValue({ ...value, tz: e.target.value })}>{zones.map((z) => <option key={z} value={z}>{z.replaceAll('_', ' ')}</option>)}</Select>}</Field>
          <Button type="submit" size="lg" className="w-full">{t('Save my place')}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
