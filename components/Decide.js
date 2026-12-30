'use client';
import { reportDo } from '../lib/actions';

// One reason box, shared by the three decisions
export default function Decide({ id, kind }) {
  const ask = { blacklist: `Blacklist this ${kind}?`, reporter: 'Blacklist the reporter and dismiss this report?' };
  return (
    <form action={reportDo} className="decide" onSubmit={(e) => {
      const question = ask[e.nativeEvent.submitter?.value];
      if (question && !window.confirm(question)) e.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <label>Reason for your decision
        <textarea name="note" rows={4} required minLength={3} maxLength={500} />
        <small>The person who sent the report can read this.</small>
      </label>
      <div>
        <button className="button" name="do" value="blacklist">Blacklist {kind}</button>
        <button className="button ghost" name="do" value="dismiss">Dismiss report</button>
        <button className="button ghost danger" name="do" value="reporter">Block reporter</button>
      </div>
    </form>
  );
}
