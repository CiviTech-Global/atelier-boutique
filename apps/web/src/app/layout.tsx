import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Footer } from '@/components/footer';
import { Header, Shell } from '@/components/shell';
import { asset } from '@/lib/media';
import { imbue, jost, playfair } from './fonts';
import './globals.css';

const site = process.env.NEXT_PUBLIC_SITE!, title = 'Maison Rouge', description = 'Evening gowns, tailoring, coats, shoes, bags, jewellery and fragrance for women and men. A fashion house with one favourite colour.';
export const metadata: Metadata = {
  metadataBase: new URL(site), title: { default: title, template: '%s | Maison Rouge' }, description,
  openGraph: { type: 'website', siteName: title, title, description, images: [{ url: `${site}/share.jpg`, width: 1200, height: 630, alt: 'A navy satin dress against a deep red wall' }] },
  twitter: { card: 'summary_large_image' }, icons: { icon: asset('/icon.svg') },
};
export const viewport: Viewport = { themeColor: '#f6f0e6', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={`${imbue.variable} ${playfair.variable} ${jost.variable}`}><body><a className="skip" href="#main">Skip to content</a><Header /><main id="main" tabIndex={-1}>{children}</main><Footer /><Shell /></body></html>;
}
