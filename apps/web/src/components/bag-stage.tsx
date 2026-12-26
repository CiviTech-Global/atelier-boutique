'use client';
import Link from 'next/link';
import { useState } from 'react';
import { money, productById } from '@rouge/shared';
import { Viewer } from './viewer';
import { useFrom } from './product';

/** The bag, live, on the front page. */
export function BagStage() {
  const p = productById('sac-aiguille')!, [finish, setFinish] = useState(p.finishes[0]!.id), { now } = useFrom(p);
  return (
    <section className="bagstage"><div className="wrap">
      <div className="bagwords"><h2 className="t0">Sac <em>Aiguille</em></h2><p className="lead">{p.line}</p>
        <fieldset><legend className="lab">Colour: <span>{p.finishes.find((f) => f.id === finish)!.name}</span></legend><div className="chips">{p.finishes.map((f) => <label key={f.id} title={f.name}><input type="radio" name="stage" checked={f.id === finish} onChange={() => setFinish(f.id)} aria-label={f.name} /><i style={{ '--c': f.swatch } as React.CSSProperties} /></label>)}</div></fieldset>
        <Link className="btn" href={`/shop/${p.id}/?finish=${finish}`}>See the bag, {money(now)}</Link></div>
      <Viewer p={p} finish={finish} view="whole" idle sizes="(min-width:62rem) 60vw, 100vw" />
    </div></section>
  );
}
