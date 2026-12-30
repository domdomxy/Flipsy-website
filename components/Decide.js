'use client';
import { useState } from 'react';
import ReasonDialog from './ReasonDialog';
import { reportDo } from '../lib/actions';

// Start a review, or decide. Blacklisting asks for a second reason, the one the blacklisted side reads
export default function Decide({ id, kind, status }) {
  const [asking, setAsking] = useState(null);
  const panels = {
    blacklist: { title: `Blacklist this ${kind}?`, text: `The ${kind} can no longer use Flipsy, and the report is marked as actioned.`, label: `Reason sent to the ${kind}`, confirmLabel: `Blacklist ${kind}` },
    reporter: { title: 'Block the reporter?', text: 'The reporter is blacklisted from Flipsy and the report is dismissed.', label: 'Reason sent with the blacklist notice', confirmLabel: 'Block reporter' },
  };
  const panel = asking && panels[asking.do];

  return (
    <>
      <form action={reportDo} className="decide" onSubmit={(e) => {
        const choice = e.currentTarget.elements.do.value;
        if (!panels[choice]) return;
        e.preventDefault();
        setAsking({ do: choice, note: e.currentTarget.elements.note.value });
      }}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="do" defaultValue="" />
        <label>Reason sent to the reporter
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
      {panel && (
        <ReasonDialog title={panel.title} text={panel.text} confirmLabel={panel.confirmLabel} danger action={reportDo}
          askFor={{ name: 'targetNote', label: panel.label }} hint="This is separate from the reason the reporter gets. Don’t mention who reported."
          fields={{ id, do: asking.do, note: asking.note }} onClose={() => setAsking(null)} />
      )}
    </>
  );
}
