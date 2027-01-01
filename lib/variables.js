import { markdown } from './markdown';
import { tagScript } from './tagscript';

// Sample values for previews. The bot fills the real ones (core/placeholders.py).
export const VARIABLES = {
  server: 'Flipsy Home',
  user: '@domdomxy',
  'user.mention': '@domdomxy',
  username: 'domdom',
  channel: '#welcome',
  role: '@support',
  membercount: '128',
  'server.members': '128',
  'server.name': 'Flipsy Home',
  'server.id': '100000000000000001',
  'channel.name': 'welcome',
  'user.name': 'domdom',
  'user.id': '100000000000000002',
};
// Discord object properties, shown by the previews but not offered as buttons
const PROPERTIES = {
  'user(id)': '100000000000000002', 'user(name)': 'domdomxy', 'user(mention)': '@domdomxy', 'user(proper)': 'domdomxy',
  'user(avatar)': 'https://flipsy-website.vercel.app/logo.png', 'user(color)': '#5865f2', 'user(position)': '3',
  'user(created_at)': '2020-05-01 12:00:00', 'user(joined_at)': '2024-01-15 18:30:00', 'user(roleids)': '100000000000000003',
  'server(id)': '100000000000000001', 'server(members)': '128', 'server(icon)': 'https://flipsy-website.vercel.app/logo.png',
  'server(owner)': 'domdomxy', 'server(random)': 'Sam', 'server(roles)': '12', 'server(channels)': '24', 'server(created_at)': '2023-03-10 09:00:00',
  'channel(id)': '100000000000000004', 'channel(mention)': '#welcome', 'channel(topic)': 'Say hello', 'channel(slowmode)': '0', 'channel(position)': '2',
};
const PILLS = /(@domdomxy|@support|@Sam|@Mia|#welcome)/g;

// A script holding the sample values. `only` limits them to what exists where the message is sent.
export function sample(only, extra = {}) {
  const here = (key) => !only || only.some((name) => key === name || key.startsWith(`${name}(`) || key.startsWith(`${name}.`));
  const values = Object.fromEntries(Object.entries({ ...VARIABLES, ...PROPERTIES }).filter(([key]) => here(key)));
  if (!only) for (const [key, value] of Object.entries(values)) if (key.startsWith('user(')) values[key.replace('user', 'target')] = value;
  return tagScript({ ...values, ...extra });
}

// How Discord draws <t:…>; the preview uses UTC
function stampText(at, style = 'f') {
  const date = new Date(at * 1000);
  const show = (o) => date.toLocaleString('en-GB', { ...o, timeZone: 'UTC' });
  if (style === 'R') {
    const seconds = at - Date.now() / 1000;
    const [size, unit] = [[31536000, 'year'], [2592000, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute'], [1, 'second']].find(([s]) => Math.abs(seconds) >= s) ?? [1, 'second'];
    return new Intl.RelativeTimeFormat('en').format(Math.round(seconds / size), unit);
  }
  const day = { day: 'numeric', month: 'long', year: 'numeric' };
  const time = { hour: '2-digit', minute: '2-digit' };
  return show({ t: time, T: { ...time, second: '2-digit' }, d: { day: '2-digit', month: '2-digit', year: 'numeric' }, D: day, f: { ...day, ...time }, F: { weekday: 'long', ...day, ...time } }[style]);
}

// Text with TagScript run; mentions become pills where Discord would render them.
// `ran` means the script already ran. `raw` is for authors and footers, where Discord shows the marks as typed.
export function Filled({ text, only, plain, raw, ran }) {
  const leaf = (value, id) => (plain ? value : value.split(PILLS).map((part, i) => (i % 2 ? <span key={`${id}-${i}`} className="mention">{part}</span> : part)));
  const shown = ran ? String(text ?? '') : sample(only)(text);
  // Discord leaves timestamps as typed in titles, authors and footers
  if (raw || plain) return raw ? shown : markdown(shown, leaf);
  return markdown(shown.replace(/<t:(-?\d{1,12})(?::([tTdDfFR]))?>/g, (all, at, style) => stampText(+at, style)), leaf);
}
