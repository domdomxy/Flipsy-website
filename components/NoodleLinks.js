import { NOODLECORE } from '../lib/noodlecore';

export default function NoodleLinks() {
  return (
    <ul>
      {NOODLECORE.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="noreferrer"><b>{name}</b><small>{new URL(url).hostname.replace('www.', '')}</small></a></li>)}
    </ul>
  );
}
