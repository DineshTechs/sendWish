import { FESTIVALS, FUNNY_WISHES, MEME_CAPTIONS, MEME_TEMPLATES, MEMES, memeCaption } from '@sendwish/content';
import { UI } from '@sendwish/content/ui';
import { designSchema, LANGUAGES, SOLEMN } from '@sendwish/shared';
import { CHARACTER_IDS, CHARACTER_NAMES } from '@sendwish/templates';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { card, http } from './helpers';

const slugs = new Set(FESTIVALS.map((f) => f.slug));
const codes = LANGUAGES.map((l) => l.code);

describe('memes and sarcastic wishes', () => {
  it('belong to cheerful occasions only', () => {
    for (const day of [...MEMES.flatMap((m) => m.occasions), ...FUNNY_WISHES.map((w) => w.festival)]) {
      expect(slugs.has(day), day).toBe(true);
      expect(SOLEMN.has(day), day).toBe(false);
    }
    expect(new Set(FUNNY_WISHES.map((w) => w.text)).size).toBe(FUNNY_WISHES.length);
  });
  it('have words in every language', () => {
    for (const m of MEMES) expect(Object.keys(MEME_CAPTIONS[m.id] ?? {}).sort(), m.id).toEqual([...codes].sort());
    expect(Object.keys(MEME_CAPTIONS).length).toBe(MEMES.length);
    for (const [id, texts] of Object.entries(MEME_CAPTIONS)) for (const [lang, c] of Object.entries(texts)) expect(c.title.length > 3 && c.title.length <= 60 && c.message.length > 5 && c.message.length <= 110, `${id} ${lang} ${c.title.length} ${c.message.length}`).toBe(true);
    for (const lang of codes) expect(FUNNY_WISHES.filter((w) => w.lang === lang).length, lang).toBeGreaterThan(10);
    for (const [lang, words] of Object.entries(UI)) if (lang !== 'en') for (const name of [...Object.values(CHARACTER_NAMES), 'Meme', 'Sarcastic']) expect((words as unknown as Record<string, string>)[name], `${lang} ${name}`).toBeTruthy();
  });
  it('are valid cards with an original character', () => {
    expect(new Set(MEME_TEMPLATES.map((t) => t.slug)).size).toBe(MEME_TEMPLATES.length);
    for (const t of MEME_TEMPLATES) {
      expect(CHARACTER_IDS, t.slug).toContain(designSchema.parse(t.design).scene);
      expect(memeCaption(t.slug, 'hi')?.title, t.slug).toBeTruthy();
    }
    expect(memeCaption('diwali-traditional', 'en')).toBeNull();
  });
  it('are listed with their words and found by category', async () => {
    const memes = await http().get('/api/v1/templates?style=meme&festival=diwali&lang=hi').expect(200);
    expect(memes.body.total).toBe(MEMES.filter((m) => m.occasions.includes('diwali')).length);
    expect(memes.body.items[0].caption).toMatchObject({ title: expect.any(String), message: expect.any(String) });
    const wishes = await http().get('/api/v1/wishes?category=sarcastic&lang=en').expect(200);
    expect(wishes.body.total).toBeGreaterThan(50);
  });
  it('can be sent, forwarded and saved as a picture, with or without a photo', async () => {
    const t = MEME_TEMPLATES.find((x) => x.slug === 'diwali-meme-diet')!;
    const photo = await sharp({ create: { width: 900, height: 600, channels: 3, background: '#3a7' } }).jpeg().toBuffer();
    const { id } = (await http().post('/api/v1/media/photos').attach('file', photo, 'me.jpg').expect(201)).body;
    for (const over of [{}, { photoId: id }]) {
      const made = await http().post('/api/v1/greetings').send(card({ template: t.slug, design: t.design, ...memeCaption(t.slug, 'ta'), lang: 'ta', ...over })).expect(201);
      const copy = await http().post(`/api/v1/greetings/${made.body.token}/forward`).send({ senderName: 'Kabir' }).expect(201);
      const og = await http().get(`/og/greeting/${copy.body.token}.jpg`).expect(200);
      expect(await sharp(og.body).metadata()).toMatchObject({ width: 1200, height: 630 });
    }
  });
});
