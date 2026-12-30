// Discord's formatting for the message previews. `leaf` draws the plain text between the marks.
const INLINE = /\\([\\`*_~|>#\-[\]()])|```(?:[\w+-]*\r?\n)?([\s\S]+?)```|`([^`\n]+)`|\|\|([\s\S]+?)\|\||\*\*\*([\s\S]+?)\*\*\*|\*\*([\s\S]+?)\*\*(?!\*)|__([\s\S]+?)__(?!_)|~~([\s\S]+?)~~|\*(?![\s*])((?:\*\*[^*]+\*\*|[^*])+?)\*(?!\*)|(?<![A-Za-z0-9])_(?![\s_])([^_]+?)_(?![A-Za-z0-9])|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<]*[^\s<.,:;!?)\]*_~|])/;
const BLOCK = /^(?:(#{1,3}) |(-#) |(>) |\s*([-*]) )(.*)$/;

const reveal = (e) => { e.preventDefault(); e.currentTarget.dataset.shown = 'true'; };
const link = (key, href, children) => <a key={key} href={href} target="_blank" rel="noreferrer">{children}</a>;

function inline(text, leaf, id) {
  const out = [];
  let rest = text;
  for (let n = 0, m; (m = INLINE.exec(rest)); n++) {
    const key = `${id}.${n}`;
    const [all, escaped, fence, code, spoiler, both, bold, under, strike, star, low, label, href, url] = m;
    const inner = (value) => inline(value, leaf, key);
    if (m.index) out.push(leaf(rest.slice(0, m.index), `${key}t`));
    if (escaped !== undefined) out.push(escaped);
    else if (fence !== undefined) out.push(<code key={key} className="codeblock">{fence.replace(/\n$/, '')}</code>);
    else if (code !== undefined) out.push(<code key={key}>{code}</code>);
    else if (spoiler !== undefined) out.push(<span key={key} className="spoiler" role="button" tabIndex={0} title="Show spoiler" onClick={reveal} onKeyDown={(e) => e.key === 'Enter' && reveal(e)}><span>{inner(spoiler)}</span></span>);
    else if (both !== undefined) out.push(<strong key={key}><em>{inner(both)}</em></strong>);
    else if (bold !== undefined) out.push(<strong key={key}>{inner(bold)}</strong>);
    else if (under !== undefined) out.push(<u key={key}>{inner(under)}</u>);
    else if (strike !== undefined) out.push(<s key={key}>{inner(strike)}</s>);
    else if (star !== undefined || low !== undefined) out.push(<em key={key}>{inner(star ?? low)}</em>);
    else if (label !== undefined) out.push(link(key, href, inner(label)));
    else out.push(link(key, url, url));
    rest = rest.slice(m.index + all.length);
  }
  if (rest) out.push(leaf(rest, `${id}end`));
  return out;
}

// Headings, quotes and lists work line by line. Other lines stay together so marks can span them.
export function markdown(text, leaf) {
  const out = [];
  let plain = [];
  const flush = () => { if (plain.length) out.push(...inline(plain.join('\n'), leaf, `p${out.length}`)); plain = []; };
  const lines = String(text ?? '').split('\n');
  for (let i = 0, fenced = false; i < lines.length; i++) {
    const line = lines[i];
    const m = !fenced && BLOCK.exec(line);
    if (!fenced && line.startsWith('>>> ')) {
      flush();
      out.push(<span key={`q${i}`} className="md-quote">{markdown([line.slice(4), ...lines.slice(i + 1)].join('\n'), leaf)}</span>);
      break;
    }
    if ((line.split('```').length - 1) % 2) fenced = !fenced;
    if (!m) { plain.push(line); continue; }
    flush();
    const [, heading, sub, quote, bullet, rest] = m;
    const kind = heading ? `md-h${heading.length}` : sub ? 'md-sub' : quote ? 'md-quote' : bullet && 'md-li';
    out.push(<span key={`l${i}`} className={kind}>{inline(rest, leaf, `l${i}`)}</span>);
  }
  flush();
  return out;
}
