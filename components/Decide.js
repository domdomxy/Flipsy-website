'use client';
import { reportDo } from '../lib/actions';

// Start a review, or decide with one reason box shared by the three decisions
export default function Decide({ id, kind, status }) {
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
        <small>The reporter sees this on the website and in a DM from Flipsy.</small>
      </label>
      <div>
        <button className="button" onClick={(e) => { e.currentTarget.form.elements.do.value = 'blacklist'; }}>Blacklist {kind}</button>
        <button className="button ghost" onClick={(e) => { e.currentTarget.form.elements.do.value = 'dismiss'; }}>Dismiss report</button>
        <button className="button ghost danger" onClick={(e) => { e.currentTarget.form.elements.do.value = 'reporter'; }}>Block reporter</button>
        {status === 'open' && (
          <button className="button ghost reviewstart" formNoValidate title="The reporter can’t cancel after this, and gets a DM."
            onClick={(e) => { e.currentTarget.form.elements.do.value = 'review'; }}>Start review</button>
        )}
      </div>
    </form>
  );
}
