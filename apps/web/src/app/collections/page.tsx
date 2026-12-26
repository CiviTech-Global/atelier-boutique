import type { Metadata } from 'next';
import Link from 'next/link';
import { COLLECTIONS } from '@rouge/shared';
import { Pic } from '@/components/product';
export const metadata: Metadata = { title: 'Collections', description: 'The Long Evening, Oxblood, Grand Air and Fil.' };
export default () => <><div className="wrap pagehead"><h1 className="t0">Collections</h1></div>
  <div className="wrap colls">{COLLECTIONS.map((c, i) => <Link key={c.id} href={`/collections/${c.id}/`} className="story"><span className="frame"><Pic name={c.pictures[0]!.key} alt={c.pictures[0]!.alt} sizes="(min-width:62rem) 46vw, 100vw" eager={i < 2} /></span><h2 className="t1">{c.name}</h2><p>{c.line}</p><p className="small quiet">{c.season}, {c.products.length} pieces</p></Link>)}</div></>;
