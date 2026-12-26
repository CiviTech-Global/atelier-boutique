'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, COLLECTIONS } from '@rouge/shared';
import { hasApi } from '@/lib/api';
import { boot, set, useStore } from '@/lib/store';
import { BagDrawer } from './bag';
import { Modal } from './dialog';
import { Icon, Wordmark } from './icons';
import { Pic } from './product';
import { SearchDialog } from './search';

const Count = ({ n, what }: { n: number; what: string }) => (n ? <span className="count num" key={n}>{n}<span className="sr"> {what}</span></span> : null);
const LINKS = [['/women/', 'Women'], ['/men/', 'Men'], ['/new/', 'New arrivals'], ['/collections/', 'Collections'], ['/maison/', 'The house']] as const;

export function Header() {
  const [moved, setMoved] = useState(false), [mega, setMega] = useState(false), [menu, setMenu] = useState(false), path = usePathname(), nav = useRef<HTMLElement>(null);
  const items = useStore((s) => s.cart.reduce((n, l) => n + l.qty, 0)), wishes = useStore((s) => s.wishlist.length), unread = useStore((s) => s.me?.unread ?? 0), user = useStore((s) => s.me?.user);
  const over = path === '/';                                  // the front page starts under the header
  useEffect(() => { const f = () => setMoved(scrollY > (over ? innerHeight * .55 : 8)); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, [over]);
  useEffect(() => { setMega(false); setMenu(false); }, [path]);
  useEffect(() => {
    if (!mega) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMega(false); nav.current?.querySelector<HTMLElement>('nav button')?.focus(); } }, out = (e: PointerEvent) => { if (!nav.current?.contains(e.target as Node)) setMega(false); };
    addEventListener('keydown', key); addEventListener('pointerdown', out); return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', out); };
  }, [mega]);
  return (
    <header className={`bar${over ? ' over' : ''}${moved ? ' moved' : ''}${mega ? ' opened' : ''}`} ref={nav}>
      <div className="wrap">
        <button type="button" className="icon only-small" aria-label="Open menu" onClick={() => setMenu(true)}><Icon name="menu" /></button>
        <nav className="nav" aria-label="Main">
          <button type="button" aria-expanded={mega} aria-controls="mega" onClick={() => setMega(!mega)}>Shop</button>
          {LINKS.map(([href, name]) => <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>{name}</Link>)}
        </nav>
        <Link href="/" className="mark" aria-label="Maison Rouge, home"><Wordmark /></Link>
        <div className="tools">
          <button type="button" className="icon" aria-label="Search" onClick={() => set({ searchOpen: true })}><Icon name="search" /></button>
          <Link className="icon hide-s" href="/wishlist/" aria-label="Wishlist"><Icon name="heart" /><Count n={wishes} what="saved" /></Link>
          {hasApi && <Link className="icon hide-s" href="/account/" aria-label={user ? 'Your account' : 'Sign in'}><Icon name="user" /><Count n={unread} what="new messages" /></Link>}
          <button type="button" className="icon" aria-label="Bag" onClick={() => set({ bagOpen: true })}><Icon name="bag" /><Count n={items} what="in your bag" /></button>
        </div>
      </div>
      <div id="mega" className="mega" inert={!mega}><div className="wrap">
        <ul className="megalist">{CATEGORIES.map((c) => <li key={c.id}><Link href={`/${c.id}/`}>{c.name}</Link></li>)}</ul>
        <ul className="megaside"><li><Link href="/exclusives/">Exclusive editions</Link></li><li><Link href="/new/">New arrivals</Link></li><li><Link href="/shop/">Everything in the shop</Link></li></ul>
        {COLLECTIONS.slice(0, 2).map((c) => <Link key={c.id} href={`/collections/${c.id}/`} className="megapic">{mega && <Pic name={c.pictures[0]!.key} alt="" sizes="22vw" />}<span>{c.name}</span></Link>)}
      </div></div>
      <Modal open={menu} onClose={() => setMenu(false)} label="Menu" className="drawer left">
        <header><Wordmark /><button type="button" className="icon" aria-label="Close menu" onClick={() => setMenu(false)}><Icon name="close" /></button></header>
        <nav className="body bigmenu" aria-label="Menu" onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setMenu(false); }}>
          {LINKS.map(([h, n]) => <Link key={h} href={h}>{n}</Link>)}
          <ul>{CATEGORIES.map((c) => <li key={c.id}><Link href={`/${c.id}/`}>{c.name}</Link></li>)}<li><Link href="/exclusives/">Exclusive editions</Link></li></ul>
          <ul><li><Link href="/wishlist/">Wishlist{wishes ? ` (${wishes})` : ''}</Link></li>{hasApi && <li><Link href="/account/">{user ? 'Your account' : 'Sign in'}</Link></li>}<li><Link href="/help/">Delivery and returns</Link></li><li><Link href="/contact/">Contact</Link></li></ul>
        </nav>
      </Modal>
    </header>
  );
}
function Toast() { const t = useStore((s) => s.toast); return <div role="status">{t && <p className="toast" key={t.id}>{t.text}</p>}</div>; }

export function Shell() {
  const path = usePathname();
  useEffect(boot, []);
  // Eased wheel scrolling, only for a mouse and only for people who haven't asked for less motion.
  useEffect(() => {
    if (!matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    let stop = () => {}, gone = false;
    void import('lenis').then(({ default: Lenis }) => { if (gone) return; const l = new Lenis({ autoRaf: true, lerp: .12, anchors: true }); stop = () => l.destroy(); });
    return () => { gone = true; stop(); };
  }, [path]);
  return <><BagDrawer /><SearchDialog /><Toast /></>;
}
