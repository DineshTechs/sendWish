export interface ShareText {
  title: string;
  /** Ready-made message, without the link. */
  before: string;
  after: string;
  url: string;
}

export const shareMessage = (s: ShareText) => `${s.before}\n${s.url}\n\n${s.after}`;

/** Official share addresses. They open the app where it is installed and the website elsewhere. */
export function shareLinks(s: ShareText) {
  const text = encodeURIComponent(shareMessage(s));
  const url = encodeURIComponent(s.url);
  return {
    whatsapp: `https://wa.me/?text=${text}`,
    telegram: `https://t.me/share/url?url=${url}&text=${encodeURIComponent(`${s.before}\n\n${s.after}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
    x: `https://x.com/intent/post?text=${encodeURIComponent(s.title)}&url=${url}`,
    // "?&body=" is understood by both Android and iOS.
    sms: `sms:?&body=${text}`,
    email: `mailto:?subject=${encodeURIComponent(s.title)}&body=${text}`,
  };
}

/** Numbers are stored as digits. Indian ones are shown in the usual two groups of five. */
export const formatPhone = (phone: string) => phone.replace(/^(?:(\+91)|)(\d{5})(\d{5})$/, (_, code: string | undefined, a: string, b: string) => `${code ? `${code} ` : ''}${a} ${b}`);
