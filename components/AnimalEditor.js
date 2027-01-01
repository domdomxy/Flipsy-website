'use client';
import { useEffect, useRef, useState } from 'react';
import { worldDo } from '../lib/actions';
import PictureField from './PictureField';
import OwnerTable from './OwnerTable';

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
  const rows = animals.map((a) => ({
    key: a.name,
    find: a.name,
    tags: { area: a.areas, source: a.added ? 'staff' : 'built' },
    cells: [{ text: a.name.replace(/\b\w/g, (c) => c.toUpperCase()), sub: a.added ? 'Added by staff' : 'Built in', thumb: a.thumb ?? '' },
      { text: String(a.weight) }, { text: a.pay.toLocaleString('en-US') }, { text: `${a.moves}%` }, { text: a.areas.join(', ') || 'None', wrap: true }],
    actions: [],
    onOpen: () => setOpen(a),
  }));
  return (
    <>
      <dl className="summary">
        <div><dt>Animals</dt><dd>{animals.length}</dd></div>
        <div><dt>Added by staff</dt><dd>{animals.filter((x) => x.added).length}</dd></div>
        <div><dt>With artwork</dt><dd>{animals.filter((x) => x.thumb).length}</dd></div>
      </dl>
      <OwnerTable noun="animal" find="Search animals by name…" columns={['Animal', 'Appears', 'Pay', 'Moves', 'Areas']} rows={rows} newLabel="New animal" onNew={() => setOpen({})}
        filters={[{ key: 'area', label: 'Area', options: areas.map((a) => [a, a]) }, { key: 'source', label: 'Source', options: [['built', 'Built in'], ['staff', 'Added by staff']] }]} />
      {open && <Dialog animal={open} areas={areas} onClose={() => setOpen(null)} />}
    </>
  );
}
