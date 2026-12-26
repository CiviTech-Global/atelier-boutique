const P = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>, bag: <><path d="M5 8.500h14V21H5z" /><path d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4" /></>, heart: <path d="M12 20s-8-4.700-8-10.600A4.400 4.400 0 0 1 12 7a4.400 4.400 0 0 1 8 2.400C20 15.300 12 20 12 20z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c.6-4.200 3.800-6.500 8-6.500s7.400 2.300 8 6.500" /></>, menu: <path d="M3 8h18M3 16h18" />, close: <path d="m5 5 14 14M19 5 5 19" />, down: <path d="m6 9 6 6 6-6" />, right: <path d="M3 12h18m-6-6 6 6-6 6" />, left: <path d="M21 12H3m6-6-6 6 6 6" />,
  plus: <path d="M12 5v14M5 12h14" />, minus: <path d="M5 12h14" />, cube: <><path d="m12 3 8 4.500v9L12 21l-8-4.500v-9z" /><path d="m4 7.500 8 4.500 8-4.500M12 12v9" /></>,
};
export const Icon = ({ name }: { name: keyof typeof P }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.300" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{P[name]}</svg>;
export const Wordmark = () => <span className="wordmark" aria-hidden="true">Maison Rouge</span>;
export function Stars({ value, label }: { value: number; label?: string }) {
  return <span className="stars" role="img" aria-label={label ?? `${value} out of 5`}>{[1, 2, 3, 4, 5].map((n) => <svg key={n} className={value >= n - .25 ? 'on' : ''} viewBox="0 0 24 24"><path d="m12 2 3 6.700 7.300.7-5.500 4.900 1.600 7.200L12 17.700l-6.400 3.800 1.600-7.200L1.700 9.400 9 8.700z" /></svg>)}</span>;
}
/** A length of red thread that draws itself as it scrolls into view, with the needle at its end. */
export const Thread = ({ d, box, needle, className = '' }: { d: string; box: string; needle?: string; className?: string }) => (
  <svg className={`thread ${className}`} viewBox={box} fill="none" aria-hidden="true"><path d={d} pathLength={1} />{needle && <g transform={needle}><path className="needle" d="M0 0C30-3.500 120-3 190 0 120 3 30 3.500 0 0z" /><path className="eye" d="M8 0h16" /></g>}</svg>
);
