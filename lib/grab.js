import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

// Fetch a picture someone linked to. The browser can't crop another site's image, so the server brings it over.
const MOST = 3_000_000; // bytes
const PRIVATE = new BlockList();
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.168.0.0', 16], ['224.0.0.0', 3]]) PRIVATE.addSubnet(net, bits);
for (const [net, bits] of [['::', 127], ['fc00::', 7], ['fe80::', 10], ['ff00::', 8]]) PRIVATE.addSubnet(net, bits, 'ipv6');

// never let a link reach the server's own network
async function open(url) {
  if (url.protocol !== 'https:') return false;
  const host = url.hostname.replace(/^\[|\]$/g, '');
  const found = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host, { all: true });
  return found.every(({ address, family }) => !PRIVATE.check(address, family === 6 ? 'ipv6' : 'ipv4'));
}

export async function grabImage(link) {
  try {
    let url = new URL(link);
    const signal = AbortSignal.timeout(8000);
    for (let hop = 0; hop < 4; hop++) {
      if (!(await open(url))) return { error: 'Use a public link that starts with https://.' };
      const res = await fetch(url, { redirect: 'manual', signal, cache: 'no-store', headers: { 'User-Agent': 'FlipsyWeb/1.0 (https://github.com/domdomxy/Flipsy-website)' } });
      if (res.status >= 300 && res.status < 400 && res.headers.get('location')) {
        url = new URL(res.headers.get('location'), url);
        continue;
      }
      const type = res.headers.get('content-type')?.split(';')[0].trim() ?? '';
      if (!res.ok || !/^image\/(png|jpeg|webp|gif|avif)$/.test(type)) return { error: 'That link isn’t a picture. Open the image itself and copy its address.' };
      const parts = [];
      let size = 0;
      for await (const part of res.body) {
        size += part.length;
        if (size > MOST) return { error: 'That picture is over 3 MB. Download it and upload it instead.' };
        parts.push(part);
      }
      return { data: `data:${type};base64,${Buffer.concat(parts).toString('base64')}` };
    }
    return { error: 'That link redirects too many times.' };
  } catch {
    return { error: 'That link couldn’t be opened. Check it and try again.' };
  }
}
