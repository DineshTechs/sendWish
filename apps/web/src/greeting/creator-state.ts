import { soundsFor, type CreateGreetingInput, type Design, type FestivalCard, type TemplateItem } from '@sendwish/shared';
import type { CardContent } from './card';
import type { Names } from './names-form';

export interface Draft extends Names {
  festival: string;
  template: string | null;
  backgroundUrl: string | null;
  design: Design;
  title: string;
  /** True once the person typed a heading, so changing the festival or language no longer replaces it. */
  ownTitle: boolean;
  message: string;
  wishId: string | null;
  lang: string;
  photo: { id: string; url: string } | null;
  expiryDays: number;
}
export const STEPS = ['Occasion', 'Card', 'Message', 'Names', 'Style', 'Send'] as const;
export const plainDesign = (f: Pick<FestivalCard, 'scene' | 'palette'>): Design => ({ scene: f.scene, palette: f.palette, layout: 'spread', tone: 'dark', font: 'rozha', animation: 'rise', effect: 'sparkles', opening: 'none', textColour: null, background: null, music: false, sound: 'box' });

export const newDraft = (lang: string): Draft => ({ festival: '', template: null, backgroundUrl: null, design: plainDesign({ scene: 'lights', palette: 'marigold' }), title: '', ownTitle: false, message: '', wishId: null, lang, senderName: '', senderPhone: '', showPhone: false, recipientName: '', photo: null, expiryDays: 0 });

export const withFestival = (d: Draft, f: Pick<FestivalCard, 'slug' | 'scene' | 'palette' | 'greeting'>): Draft =>
  d.festival === f.slug ? d : { ...d, festival: f.slug, template: null, backgroundUrl: null, design: { ...plainDesign(f), sound: soundsFor(f.slug, f.scene)[0]! }, title: d.ownTitle ? d.title : f.greeting, message: '', wishId: null };
export const withTemplate = (d: Draft, t: TemplateItem): Draft => ({ ...d, template: t.slug, backgroundUrl: t.backgroundUrl, design: { ...t.design, music: d.design.music, sound: d.design.sound } });

export const toCard = (d: Draft, t: (s: string) => string, placeholder = true): CardContent => ({
  title: d.title || (placeholder ? t('Your heading') : ''), message: d.message || (placeholder ? t('Your message goes here.') : ''), senderName: d.senderName || (placeholder ? t('forward.name') : ''), senderPhone: d.showPhone ? d.senderPhone : null,
  recipientName: d.recipientName || null, photoUrl: d.photo?.url ?? null, backgroundUrl: d.backgroundUrl, lang: d.lang, design: d.design,
});
export const toRequest = (d: Draft): CreateGreetingInput => ({
  festival: d.festival, template: d.template ?? undefined, wishId: d.wishId ?? undefined, lang: d.lang, title: d.title, message: d.message, design: d.design, photoId: d.photo?.id, senderName: d.senderName, senderPhone: d.senderPhone, showPhone: d.showPhone, recipientName: d.recipientName, expiryDays: d.expiryDays,
});
/** What still has to be filled in, by step. */
export function missing(d: Draft): Partial<Record<number, string>> {
  return { ...(d.festival ? {} : { 0: 'Choose an occasion' }), ...(d.title.trim() && d.message.trim() ? {} : { 2: 'Add a heading and a message' }), ...(d.senderName.trim() ? {} : { 3: 'Add your name' }) };
}

const KEY = 'sw_draft';
export const saveDraft = (d: Draft) => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* private mode */
  }
};
export function readDraft(): Draft | null {
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Draft | null;
    return d && typeof d.festival === 'string' && d.design ? { ...newDraft('en'), ...d } : null;
  } catch {
    return null;
  }
}
export const clearDraft = () => sessionStorage.removeItem(KEY);
