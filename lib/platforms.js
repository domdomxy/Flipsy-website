import { AtSign, Cloud, Gamepad2, Github, Radio, Rss, Twitch, Youtube } from 'lucide-react';

export const PLATFORMS = [['youtube', 'YouTube', Youtube, 'New videos'], ['twitch', 'Twitch', Twitch, 'Going live'],
  ['github', 'GitHub', Github, 'Public activity'], ['rss', 'RSS feed', Rss, 'Blogs, news and more'],
  ['kick', 'Kick', Radio, 'Going live'], ['bluesky', 'Bluesky', Cloud, 'New posts'], ['mastodon', 'Mastodon', AtSign, 'New posts'], ['steam', 'Steam news', Gamepad2, 'Game updates']];

const HOSTS = { 'youtube.com': 'youtube', 'm.youtube.com': 'youtube', 'twitch.tv': 'twitch', 'm.twitch.tv': 'twitch', 'github.com': 'github',
  'kick.com': 'kick', 'bsky.app': 'bluesky', 'store.steampowered.com': 'steam' };

// Sites people paste that Flipsy can't follow
const UNSUPPORTED = { 'instagram.com': 'Instagram', 'tiktok.com': 'TikTok', 'x.com': 'X', 'twitter.com': 'X', 'facebook.com': 'Facebook', 'fb.com': 'Facebook',
  'threads.net': 'Threads', 'threads.com': 'Threads', 'linkedin.com': 'LinkedIn', 'snapchat.com': 'Snapchat', 'discord.com': 'Discord', 'discord.gg': 'Discord',
  't.me': 'Telegram', 'telegram.me': 'Telegram', 'whatsapp.com': 'WhatsApp', 'pinterest.com': 'Pinterest', 'spotify.com': 'Spotify', 'reddit.com': 'Reddit' };

// The name of the unsupported site a link points to, or null
export function unsupported(text) {
  const value = text.trim();
  if (/\s|^@|\.(rss|xml|atom)\/?$/i.test(value) || !value.includes('.')) return null;
  let host;
  try { host = new URL(/^https?:/i.test(value) ? value : `https://${value}`).hostname.toLowerCase(); } catch { return null; }
  const found = Object.keys(UNSUPPORTED).find((site) => host === site || host.endsWith(`.${site}`));
  return found ? UNSUPPORTED[found] : null;
}

// The platform a pasted link or address belongs to, or null for a plain name
export function detect(text) {
  const value = text.trim();
  if (unsupported(value)) return null;
  if (/^@?\w+@[\w-]+(\.[\w-]+)+$/.test(value)) return 'mastodon';
  if (!/^(https?:\/\/|www\.)|^[\w-]+(\.[\w-]+)+\//i.test(value)) return null;
  let url;
  try { url = new URL(/^https?:/i.test(value) ? value : `https://${value}`); } catch { return null; }
  const known = HOSTS[url.hostname.replace(/^www\./, '')];
  if (known) return known;
  return /^\/@\w+\/?$/.test(url.pathname) && !/medium\.com$/.test(url.hostname) ? 'mastodon' : 'rss';
}
