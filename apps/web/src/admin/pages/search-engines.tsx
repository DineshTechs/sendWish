import { SEO_PAGES, type PageSeo } from '@sendwish/shared';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/form';
import { formatDate, useSite } from '@/lib/i18n';
import { Head, Loading, Pick, Switches, Toggle, useRemote, useSave } from '../kit';

type Path = (typeof SEO_PAGES)[number];
interface Seo { indexing: boolean; googleVerification: string; bingVerification: string; googleAnalytics: string; pages: Partial<Record<string, Partial<Record<Path, PageSeo>>>> }
interface Overview { seo: Seo; url: string; pages: number; languages: number; canTellBing: boolean; lastSent: { at: string; count: number } | null }
const NAMES: Record<Path, string> = { '/': 'Home page', '/festivals': 'Festivals', '/festival-calendar': 'Festival calendar', '/wishes': 'Wishes', '/greeting-templates': 'Greeting cards', '/memes': 'Memes', '/create': 'Create a card', '/about-festivals': 'About festivals', '/articles': 'Articles' };
const Out = ({ href, children }: { href: string; children: string }) => <a className="link break-all" href={href} target="_blank" rel="noreferrer">{children}</a>;
/** Search engines cut longer texts, so the count helps while writing. */
const length = (text: string, best: number) => `${text.length} characters. Up to about ${best} is usually shown in full. Empty uses the built-in text.`;

export function SearchEngines() {
  const { data, reload } = useRemote<Overview>('/seo');
  const { languages, siteName } = useSite();
  const [s, setS] = useState<Seo | null>(null);
  const [lang, setLang] = useState('en');
  const { errors, busy, save } = useSave();
  const bing = useSave();
  useEffect(() => { if (data) setS((old) => old ?? data.seo); }, [data]);
  if (!s || !data) return <Loading />;
  const write = (path: Path, change: Partial<PageSeo>) => setS({ ...s, pages: { ...s.pages, [lang]: { ...s.pages[lang], [path]: { title: '', description: '', ...s.pages[lang]?.[path], ...change } } } });
  const submit = async () => {
    const r = await save<Overview>('/seo', s, 'PUT');
    if (!r) return;
    setS(r.seo);
    void reload();
  };
  const tell = async () => { if (await bing.save('/seo/indexnow', {}, 'POST', 'Bing has the list of new and changed pages')) void reload(); };
  return (
    <form noValidate className="max-w-3xl space-y-10" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <Head title="Google and Bing" lead={`${data.pages} pages in ${data.languages} languages are offered to search engines.`}><Button type="submit" disabled={busy}>Save</Button></Head>
      <section><Switches><Toggle label="Allow search engines" hint="Turn this off only for a test site. Google and Bing then remove every page from their results." checked={s.indexing} onChange={(indexing) => setS({ ...s, indexing })} /></Switches></section>
      <section>
        <h2 className="text-2xl">Prove that the site is yours</h2>
        <p className="mt-1 mb-4 text-muted">Choose the HTML tag method in each service, paste the code here, save, and then press Verify there.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Google Search Console code" hint={<>From <Out href="https://search.google.com/search-console">Google Search Console</Out>. You can paste the whole tag.</>} error={errors.googleVerification}>{(p) => <Input {...p} value={s.googleVerification} onChange={(e) => setS({ ...s, googleVerification: e.target.value })} />}</Field>
          <Field label="Bing Webmaster Tools code" hint={<>From <Out href="https://www.bing.com/webmasters">Bing Webmaster Tools</Out>. You can paste the whole tag.</>} error={errors.bingVerification}>{(p) => <Input {...p} value={s.bingVerification} onChange={(e) => setS({ ...s, bingVerification: e.target.value })} />}</Field>
        </div>
      </section>
      <section>
        <h2 className="text-2xl">Google Analytics</h2>
        <p className="mt-1 mb-4 text-muted">Shows how many people visit, from where, and which pages they open. Leave it empty to keep Google Analytics off.</p>
        <Field label="Measurement ID" hint={<>In <Out href="https://analytics.google.com">Google Analytics</Out>, open Admin, Data streams, your website. The ID starts with G-. You can paste the whole code.</>} error={errors.googleAnalytics}>{(p) => <Input {...p} className="max-w-xs" autoComplete="off" spellCheck={false} value={s.googleAnalytics} onChange={(e) => setS({ ...s, googleAnalytics: e.target.value })} />}</Field>
        <p className="mt-4 font-semibold">{data.seo.googleAnalytics ? `On, with ${data.seo.googleAnalytics}.` : 'Off.'}</p>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-muted">
          <li>Each visitor is asked first. Only those who say yes are counted, so Google shows fewer visits than there are.</li>
          <li>Greetings, the share screen, accounts, searches and this admin area are never sent to Google.</li>
          <li>The test in Google Analytics may say that no tag was found, because it never answers the question. Open the site, say yes, and look at Realtime instead.</li>
          <li>The privacy policy gets a paragraph about Google Analytics while it is on.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-2xl">Site map</h2>
        <p className="mt-1">Give this address to both services once. It always lists the current pages.</p>
        <p className="mt-2"><Out href={`${data.url}/sitemap.xml`}>{`${data.url}/sitemap.xml`}</Out></p>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <Button variant="outline" disabled={!data.canTellBing || bing.busy} onClick={tell}>{bing.busy ? 'Sending' : 'Tell Bing about new pages'}</Button>
          <p className="min-w-60 flex-1 text-muted">{!data.canTellBing ? 'This works on the public site while search engines are allowed.' : data.lastSent ? `Last sent ${formatDate(data.lastSent.at, 'medium')}: ${data.lastSent.count} pages.` : 'Sends the addresses of all pages the first time, and later only the changed ones. Google has no such service.'}</p>
        </div>
      </section>
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-2xl">Titles and descriptions</h2><p className="mt-1 text-muted">What people read in the search results.</p></div><div className="w-52"><Pick label="Language" value={lang} onChange={setLang} options={languages.map((l) => [l.code, l.name] as const)} /></div></div>
        <ul className="divide-y divide-line rounded-card border border-line bg-surface">
          {SEO_PAGES.map((path) => {
            const own = s.pages[lang]?.[path] ?? { title: '', description: '' };
            return (
              <li key={path}><details><summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 px-4 py-2"><span className="font-semibold">{NAMES[path]}</span><span className="text-muted">{own.title || own.description ? 'Your text' : 'Built-in text'}</span></summary>
                <div className="space-y-4 px-4 pb-5" lang={lang}>
                  <Field label="Title" hint={`${length(own.title, 60)} ${siteName} is added at the end if it is missing.`} error={errors[`pages.${lang}.${path}.title`]}>{(p) => <Input {...p} dir="auto" maxLength={120} value={own.title} onChange={(e) => write(path, { title: e.target.value })} />}</Field>
                  <Field label="Description" hint={length(own.description, 155)} error={errors[`pages.${lang}.${path}.description`]}>{(p) => <Textarea {...p} dir="auto" rows={3} maxLength={300} value={own.description} onChange={(e) => write(path, { description: e.target.value })} />}</Field>
                </div></details></li>
            );
          })}
        </ul>
        <p className="mt-4 text-muted">Each festival has its own title and description under <Link className="link" to="/festivals">Festivals</Link>, and each article under <Link className="link" to="/pages">Articles and pages</Link>.</p>
      </section>
    </form>
  );
}
