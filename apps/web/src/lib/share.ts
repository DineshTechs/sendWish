import { shareLinks, type ShareChannel, type ShareText } from '@sendwish/shared';
import { api } from './api';

const EMOJI: Record<string, string> = {
  diwali: '🎆', holi: '🎨', 'eid-ul-fitr': '🌙', 'eid-ul-adha': '🌙', ramadan: '🌙', christmas: '🎄', 'new-year': '🎉', birthday: '🎂', 'raksha-bandhan': '🧡', 'valentines-day': '❤️', 'independence-day-india': '🇮🇳', 'republic-day-india': '🇮🇳',
  'get-well-soon': '💐', 'good-morning': '☀️', 'good-night': '🌙', onam: '🌼', pongal: '🌾', 'thank-you': '🙏', 'miss-you': '💛', 'i-love-you': '❤️', farewell: '👋', 'safe-journey': '🧳',
};
/** Mourning, reflection and apologies are shared without decoration. */
const QUIET = ['muharram', 'good-friday', 'all-saints-day', 'human-rights-day', 'paryushan', 'sorry', 'condolence'];

export function shareText(g: { title: string; festival: string; url: string }, t: (key: 'share.ready' | 'share.open' | 'share.invite') => string): ShareText {
  const heading = QUIET.includes(g.festival) ? g.title : `${/[!.?।]$/.test(g.title) ? g.title : `${g.title}!`} ${EMOJI[g.festival] ?? '✨'}`;
  return { title: g.title, before: `${heading}\n\n${t('share.ready')}\n\n${t('share.open')}`, after: t('share.invite'), url: g.url };
}
export const countShare = (token: string, channel: ShareChannel) => void api(`/greetings/${token}/share`, { body: { channel }, keepalive: true }).catch(() => {});
export { shareLinks };
