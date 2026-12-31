import { markdown } from './markdown';

// Sample values for previews. The bot fills the real ones (core/placeholders.py).
export const VARIABLES = {
  server: 'Flipsy Home',
  user: '@domdomxy',
  'user.mention': '@domdomxy',
  username: 'domdom',
  channel: '#welcome',
  role: '@support',
  membercount: '128',
};
const MENTIONS = ['user', 'user.mention', 'channel', 'role'];
const PATTERN = /(\{[a-z]+(?:\.[a-z]+)?\})/g;

const holds = (c) => {
  const m = c.match(/^(.*?)(==|!=|>=|<=|>|<)(.*)$/s);
  if (!m) return c.trim().toLowerCase() === 'true';
  const [a, b] = [m[1].trim(), m[3].trim()];
  return { '==': a === b, '!=': a !== b, '>': +a > +b, '<': +a < +b, '>=': +a >= +b, '<=': +a <= +b }[m[2]];
};

export function preview(text) {
  let out = text;
  const vars = {};
  for (let i = 0; i < 100; i++) {
    let changed = false;
    out = out.replace(/\{(=|upper|lower|len|random|choose|if|math)(?:\(([^(){}]*)\))?:([^{}]*)\}|\{([a-z_]+)\}/, (whole, name, param, value, variable) => {
      changed = true;
      if (variable) return Object.hasOwn(vars, variable) ? vars[variable] : ((changed = false), whole);
      if (name === '=') { vars[param?.toLowerCase()] = value; return ''; }
      if (name === 'upper') return value.toUpperCase();
      if (name === 'lower') return value.toLowerCase();
      if (name === 'len') return String(value.length);
      if (name === 'random') return value.split(value.includes('~') ? '~' : ',')[0];
      if (name === 'choose') return value.split('|')[0];
      if (name === 'if') return value.split('|')[holds(param ?? '') ? 0 : 1] ?? '';
      // plain arithmetic only: the pattern leaves nothing but digits and operators to evaluate
      if (/^[\d\s+\-*/().%]{1,40}$/.test(value) && !value.includes('**')) {
        try { return String(Function(`return (${value})`)()); } catch { return whole; }
      }
      return (changed = false), whole;
    });
    if (!changed) break;
  }
  return out;
}

// Text with variables replaced; mentions become pills where Discord would render them.
// `raw` is for authors and footers, where Discord shows the marks as typed.
export function Filled({ text, only, plain, raw }) {
  const leaf = (value, id) => value.split(PATTERN).map((part, i) => {
    const key = i % 2 ? part.slice(1, -1) : null;
    if (!key || !Object.hasOwn(VARIABLES, key) || (only && !only.includes(key))) return part;
    return !plain && MENTIONS.includes(key) ? <span key={`${id}-${i}`} className="mention">{VARIABLES[key]}</span> : VARIABLES[key];
  });
  const shown = preview(String(text ?? ''));
  return raw ? leaf(shown, 'raw') : markdown(shown, leaf);
}
