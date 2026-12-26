import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EDITS, editById } from '@rouge/shared';
import { Listing, Unfiltered } from '@/components/catalogue';

type Props = { params: Promise<{ category: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => EDITS.map((e) => ({ category: e.id }));
export async function generateMetadata({ params }: Props): Promise<Metadata> { const e = editById((await params).category)!; return { title: e.name, description: e.blurb }; }
export default async function Page({ params }: Props) {
  const e = editById((await params).category)!;
  return <><div className="wrap pagehead"><h1 className="t0">{e.name}</h1><p className="lead">{e.blurb}</p></div><Suspense fallback={<Unfiltered edit={e.id} />}><Listing edit={e.id} /></Suspense></>;
}
