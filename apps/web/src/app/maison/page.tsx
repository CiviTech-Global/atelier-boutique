import type { Metadata } from 'next';
import Link from 'next/link';
import { Thread } from '@/components/icons';
import { Pic } from '@/components/product';
export const metadata: Metadata = { title: 'The house', description: 'What Maison Rouge makes, and why so much of it is red.' };
export default () => <>
  <div className="wrap pagehead"><h1 className="t0">The <em>house</em></h1><p className="lead">Maison Rouge makes clothes for women and men, and the shoes, bags, jewellery and scent that go with them.</p></div>
  <div className="wrap house">
    <figure className="wide"><Pic name="oxblood-thread" alt="A red pleated skirt hanging in front of shelves of coloured thread" sizes="(min-width:62rem) 58vw, 100vw" eager /></figure>
    <section><h2 className="t1">One <em>colour</em></h2><p>Burgundy flatters almost everyone and commits you to very little. It behaves like black in the evening and like a colour by day. We keep coming back to it in satin, wool, velvet and leather, because each one turns it into something else.</p><Link className="link" href="/collections/oxblood/">See Oxblood</Link></section>
    <section className="offset"><h2 className="t1">One <em>needle</em></h2><p>The needle and its red thread run through the things we designed from scratch. It closes the Sac Aiguille. It finishes both ends of the Fil cuff. It’s tied around the neck of every perfume bottle. You don’t have to notice it.</p><Link className="link" href="/shop/sac-aiguille/">See the bag</Link></section>
    <figure><Pic name="aiguille-grenat-detail" alt="The brass needle clasp of a garnet leather bag, threaded in red" sizes="(min-width:62rem) 40vw, 100vw" /></figure>
    <figure><Pic name="craft-tailor" alt="A half-made jacket on a stand beside an old sewing table" sizes="(min-width:62rem) 40vw, 100vw" /></figure>
    <section><h2 className="t1">Fewer <em>things</em></h2><p>There are 65 pieces in the shop. That’s small enough for us to know each one, and to tell you honestly whether it runs large. Five of them are exclusive editions, made in small numbers and not repeated.</p><Link className="link" href="/exclusives/">See the exclusive editions</Link></section>
  </div>
  <div className="wrap"><Thread box="0 0 1440 260" d="M-20 180C260 220 380 40 600 60s80 170 280 150 300-150 380-120" needle="translate(1240 90) rotate(20)" /></div>
</>;
