import { markdown } from './markdown';
import { tagScript } from './tagscript';
import Stamp from '../components/Stamp';
import { Pill } from '../components/Mentions';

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
// Raw Discord mentions, plus the sample names the previews fill in
const PILLS = /(<@!?\d{15,21}>|<@&\d{15,21}>|<#\d{15,21}>|@everyone|@here|@domdomxy|@support|@Sam|@Mia|#welcome)/g;

// A script holding the sample values. `only` limits them to what exists where the message is sent.
export function sample(only, extra = {}) {
  const here = (key) => !only || only.some((name) => key === name || key.startsWith(`${name}(`) || key.startsWith(`${name}.`));
  const values = Object.fromEntries(Object.entries({ ...VARIABLES, ...PROPERTIES }).filter(([key]) => here(key)));
  if (!only) for (const [key, value] of Object.entries(values)) if (key.startsWith('user(')) values[key.replace('user', 'target')] = value;
  return tagScript({ ...values, ...extra });
}

// Text with TagScript run; mentions become pills where Discord would render them.
// `ran` means the script already ran. `raw` is for authors and footers, where Discord shows the marks as typed.
export function Filled({ text, only, plain, raw, ran }) {
  const pills = (value, id) => value.split(PILLS).map((part, i) => (i % 2 ? <Pill key={`${id}-${i}`} raw={part} /> : part));
  // split keeps the time and style of each <t:…> between the plain parts
  const leaf = (value, id) => (plain ? value : value.split(/<t:(-?\d{1,12})(?::([tTdDfFR]))?>/).map((part, i, all) => (
    i % 3 === 0 ? pills(part, `${id}-${i}`) : i % 3 === 1 ? <Stamp key={`${id}-${i}`} at={+part} style={all[i + 1]} /> : null
  )));
  const shown = ran ? String(text ?? '') : sample(only)(text);
  return raw ? shown : markdown(shown, leaf);
}
