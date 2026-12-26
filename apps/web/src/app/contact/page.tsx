import type { Metadata } from 'next';
import { Contact } from '@/components/contact';
export const metadata: Metadata = { title: 'Contact', description: 'Ask about a size, an order or a return.' };
export default () => <><div className="wrap pagehead"><h1 className="t0">Write to <em>us</em></h1><p className="lead">Ask about a size, an order or a return.</p></div><Contact /></>;
