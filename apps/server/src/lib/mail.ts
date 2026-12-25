import nodemailer from 'nodemailer';
import { config } from './config';

export const mailEnabled = Boolean(config.SMTP_URL && config.MAIL_FROM);
const transport = mailEnabled ? nodemailer.createTransport(config.SMTP_URL!, { connectionTimeout: 15_000, greetingTimeout: 15_000, socketTimeout: 30_000 } as object) : null;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
interface Mail {
  to: string;
  subject: string;
  title: string;
  lines: string[];
  button: [string, string];
  image?: { url: string; alt: string };
  footer?: string[];
  stopUrl?: string;
  /** The same key gives the same Message-ID, so a repeated attempt is recognised as one message. */
  key?: string;
  siteName: string;
}
export async function sendMail(m: Mail) {
  if (!transport) throw new Error('No mail service is connected');
  const host = new URL(config.PUBLIC_URL).hostname;
  const p = (s: string, style = '') => `<p style="margin:0 0 14px;white-space:pre-line;${style}">${esc(s)}</p>`;
  await transport.sendMail({
    from: config.MAIL_FROM, to: { name: '', address: m.to }, subject: m.subject.replace(/\s+/g, ' ').slice(0, 150),
    ...(m.key ? { messageId: `<${m.key}@${host}>` } : {}),
    ...(m.stopUrl ? { headers: { 'List-Unsubscribe': `<${m.stopUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } } : {}),
    text: [m.title, '', ...m.lines, '', `${m.button[0]}: ${m.button[1]}`, '', ...(m.footer ?? []), ...(m.stopUrl ? [`Stop these emails: ${m.stopUrl}`] : [])].join('\n'),
    html: `<!doctype html><html><body style="margin:0;background:#fbf4f8;padding:24px 12px;font:17px/1.55 system-ui,-apple-system,'Segoe UI',sans-serif;color:#2a1033"><div style="max-width:560px;margin:auto;background:#fff;border-radius:18px;overflow:hidden">${m.image ? `<a href="${esc(m.button[1])}"><img src="${esc(m.image.url)}" alt="${esc(m.image.alt)}" width="560" style="display:block;width:100%;height:auto;border:0"></a>` : ''}<div style="padding:26px"><h1 style="margin:0 0 14px;font-size:25px;line-height:1.25">${esc(m.title)}</h1>${m.lines.map((l) => p(l)).join('')}<p style="margin:22px 0"><a href="${esc(m.button[1])}" style="display:inline-block;background:#b8124f;color:#fff;text-decoration:none;font-weight:600;padding:13px 26px;border-radius:99px">${esc(m.button[0])}</a></p>${(m.footer ?? []).map((l) => p(l, 'font-size:14px;color:#6d5a75')).join('')}<p style="margin:0;font-size:14px;color:#6d5a75">${esc(m.siteName)}${m.stopUrl ? ` · <a href="${esc(m.stopUrl)}" style="color:#6d5a75">Stop these emails</a>` : ''}</p></div></div></body></html>`,
  });
}
