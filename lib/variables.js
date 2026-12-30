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

// Text with variables replaced; mentions become pills where Discord would render them.
// `raw` is for authors and footers, where Discord shows the marks as typed.
export function Filled({ text, only, plain, raw }) {
  const leaf = (value, id) => value.split(PATTERN).map((part, i) => {
    const key = i % 2 ? part.slice(1, -1) : null;
    if (!key || !Object.hasOwn(VARIABLES, key) || (only && !only.includes(key))) return part;
    return !plain && MENTIONS.includes(key) ? <span key={`${id}-${i}`} className="mention">{VARIABLES[key]}</span> : VARIABLES[key];
  });
  return raw ? leaf(String(text ?? ''), 'raw') : markdown(text, leaf);
}
