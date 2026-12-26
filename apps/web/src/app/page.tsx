import Link from 'next/link';
import { COLLECTIONS, collectionById, isNew, money, policy, productById, products } from '@rouge/shared';
import { Extra } from '@/components/bag';
import { BagStage } from '@/components/bag-stage';
import { Thread } from '@/components/icons';
import { Card, Pic } from '@/components/product';
import { Rail } from '@/components/shelves';
import { asset } from '@/lib/media';

const UPRIGHT = '(max-aspect-ratio: 9/10)';
/** The masthead stands between two copies of one photograph, so the figure is in front of the letters. */
function Cover() {
  const set = (name: string, widths: number[]) => widths.map((w) => `${asset(`/media/e/${name}-${w}.avif`)} ${w}w`).join(', ');
  const layer = (part: '' | '-figure') => <picture className={`layer${part}`}><source media={UPRIGHT} type="image/avif" srcSet={set(`cover-tall${part}`, [600, 1000])} sizes="100vw" /><source type="image/avif" srcSet={set(`cover-wide${part}`, [1300, 1900, 2600])} sizes="100vw" /><source media={UPRIGHT} srcSet={asset(`/media/e/cover-tall${part || ''}.${part ? 'webp' : 'jpg'}`)} />
    <img src={asset(`/media/e/cover-wide${part}.${part ? 'webp' : 'jpg'}`)} alt={part ? '' : 'A woman in a sleeveless navy satin dress, buttoned on the bias, standing against a deep red wall'} width={1900} height={1096} fetchPriority="high" decoding="async" draggable={false} /></picture>;
  return (
    <section className="cover">
      {layer('')}
      <h1><span className="sr">Maison Rouge</span><span aria-hidden="true" className="masthead"><span><i>Maison</i></span><span><i>Rouge</i></span></span></h1>
      {layer('-figure')}
      <div className="coverline"><p className="t2">The Long <em>Evening</em></p><p>Winter 2026. Satin, tulle and one very good black suit.</p><Link className="btn light" href="/collections/long-evening/">See the collection</Link></div>
    </section>
  );
}
const STATEMENT = 'Red is the first colour people notice and the last one they dare to wear. We make clothes for the day you stop hesitating.';

