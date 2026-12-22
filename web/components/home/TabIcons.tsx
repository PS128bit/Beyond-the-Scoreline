/** Icons for the home page's collection rail. Original line drawings, 24×24, drawn in currentColor. */
type P = { className?: string };

/** A football: pentagon in the middle, seams out to the edge. */
export function BallIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="9.25" />
      <path d="M12 8.2l3.6 2.6-1.4 4.2H9.8l-1.4-4.2z" fill="currentColor" stroke="none" />
      <path d="M12 8.2V3M15.6 10.8l4.9-1.6M14.2 15l3 4.1M9.8 15l-3 4.1M8.4 10.8L3.5 9.2" />
    </svg>
  );
}

/** A big-eared cup: wide bowl with two large looping handles, on a stepped base. */
export function CupIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 3.5h8v4.5a4 4 0 0 1-8 0z" />
      <path d="M8 4.5C4.5 3 2.2 5.4 3.4 8.4 4.3 10.6 6.6 11.5 9 11.4" />
      <path d="M16 4.5c3.5-1.5 5.8.9 4.6 3.9-.9 2.2-3.2 3.1-5.6 3" />
      <path d="M12 12v4.2M9.5 16.2h5l1 2.3h-7z" />
      <path d="M7.5 20.5h9" />
    </svg>
  );
}

/** A slender handle-less trophy: tall tapering cup on a narrow stem and plinth. */
export function TrophyIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8.2 2.8h7.6l-1.1 8.6a2.7 2.7 0 0 1-5.4 0z" />
      <path d="M8.6 6h6.8" />
      <path d="M12 14v2.6M10.2 16.6h3.6l.5 1.6h-4.6z" />
      <path d="M8.5 18.2h7v3h-7z" />
    </svg>
  );
}

/** A winner's medal on a ribbon: the finals. */
export function MedalIcon({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M7 2.8l3.4 7M17 2.8l-3.4 7M9.6 2.8h4.8" />
      <circle cx="12" cy="15.2" r="5.6" />
      <path d="M12 12.2l.95 1.95 2.15.3-1.55 1.5.37 2.13L12 17.1l-1.92 1 .37-2.14-1.55-1.5 2.15-.3z" fill="currentColor" stroke="none" />
    </svg>
  );
}
