'use client';
import { useEffect, useRef, useState } from 'react';
import { worldDo } from '../lib/actions';
import PictureField from './PictureField';
import OwnerTable from './OwnerTable';

const KINDS = { kitchen: 'Kitchen', place: 'Delivery place', area: 'Hunting area', gear: 'Weapon stand' };

function Dialog({ open, onClose, animals }) {
  const ref = useRef(null);
  const [kind, setKind] = useState(open.kind);
  const [upload, setUpload] = useState('');
  const fresh = !open.name;
  const levelled = fresh || open.added;
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} className="shopdialog" onClose={onClose} aria-label={open.name || 'New scene'}>
      <form action={worldDo} onSubmit={() => ref.current.close()}>
        <header><div><h2>{open.name || 'New scene'}</h2></div></header>
        <input type="hidden" name="image" value={upload} />
        <input type="hidden" name="kind" value={kind} />
        <div className="dialogbody">
          <div className="dialogpreview">
            {open.thumb && !upload && <img src={open.thumb} alt="Current background" style={{ width: '100%' }} />}
            <span>Background</span>
            <PictureField key={kind} width={800} height={kind === 'area' ? 480 : 340} onChange={setUpload} />
          </div>
          <div className="dialogfields">
            {fresh && <label>Type<select value={kind} onChange={(e) => { setKind(e.target.value); setUpload(''); }}>{['kitchen', 'place', 'area'].map((k) => <option key={k} value={k}>{KINDS[k]}</option>)}</select></label>}
            <label>Name<input name="name" defaultValue={open.name} readOnly={!fresh} maxLength={40} required /></label>
            {levelled && (
              <>
                <label>Player level needed<input name="level" type="number" min="0" max="100" defaultValue={open.level ?? 0} required /></label>
                <label>{kind === 'place' ? 'Lowest pay in noodles' : 'Pay, as a percentage (100 is normal)'}<input name="pay" type="number" min="1" max="10000" defaultValue={open.pay ?? 100} required /></label>
                {kind === 'area' && (
                  <fieldset className="checks"><legend>Animals living here</legend>
                    {animals.map((a) => <label key={a.name}><input type="checkbox" name="animals" value={a.name} defaultChecked={open.animals?.split(',').includes(a.name)} />{a.name}</label>)}
                  </fieldset>
                )}
              </>
            )}
          </div>
        </div>
        <div className="savebar">
          {!fresh && (open.added || open.pictured) && <button className="button ghost danger remove" name="type" value="world_delete" formNoValidate>{open.added ? 'Delete' : 'Restore original'}</button>}
          <button className="button" name="type" value="world_save" disabled={(fresh || !open.added) && !upload}>Save</button>
          <button type="button" className="button ghost" onClick={() => ref.current.close()}>Cancel</button>
        </div>
      </form>
    </dialog>
  );
}

export default function WorldEditor({ scenes, animals }) {
  const [open, setOpen] = useState(null);
  if (!scenes.length) return <div className="blank"><p>Waiting for Flipsy to send the scenes. Make sure the bot is running, then refresh.</p></div>;
  const rows = scenes.map((s) => ({
    key: `${s.kind}:${s.name}`,
    find: s.name,
    tags: { type: s.kind, source: s.added ? 'staff' : 'built', picture: s.pictured ? 'uploaded' : 'original' },
    cells: [{ text: s.name, sub: s.added ? 'Added by staff' : 'Built in', thumb: s.thumb ?? '' }, { text: KINDS[s.kind] }, { text: s.pictured ? 'Uploaded' : 'Original drawing' }],
    actions: [],
    onOpen: () => setOpen(s),
  }));
  return (
    <>
      <dl className="summary">
        <div><dt>Scenes</dt><dd>{scenes.length}</dd></div>
        <div><dt>Added by staff</dt><dd>{scenes.filter((x) => x.added).length}</dd></div>
        <div><dt>Uploaded backgrounds</dt><dd>{scenes.filter((x) => x.pictured).length}</dd></div>
      </dl>
      <OwnerTable noun="scene" find="Search scenes by name…" columns={['Scene', 'Type', 'Background']} rows={rows} newLabel="New scene" onNew={() => setOpen({ kind: 'kitchen' })}
        filters={[{ key: 'type', label: 'Type', options: Object.entries(KINDS) }, { key: 'source', label: 'Source', options: [['built', 'Built in'], ['staff', 'Added by staff']] },
          { key: 'picture', label: 'Background', options: [['original', 'Original drawing'], ['uploaded', 'Uploaded']] }]} />
      {open && <Dialog animals={animals} open={open} onClose={() => setOpen(null)} />}
    </>
  );
}