export default function Home() {
  const oxblood = collectionById('oxblood')!, air = collectionById('grand-air')!, evening = COLLECTIONS[0]!, look = ['smoking-suit', 'ivoire-pump', 'fil-hoops', 'eau-nuit'], total = look.reduce((s, id) => s + productById(id)!.options[0]!.price, 0);
  return <>
    <Cover />

    <section className="wrap statement">
      <Thread className="first" box="0 0 1440 620" d="M-40 90C180 40 300 210 470 200S690 20 560 20s-170 330 60 420 420-60 560-60 150 70 240 60" needle="translate(1420 440) rotate(-4)" />
      <p className="unveil">{STATEMENT.split(' ').map((w, i, a) => <span key={i} style={{ '--i': i / a.length } as React.CSSProperties}>{w} </span>)}</p>
    </section>

    <section className="wrap pair" aria-label="Collections">
      <Link href={`/collections/${oxblood.id}/`} className="story one"><span className="frame"><Pic name="oxblood-thread" alt={oxblood.pictures[0]!.alt} sizes="(min-width:62rem) 52vw, 100vw" className="drift" /></span><h2 className="t1">Oxblood</h2><p>{oxblood.line}</p></Link>
      <Link href={`/collections/${air.id}/`} className="story two"><span className="frame"><Pic name="air-brick" alt={air.pictures[1]!.alt} sizes="(min-width:62rem) 32vw, 80vw" className="drift" /></span><h2 className="t1">Grand <em>Air</em></h2><p>{air.line}</p></Link>
    </section>

    <Rail title={<>New this <em>month</em></>} items={products.filter(isNew)} more={['/new/', 'See all new arrivals']} />

    <section className="campaign">
      <Pic name="evening-candles" alt={evening.pictures[0]!.alt} sizes="100vw" className="drift" />
      <div className="wrap"><h2 className="t0">The Long <em>Evening</em></h2><p>{evening.text}</p><Link className="btn light" href="/collections/long-evening/">See all {evening.products.length} pieces</Link></div>
    </section>
    <section className="wrap section">
      <div className="headline"><h2 className="t2">Exclusive <em>editions</em></h2><p className="quiet">Made in small numbers. When a size is gone, it’s gone.</p><Link className="link" href="/exclusives/">See all of them</Link></div>
      <div className="grid three">{['roseraie-gown', 'corolle-gown', 'volant-gown'].map((id) => <Card key={id} p={productById(id)!} sizes="(min-width:62rem) 31vw, 50vw" />)}</div>
    </section>

    <BagStage />

    <section className="doors" aria-label="Women and men">
      {([['women', 'Women', 'A navy satin dress photographed close to a red wall'], ['men', 'Men', 'A dark three-piece suit beside a stained-glass window']] as const).map(([id, name, alt]) => <Link key={id} href={`/${id}/`}><Pic name={id} alt={alt} sizes="(min-width:48rem) 50vw, 100vw" /><span className="t1">{name}</span></Link>)}
    </section>

    <section className="wrap section look">
      <div className="lookpic"><Pic name="smoking-1" alt="Le smoking trouser suit worn with a black rollneck and pale heels" sizes="(min-width:62rem) 45vw, 100vw" /></div>
      <div><h2 className="t1">One look, <em>four pieces</em></h2><p className="lead">The suit does the work. The shoes are pale so that it doesn’t look like a uniform, the hoops catch the light, and the scent comes in just after you do.</p><ul className="extras">{look.map((id) => <Extra key={id} id={id} />)}</ul><p className="num total"><span>All four</span><b>{money(total)}</b></p></div>
    </section>

    <section className="atelier">
      <div className="wrap">
        <Thread box="0 0 1440 300" d="M-20 220C200 250 330 60 520 70s120 170 300 150 210-170 380-150 160 80 260 60" />
        <h2 className="t1">A dress is mostly <em>thread</em></h2>
        <div className="crafts">
          <figure><Pic name="craft-toile" alt="A pale pleated dress on a dressmaker’s stand" sizes="(min-width:62rem) 45vw, 100vw" /><figcaption>Cloth is sold by the metre and forgotten by the season. What stays is how it was put together, so that’s where we look first.</figcaption></figure>
          <figure><Pic name="craft-hands" alt="Fingers drawing a needle and thread through white cloth" sizes="(min-width:62rem) 28vw, 100vw" /><figcaption>It’s also why our bag closes with a needle, and why our jewellery is twisted like yarn.</figcaption></figure>
        </div>
        <Link className="link" href="/maison/">More about the house</Link>
      </div>
    </section>

    <section className="offer">
      <Link className="offerpic" href="/collections/fil/"><Pic name="fil-hoops-gold-detail" alt="Two twisted gold hoops lying on burgundy satin" sizes="(min-width:62rem) 50vw, 100vw" /></Link>
      <div><h2 className="t1">Two pieces of Fil, <em>{policy.set.percent}% less</em></h2><p className="lead">Hoops, ring and cuff, in silver or gold vermeil. Buy any two together and the saving appears in your bag. There’s no code to remember.</p><Link className="btn" href="/collections/fil/">See the Fil collection</Link></div>
    </section>

    <section className="scent">
      <Pic name="trio" alt="Three square glass perfume bottles, each with a red thread tied at the neck" sizes="100vw" />
      <div className="wrap"><h2 className="t1">Three scents, <em>one bottle</em></h2><ul>{['eau-rouge', 'eau-ivoire', 'eau-nuit'].map((id) => { const p = productById(id)!; return <li key={id}><Link href={`/shop/${id}/`}><b className="t3">{p.name}</b><span>{p.line}</span><span className="num">{money(p.options[0]!.price)}</span></Link></li>; })}</ul></div>
    </section>

    <section className="wrap terms" aria-label="Service"><p><b>Free standard delivery</b> on orders from {money(policy.delivery[0].freeFrom)}.</p><p><b>{policy.returnsDays} days</b> to change your mind.</p><p><b>A person answers</b> when you <Link className="link" href="/contact/">write to us</Link> about a size.</p></section>
  </>;
}
