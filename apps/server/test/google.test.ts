import { describe, expect, it } from 'vitest';
import { filterReport, publicAddress } from '../../web/src/lib/google-filter';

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

describe('reports written by the script of Google', () => {
  const report = (fields: Record<string, string>) => `https://www.google-analytics.com/g/collect?${new URLSearchParams({ v: '2', tid: 'G-1', cid: '5', ...fields })}`;
  const state = () => ({ waiting: new Set(['/create']), titles: new Map([['/create', 'Create a card']]) });
  const S = 'https://utsavwish.com';
  it('lose private addresses, titles and unknown details', () => {
    const r = filterReport(report({ en: 'page_view', dl: `${S}/create?festival=holi&wish=1`, dr: `${S}/g/tok_en12345`, dt: 'A greeting from Asha', 'ep.link_url': 'https://wa.me/?text=tok_en12345' }), '', state());
    const q = new URL(r!.url).searchParams;
    expect(Object.fromEntries(q)).toEqual({ v: '2', tid: 'G-1', cid: '5', en: 'page_view', dl: `${S}/create?festival=holi`, dr: `${S}/`, dt: 'Create a card' });
  });
  it('count a page once', () => {
    const s = state();
    const view = report({ en: 'page_view', dl: `${S}/create` });
    expect(filterReport(view, '', s)).not.toBeNull();
    expect(filterReport(view, '', s)).toBeNull();
    expect(filterReport(report({ en: 'scroll', dl: `${S}/create` }), '', s)).not.toBeNull();
  });
  it('are stopped on private pages, for searches, for unknown events and at other addresses', () => {
    for (const f of [{ en: 'page_view', dl: `${S}/g/tok_en12345` }, { en: 'scroll', dl: `${S}/wishes?q=asha` }, { en: 'view_search_results', dl: `${S}/create` }, { en: 'file_download', dl: `${S}/create` }, { en: 'scroll', dl: `${S}/not-announced` }]) expect(filterReport(report(f), '', state()), JSON.stringify(f)).toBeNull();
    expect(filterReport('https://www.google-analytics.com/other?en=scroll', '', state())).toBeNull();
  });
  it('are checked line by line when several come together', () => {
    const r = filterReport(report({ dl: `${S}/create`, dr: `${S}/manage/tok` }), `en=scroll&epn.percent_scrolled=90\r\nen=click&ep.link_url=secret&ep.link_domain=wa.me\r\nen=form_start&ep.x=secret`, state())!;
    expect(r.body.split('\r\n')).toEqual(['en=scroll&epn.percent_scrolled=90', 'en=click&ep.link_domain=wa.me']);
    expect(r.url + r.body).not.toMatch(/secret|manage/);
  });
});
