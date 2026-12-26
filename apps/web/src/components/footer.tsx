import { Link } from 'react-router';
import { useLocale, useT } from '@/lib/i18n';
import { write } from '@/lib/storage';
import { Logo } from './header';
import { InstallButton } from './install-button';

export function Footer() {
  const t = useT();
  const { site } = useLocale();
  const social = Object.entries(site.social).filter(([, url]) => url);
  const names: Record<string, string> = { facebook: 'Facebook', instagram: 'Instagram', x: 'X', youtube: 'YouTube' };
  const groups: [string, [string, string][]][] = [
    [t('Celebrate'), [['/festivals', t('nav.festivals')], ['/festival-calendar', t('nav.calendar')], ['/wishes', t('nav.wishes')], ['/greeting-templates', t('nav.templates')], ['/memes', t('Memes')], ['/create', t('nav.create')]]],
    [t('Learn'), [['/about-festivals', t('nav.about')], ['/articles', t('Articles')], ['/about', t('About {name}', { name: site.siteName })], ['/contact', t('Contact')]]],
    [t('Rules'), [['/privacy', t('Privacy policy')], ['/terms', t('Terms and conditions')], ['/disclaimer', t('Disclaimer')]]],
  ];
  return (
    <footer className="no-print mt-12 border-t border-line bg-tint">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-[36ch] text-muted">{t(site.tagline)}</p>
          {site.contactEmail && <p className="mt-3"><a className="link" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></p>}
          {social.length > 0 && <ul className="mt-4 flex flex-wrap gap-4">{social.map(([k, url]) => <li key={k}><a className="link" href={url} rel="noopener me" target="_blank">{names[k]}</a></li>)}</ul>}
          <InstallButton />
        </div>
        {groups.map(([title, links]) => (
          <div key={title}>
            <h2 className="text-xl">{title}</h2>
            <ul className="mt-2">{links.map(([to, label]) => <li key={to}><Link to={to} className="inline-block py-1.5 text-muted hover:text-accent hover:underline">{label}</Link></li>)}
              {title === t('Rules') && <li><button type="button" onClick={() => write('sw_consent', {})} className="py-1.5 text-muted hover:text-accent hover:underline">{t('Statistics choice')}</button></li>}
            </ul>
          </div>
        ))}
      </div>
      <p className="wrap border-t border-line py-5 text-[.95rem] text-muted">© {new Date().getUTCFullYear()} {site.siteName}. {t('Artwork, melodies and messages made for {name}.', { name: site.siteName })}</p>
    </footer>
  );
}
