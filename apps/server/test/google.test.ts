import { describe, expect, it } from 'vitest';
import { publicAddress } from '../../web/src/lib/google';

describe('addresses given to Google Analytics', () => {
  it('never name a greeting, an account or search words', () => {
    for (const path of ['/g/tok_en12345', '/hi/g/tok_en12345', '/manage/tok_en12345#secret', '/account', '/signin?next=/account', '/admin/reports', '/search?q=asha', '/hi/wishes?q=asha&page=2']) expect(publicAddress(`https://utsavwish.com${path}`), path).toBe('https://utsavwish.com/');
  });
  it('keep the page and where the visitor came from', () => {
    expect(publicAddress('https://utsavwish.com/hi/festivals/diwali?utm_source=wa&x=1#top')).toBe('https://utsavwish.com/hi/festivals/diwali?utm_source=wa');
    expect(publicAddress('https://utsavwish.com/create?festival=holi&wish=abc')).toBe('https://utsavwish.com/create?festival=holi');
    expect(publicAddress('https://utsavwish.com/greeting-templates')).toBe('https://utsavwish.com/greeting-templates');
  });
});
