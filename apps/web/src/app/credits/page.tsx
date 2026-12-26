import type { Metadata } from 'next';
import credits from '@/lib/credits.json';
export const metadata: Metadata = { title: 'Photography', description: 'The photographers whose pictures appear on this site.' };
export default () => <><div className="wrap pagehead"><h1 className="t0">Photography</h1><p className="lead">These photographers published their work on Unsplash, where anyone may use it. Thank you.</p></div>
  <div className="wrap prose"><ul className="credits">{credits.map((c) => <li key={c.by}><a className="link" href={c.page} target="_blank" rel="noopener noreferrer nofollow">{c.by}</a></li>)}</ul><p>A few more pictures come from Burst, by Shopify. The bag, the jewellery and the perfume are our own 3D work.</p></div></>;
