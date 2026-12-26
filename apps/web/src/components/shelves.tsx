'use client';
import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { productById, type Product } from '@rouge/shared';
import { useStore } from '@/lib/store';
import { Icon } from './icons';
import { Card } from './product';

/** A row that scrolls sideways by touch, wheel, keyboard or its two buttons. */
export function Rail({ title, items, more }: { title: ReactNode; items: Product[]; more?: [string, string] }) {
  const ref = useRef<HTMLUListElement>(null), go = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * .8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return (
    <section className="section rail">
      <div className="wrap railhead"><h2 className="t2">{title}</h2>{more && <Link className="link" href={more[0]}>{more[1]}</Link>}<div className="railnav"><button type="button" className="icon" aria-label="Scroll back" onClick={() => go(-1)}><Icon name="left" /></button><button type="button" className="icon" aria-label="Scroll on" onClick={() => go(1)}><Icon name="right" /></button></div></div>
      <ul className="track-x" ref={ref} tabIndex={0} aria-label="Scrollable list of pieces">{items.map((p) => <li key={p.id}><Card p={p} sizes="(min-width:62rem) 22vw, 62vw" /></li>)}</ul>
    </section>
  );
}
export function Recent({ except }: { except: string }) {
  const ids = useStore((s) => s.recent).filter((id) => id !== except).slice(0, 8);
  return ids.length > 1 ? <Rail title="You looked at these" items={ids.map((id) => productById(id)!)} /> : null;
}
export function Wishlist() {
  const ids = useStore((s) => s.wishlist), ready = useStore((s) => s.ready);
  if (!ready) return <div className="wrap grid">{[1, 2, 3, 4].map((n) => <div key={n} className="bone" style={{ aspectRatio: '3/4' }} />)}</div>;
  if (!ids.length) return <div className="wrap"><div className="empty"><p className="t3">Nothing saved yet.</p><p className="quiet">Tap the heart on anything you want to come back to.</p><Link className="btn" href="/new/">See what’s new</Link></div></div>;
  return <div className="wrap grid">{ids.map((id) => <Card key={id} p={productById(id)!} morph />)}</div>;
}
