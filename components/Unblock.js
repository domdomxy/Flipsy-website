'use client';
import { blacklistDo } from '../lib/actions';

export default function Unblock({ kind, target, name }) {
  return (
    <form action={blacklistDo} onSubmit={(e) => { if (!window.confirm(`Remove ${name} from the blacklist?`)) e.preventDefault(); }}>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="do" value="remove" />
      <input type="hidden" name="target" value={target} />
      <button className="button ghost">Remove</button>
    </form>
  );
}
