'use client';
import { useEffect, useState } from 'react';
import { coins } from './Coins';
import { drawCard } from './drawCard';

// The rank card for a design that may not be saved yet
function useDraft(design) {
  const [card, setCard] = useState('');
  const { color1, color2, pattern, upload } = design ?? {};
  const wanted = !!design;
  useEffect(() => {
    if (!wanted) return setCard('');
    let stale = false;
    const draw = (picture) => !stale && setCard(drawCard({ color1, color2, pattern, picture }));
    if (upload) {
      const image = new Image();
      image.onload = () => draw(image);
      image.src = upload;
    } else draw(null);
    return () => { stale = true; };
  }, [wanted, color1, color2, pattern, upload]);
  return card;
}

// The item the way a member meets it in the shop
export default function ShopPreview({ kind, name, about, price, art, design, tags, note }) {
  const draft = useDraft(design);
  const src = design ? draft : art;
  return (
    <figure className="buyerview">
      <figcaption>{kind === 'collectibles' ? 'How members see it in Flipsy’s shop on Discord' : 'How members see it in the shop'}</figcaption>
      <div className="card look">
        {src ? <div className={`swatch ${kind}`}><img src={src} alt="" /></div>
          : kind !== 'collectibles' && <div className={`swatch ${kind} nopicture`}>Choose a picture to see the card</div>}
        <b>{name || 'Item name'}</b>
        {(tags.fresh || tags.left) && (
          <span className="tags">{tags.fresh && <span className="tag new">New</span>}{tags.left && <span className="tag limited">Exclusive · {tags.left} left</span>}</span>
        )}
        <small>{about || 'Description'}</small>
        {kind !== 'collectibles' && <span className="button ghost" aria-hidden="true">Try it</span>}
        <span className="button" aria-hidden="true">{price ? <>Buy for {coins(price)}</> : 'Free'}</span>
      </div>
      {note && <p>{note}</p>}
    </figure>
  );
}
