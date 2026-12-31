import { AtSign, Cloud, Gamepad2, Github, Radio, Rss, Twitch, Youtube } from 'lucide-react';

export const PLATFORMS = [['youtube', 'YouTube', Youtube, 'New videos'], ['twitch', 'Twitch', Twitch, 'Going live'],
  ['github', 'GitHub', Github, 'Public activity'], ['rss', 'RSS feed', Rss, 'Blogs, news and more'],
  ['kick', 'Kick', Radio, 'Going live'], ['bluesky', 'Bluesky', Cloud, 'New posts'], ['mastodon', 'Mastodon', AtSign, 'New posts'], ['steam', 'Steam news', Gamepad2, 'Game updates']];

const HOSTS = { 'youtube.com': 'youtube', 'm.youtube.com': 'youtube', 'twitch.tv': 'twitch', 'm.twitch.tv': 'twitch', 'github.com': 'github',
  'kick.com': 'kick', 'bsky.app': 'bluesky', 'store.steampowered.com': 'steam' };

// The platform a pasted link or address belongs to, or null for a plain name
export function detect(text) {
  const value = text.trim();
  if (/^@?\w+@[\w-]+(\.[\w-]+)+$/.test(value)) return 'mastodon';
  if (!/^(https?:\/\/|www\.)|^[\w-]+(\.[\w-]+)+\//i.test(value)) return null;
  let url;
  try { url = new URL(/^https?:/i.test(value) ? value : `https://${value}`); } catch { return null; }
  const known = HOSTS[url.hostname.replace(/^www\./, '')];
  if (known) return known;
  return /^\/@\w+\/?$/.test(url.pathname) && !/medium\.com$/.test(url.hostname) ? 'mastodon' : 'rss';
}
