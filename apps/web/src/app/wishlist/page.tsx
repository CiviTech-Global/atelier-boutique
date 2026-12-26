import type { Metadata } from 'next';
import { Wishlist } from '@/components/shelves';
export const metadata: Metadata = { title: 'Wishlist', robots: { index: false } };
export default () => <><div className="wrap pagehead"><h1 className="t1">Wishlist</h1></div><Wishlist /></>;
