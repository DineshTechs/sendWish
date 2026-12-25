import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router';

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    const bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    const link = /^\[(.+)\]\((.+)\)$/.exec(part);
    if (!link) return <Fragment key={i}>{part}</Fragment>;
    const [, label, to] = link as unknown as [string, string, string];
    if (to.startsWith('/') && !to.startsWith('//')) return <Link key={i} className="link" to={to}>{label}</Link>;
    return /^(https?:|mailto:)/.test(to) ? <a key={i} className="link" href={to} target="_blank" rel="noopener">{label}</a> : <Fragment key={i}>{label}</Fragment>;
  });
}
/** Headings, lists, bold and links. Everything else is shown as text, so an editor cannot add scripts by accident. */
export function Markdown({ text }: { text: string }) {
  return (
    <div className="max-w-[68ch] text-[1.13rem]">
      {text.split(/\n{2,}/).map((block, i) => {
        const b = block.trim();
        if (b.startsWith('### ')) return <h3 key={i} className="mt-7 text-2xl">{inline(b.slice(4))}</h3>;
        if (b.startsWith('## ')) return <h2 key={i} className="mt-10 text-3xl">{inline(b.slice(3))}</h2>;
        if (/^- /.test(b)) return <ul key={i} className="mt-3 list-disc space-y-1.5 ps-6">{b.split(/\n(?=- )/).map((l, k) => <li key={k}>{inline(l.replace(/^- /, ''))}</li>)}</ul>;
        return b && <p key={i} className="mt-3.5">{inline(b)}</p>;
      })}
    </div>
  );
}
