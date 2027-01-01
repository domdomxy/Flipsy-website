'use client';
import { useEffect, useRef, useState } from 'react';
import { worldDo } from '../lib/actions';
import PictureField from './PictureField';

const FIELDS = [['weight', 'How often it appears (1 to 100)', 1, 100, 20], ['pay', 'Pay in noodles', 1, 10000, 100], ['moves', 'Chance it moves, %', 0, 80, 25]];

function Dialog({ animal, areas, onClose }) {
  const ref = useRef(null);
  const [upload, setUpload] = useState('');
  const fresh = !animal.name;
  const added = fresh || animal.added;
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className="shopdialog" onClose={onClose} aria-label={animal.name || 'New animal'}>
      <form action={worldDo} onSubmit={() => ref.current.close()}>
        <header><div><h2>{animal.name || 'New animal'}</h2></div></header>
        <input type="hidden" name="kind" value="animal" />
        <input type="hidden" name="image" value={upload} />
        <div className="dialogbody">
          <div className="dialogpreview">
            {animal.thumb && !upload && <img src={animal.thumb} alt="Current picture" style={{ width: '100%' }} />}
            <span>Picture, shown as a circle</span>
            <PictureField width={400} height={400} onChange={setUpload} />
          </div>
          <div className="dialogfields">
            <label>Name<input name="name" defaultValue={animal.name} readOnly={!fresh} maxLength={30} required /></label>
            {FIELDS.map(([key, text, min, max, start]) => <label key={key}>{text}<input type="number" name={key} min={min} max={max} defaultValue={animal[key] ?? start} required /></label>)}
            {added && (
              <fieldset className="checks"><legend>Hunting areas</legend>
                {areas.map((a) => <label key={a}><input type="checkbox" name="areas" value={a} defaultChecked={animal.areas?.includes(a)} />{a}</label>)}
              </fieldset>
            )}
          </div>
        </div>
        <div className="savebar">
          {!fresh && (animal.added || animal.edited) && <button className="button ghost danger remove" name="type" value="world_delete" formNoValidate>{animal.added ? 'Remove' : 'Restore original'}</button>}
          <button className="button" name="type" value="world_save" disabled={fresh && !upload}>Save</button>
          <button type="button" className="button ghost" onClick={() => ref.current.close()}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
}

export default function AnimalEditor({ animals, areas }) {
  const [open, setOpen] = useState(null);
  if (!animals.length) return <div className="blank"><p>Waiting for Flipsy to send the animals. Make sure the bot is running, then refresh.</p></div>;
  return (
    <>
      <div className="toolbar"><button type="button" className="button" onClick={() => setOpen({})}>New animal</button></div>
      <div className="card table shoptable">
        <table>
          <thead><tr><th>Animal</th><th>Appears</th><th>Pay</th><th>Moves</th><th>Areas</th><th>Actions</th></tr></thead>
          <tbody>
            {animals.map((a) => (
              <tr key={a.name}>
                <td data-label="Animal"><span className="primary" style={{ textTransform: 'capitalize' }}>{a.name}</span></td>
                <td data-label="Appears">{a.weight}</td>
                <td data-label="Pay">{a.pay.toLocaleString('en-US')}</td>
                <td data-label="Moves">{a.moves}%</td>
                <td data-label="Areas">{a.areas.join(', ') || 'None'}</td>
                <td><div className="rowactions"><button type="button" className="button ghost edit" onClick={() => setOpen(a)}>Open</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && <Dialog animal={open} areas={areas} onClose={() => setOpen(null)} />}
    </>
  );
}
