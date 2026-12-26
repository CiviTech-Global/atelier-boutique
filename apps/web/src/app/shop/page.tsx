import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Listing, Unfiltered } from '@/components/catalogue';
export const metadata: Metadata = { title: 'Everything in the shop', description: 'Clothes, shoes, bags, jewellery and fragrance from Maison Rouge.' };
export default () => <><div className="wrap pagehead"><h1 className="t0">Everything</h1><p className="lead">The whole shop on one page.</p></div><Suspense fallback={<Unfiltered />}><Listing /></Suspense></>;
