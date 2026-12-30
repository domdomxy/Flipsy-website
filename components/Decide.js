'use client';
import { reportDo } from '../lib/actions';

// One reason box, shared by the three decisions
export default function Decide({ id, kind }) {
  const ask = { blacklist: `Blacklist this ${kind}?`, reporter: 'Blacklist the reporter and dismiss this report?' };
  return (
    <form action={reportDo} className="decide" onSubmit={(e) => {
      const question = ask[e.currentTarget.elements.do.value];
      if (question && !window.confirm(question)) e.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="do" defaultValue="" />
      <label>Reason for your decision
        <textarea name="note" rows={4} required minLength={3} maxLength={500} />
        <small>The reporter can read this, and it is posted publicly in the support server. Don’t include names.</small>
      </label>
      <div>
        <button className="button" onClick={(e) => { e.currentTarget.form.elements.do.value = 'blacklist'; }}>Blacklist {kind}</button>
        <button className="button ghost" onClick={(e) => { e.currentTarget.form.elements.do.value = 'dismiss'; }}>Dismiss report</button>
        <button className="button ghost danger" onClick={(e) => { e.currentTarget.form.elements.do.value = 'reporter'; }}>Block reporter</button>
      </div>
    </form>
  );
}
