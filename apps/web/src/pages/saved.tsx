import type { Paged, TemplateItem, WishItem } from '@sendwish/shared';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Empty, PageHead, Section } from '@/components/bits';
import { TemplateGrid } from '@/components/template-card';
import { WishCard } from '@/components/wish-card';
import { useAccount } from '@/lib/account';
import { api } from '@/lib/api';
import { Rich, useLocale, useT } from '@/lib/i18n';
import type { MetaFn } from '@/lib/seo';
import { MINE, RECENT, useStored } from '@/lib/storage';
import { tile } from '@/lib/utils';

export const meta: MetaFn = () => ({ title: 'Saved', noindex: true });
export default function Saved() {
  const t = useT();
  const { saved, user } = useAccount();
  const { lang } = useLocale();
  const mine = useStored('sw_mine', MINE);
  const recent = useStored('sw_recent', RECENT);
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [ready, setReady] = useState(false);
  const [wishIds, slugs] = [saved.wish.slice(0, 24).join(','), saved.template.slice(0, 24).join(',')];
  useEffect(() => {
    Promise.all([wishIds ? api<Paged<WishItem>>('/wishes', { query: { ids: wishIds, lang } }) : null, slugs ? api<Paged<TemplateItem>>('/templates', { query: { slugs, lang } }) : null]).then(([w, t]) => {
      setWishes(w?.items ?? []);
      setTemplates(t?.items ?? []);
    }).catch(() => {}).finally(() => setReady(true));
  }, [wishIds, slugs, lang]);
  const none = ready && !mine.length && !recent.length && !wishes.length && !templates.length;
  const Row = ({ children }: { children: ReactNode }) => <ul className="divide-y divide-line border-y border-line">{children}</ul>;
  return (
    <>
      <PageHead title={t('Saved')} lead={user ? t('Your favourites are kept in your account.') : <><Rich text={t('Kept in this browser. <a>Sign in</a> to have your favourites everywhere.')} link={(x) => <Link to="/signin" className="link">{x}</Link>} /></>} />
      {none && <div className="wrap"><Empty title={t('Nothing here yet')}>{t('Tap the heart on a message or a card, and it will wait for you here. Greetings you create or open appear here too.')}{' '}<Link className="link" to="/greeting-templates">{t('Look at the cards')}</Link></Empty></div>}
      {mine.length > 0 && <Section title={t('Greetings you made')} className="py-6"><Row>{mine.map((m) => <li key={m.token} className="flex flex-wrap items-center gap-x-5 gap-y-1 py-3"><Link to={`/g/${m.token}`} className="me-auto text-lg font-semibold hover:text-accent">{m.title}{m.to && <span className="font-normal text-muted"> · {m.to}</span>}</Link><Link className="link py-2" to={`/manage/${m.token}#${m.manageToken}`}>{t('Manage')}</Link></li>)}</Row></Section>}
      {recent.length > 0 && <Section title={t('Recently opened')} className="py-6"><ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{recent.map((r) => <li key={r.token} className="relative flex items-center gap-3 rounded-card border border-line p-3 hover:border-accent"><img src={tile(r.scene, r.palette)} alt="" className="h-14 w-18 rounded-lg object-cover" /><div className="min-w-0"><Link to={`/g/${r.token}`} className="block truncate font-semibold after:absolute after:inset-0 after:content-['']">{r.title}</Link><p className="truncate text-muted">{r.from}</p></div></li>)}</ul></Section>}
      {wishes.length > 0 && <Section title={t('Messages')} className="py-6"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{wishes.map((w) => <WishCard key={w.id} w={w} />)}</div></Section>}
      {templates.length > 0 && <Section title={t('Cards')} className="py-6"><TemplateGrid items={templates} /></Section>}
    </>
  );
}
