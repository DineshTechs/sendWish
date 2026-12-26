import { SOLEMN, soundsFor, type Design } from '@sendwish/shared';
import { FESTIVALS } from './festivals';
import { MEMES } from './memes';

export const TEMPLATE_STYLES = [
  { slug: 'traditional', name: 'Traditional' }, { slug: 'premium', name: 'Premium' }, { slug: 'minimal', name: 'Minimal' }, { slug: 'modern', name: 'Modern' }, { slug: 'royal', name: 'Royal' },
  { slug: 'floral', name: 'Floral' }, { slug: 'animated', name: 'Animated' }, { slug: 'religious', name: 'Religious' }, { slug: 'corporate', name: 'Corporate' }, { slug: 'funny', name: 'Funny' }, { slug: 'meme', name: 'Meme' },
] as const;
type Style = Exclude<(typeof TEMPLATE_STYLES)[number]['slug'], 'meme'>;

/** A style is a set of design defaults. A festival adds its scene, palette and effect. */
const STYLES: Record<Style, Pick<Design, 'layout' | 'tone' | 'font' | 'animation'> & { opening?: Design['opening']; effect?: Design['effect']; type: 'STATIC' | 'ANIMATED' | 'INTERACTIVE' | 'FULLSCREEN'; label: string }> = {
  traditional: { layout: 'spread', tone: 'dark', font: 'rozha', animation: 'rise', type: 'FULLSCREEN', label: 'Classic' },
  premium: { layout: 'card', tone: 'dark', font: 'rozha', animation: 'unfold', opening: 'envelope', type: 'INTERACTIVE', label: 'Letter' },
  minimal: { layout: 'minimal', tone: 'light', font: 'rozha', animation: 'fade', effect: 'none', type: 'STATIC', label: 'Quiet' },
  modern: { layout: 'band', tone: 'light', font: 'poppins', animation: 'rise', effect: 'none', type: 'STATIC', label: 'Poster' },
  royal: { layout: 'centered', tone: 'dark', font: 'cinzel', animation: 'unfold', effect: 'sparkles', type: 'FULLSCREEN', label: 'Royal' },
  floral: { layout: 'wreath', tone: 'dark', font: 'vibes', animation: 'fade', effect: 'petals', type: 'ANIMATED', label: 'Garland' },
  animated: { layout: 'spread', tone: 'dark', font: 'rozha', animation: 'letters', type: 'ANIMATED', label: 'Celebration' },
  religious: { layout: 'arch', tone: 'dark', font: 'rozha', animation: 'fade', effect: 'embers', type: 'FULLSCREEN', label: 'Blessing' },
  corporate: { layout: 'band', tone: 'light', font: 'mukta', animation: 'none', effect: 'none', type: 'STATIC', label: 'Office' },
  funny: { layout: 'card', tone: 'dark', font: 'kalam', animation: 'letters', effect: 'confetti', opening: 'envelope', type: 'INTERACTIVE', label: 'Surprise' },
};

const EFFECT: Record<string, Design['effect']> = {
  diwali: 'fireworks', holi: 'colours', christmas: 'snow', 'new-year': 'fireworks', birthday: 'confetti', 'valentines-day': 'hearts', 'rose-day': 'petals', 'propose-day': 'hearts', 'chocolate-day': 'hearts', 'teddy-day': 'hearts', 'promise-day': 'hearts', 'hug-day': 'hearts', 'kiss-day': 'hearts', 'white-day': 'hearts', qixi: 'hearts', 'new-years-eve': 'fireworks', 'us-independence-day': 'fireworks', 'guy-fawkes-night': 'embers', lohri: 'embers', 'mardi-gras': 'confetti', 'christmas-eve': 'snow', 'orthodox-christmas': 'snow', 'april-fools-day': 'confetti', 'pohela-boishakh': 'petals', 'day-of-the-dead': 'petals', 'wedding-anniversary': 'hearts', marriage: 'petals', engagement: 'hearts', 'independence-day-india': 'confetti',
  'republic-day-india': 'confetti', 'raksha-bandhan': 'petals', onam: 'petals', 'mothers-day': 'petals', graduation: 'confetti', congratulations: 'confetti', 'chinese-new-year': 'fireworks', 'lunar-new-year': 'petals', 'durga-puja': 'petals', halloween: 'embers', thanksgiving: 'petals', 'baby-birth': 'sparkles', sorry: 'petals', 'miss-you': 'sparkles', 'i-love-you': 'hearts',
};

const SECOND_PALETTE: Record<string, string> = { diwali: 'peacock', holi: 'rani', 'raksha-bandhan': 'saffron', navratri: 'crimson', dussehra: 'marigold', 'ganesh-chaturthi': 'saffron', janmashtami: 'midnight', 'eid-ul-fitr': 'midnight', 'eid-ul-adha': 'emerald', christmas: 'crimson', 'new-year': 'marigold', 'independence-day-india': 'saffron', 'republic-day-india': 'tricolour', 'makar-sankranti': 'harvest', 'guru-nanak-jayanti': 'saffron', birthday: 'lilac' };

export interface TemplateSeed { slug: string; name: string; festival: string; style: Style | 'meme'; type: string; design: Design; featured: boolean; order: number }

/** One card for each joke and each occasion it suits. */
export const MEME_TEMPLATES: TemplateSeed[] = MEMES.flatMap((m) => m.occasions.map((slug, i) => {
  const f = FESTIVALS.find((x) => x.slug === slug)!;
  return {
    slug: `${slug}-meme-${m.id}`, name: `${f.name.replace(/ \(.*\)/, '')} Meme`, festival: slug, style: 'meme' as const, type: 'STATIC',
    design: { scene: `meme-${m.scene}`, palette: m.palette, layout: 'meme' as const, tone: 'dark' as const, font: 'rozha' as const, animation: 'rise' as const, effect: 'none' as const, opening: 'none' as const, textColour: null, background: null, music: false, sound: soundsFor(slug, f.scene)[0]! },
    featured: false, order: 20 + i,
  };
}));

const CARDS: TemplateSeed[] = FESTIVALS.flatMap((f, index) => {
  const solemn = SOLEMN.has(f.slug);
  const holy = f.kind === undefined && f.category !== 'international';
  const styles: Style[] = solemn
    ? ['minimal', 'religious']
    : f.major
      ? ['traditional', 'premium', holy ? 'religious' : 'royal', 'floral', 'minimal', 'corporate', 'funny']
      : f.kind === 'PERSONAL'
        ? ['animated', 'floral', 'minimal', 'funny']
        : [holy ? 'religious' : 'animated', 'premium', 'minimal', 'modern'];
  return styles.map((style, i) => {
    const { type, label, ...base } = STYLES[style];
    const alternate = i % 2 === 1 ? SECOND_PALETTE[f.slug] : undefined;
    return {
      slug: `${f.slug}-${style}`, name: `${f.name.replace(/ \(.*\)/, '')} ${label}`, festival: f.slug, style, type: solemn ? 'STATIC' : type,
      design: {
        scene: f.scene, palette: alternate ?? f.palette, layout: base.layout, tone: base.tone, font: base.font, animation: base.animation,
        effect: solemn ? 'none' : (base.effect ?? EFFECT[f.slug] ?? 'sparkles'), opening: base.opening ?? 'none', textColour: null, background: null, music: false, sound: soundsFor(f.slug, f.scene)[0]!,
      },
      featured: Boolean(f.major) && i === index % 3, order: i,
    };
  });
});
export const TEMPLATES: TemplateSeed[] = [...CARDS, ...MEME_TEMPLATES];
