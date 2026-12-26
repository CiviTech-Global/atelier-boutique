import Link from 'next/link';
import { CATEGORIES, COLLECTIONS } from '@rouge/shared';
import { hasApi } from '@/lib/api';

export const Footer = () => (
  <footer className="foot-site"><div className="wrap">
    <div className="cols">
      <nav aria-label="Shop"><h2>Shop</h2><ul>{CATEGORIES.map((c) => <li key={c.id}><Link href={`/${c.id}/`}>{c.name}</Link></li>)}</ul></nav>
      <nav aria-label="Collections"><h2>Collections</h2><ul>{COLLECTIONS.map((c) => <li key={c.id}><Link href={`/collections/${c.id}/`}>{c.name}</Link></li>)}<li><Link href="/exclusives/">Exclusive editions</Link></li></ul></nav>
      <nav aria-label="Help"><h2>Help</h2><ul>{[['delivery', 'Delivery'], ['returns', 'Returns'], ['sizes', 'Sizes'], ['ordering', 'Ordering and payment'], ['privacy', 'Privacy']].map(([h, n]) => <li key={h}><Link href={`/help/#${h}`}>{n}</Link></li>)}<li><Link href="/contact/">Contact</Link></li>{hasApi && <li><Link href="/order/">Track an order</Link></li>}</ul></nav>
      <nav aria-label="The house"><h2>The house</h2><ul><li><Link href="/maison/">About Maison Rouge</Link></li><li><Link href="/wishlist/">Wishlist</Link></li><li><Link href="/credits/">Photography</Link></li></ul></nav>
    </div>
    <p className="footmark" aria-hidden="true">Maison Rouge</p>
  </div></footer>
);
