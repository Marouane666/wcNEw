/* Bracketeer icon set — 24-unit grid, geometric strokes with squared
   corners to echo the bracket motif. Inherit color via currentColor. */

function I({ children, size = 16, className, strokeWidth = 2.2 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"
      className={className} stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="square" strokeLinejoin="miter">
      {children}
    </svg>
  );
}

export const IconDownload = (p) => (
  <I {...p}><path d="M12 3v11m0 0 5-5m-5 5-5-5" /><path d="M4 17v4h16v-4" /></I>
);

export const IconShare = (p) => (
  <I {...p}>
    <circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="5.5" r="2.6" /><circle cx="18" cy="18.5" r="2.6" />
    <path d="M8.4 10.8l7.2-4M8.4 13.2l7.2 4" />
  </I>
);

export const IconReset = (p) => (
  <I {...p}><path d="M4 5v6h6" /><path d="M4.5 11a8 8 0 1 0 2-5.5" /></I>
);

export const IconCheckBadge = (p) => (
  <I {...p}><path d="M4 4h5M4 4v5M20 20h-5m5 0v-5" /><path d="m8 12.5 3 3 5.5-6" /></I>
);

export const IconUpload = (p) => (
  <I {...p}><path d="M12 15V4m0 0 5 5m-5-5-5 5" /><path d="M4 17v4h16v-4" /></I>
);

export const IconLink = (p) => (
  <I {...p}><path d="M10 14 14 10" /><path d="M9 15l-2.5 2.5a3.5 3.5 0 0 1-5-5L4 10" transform="translate(3 -1)" /><path d="M15 9l2.5-2.5a3.5 3.5 0 0 1 5 5L20 14" transform="translate(-3 1)" /></I>
);

export const IconCoffee = (p) => (
  <I {...p}><path d="M4 9h12v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V9Z" /><path d="M16 10h2.5a2.5 2.5 0 0 1 0 5H16" /><path d="M7 5.5V4m3 1.5V4m3 1.5V4" /></I>
);

export const IconHeart = (p) => (
  <I {...p}><path d="M12 20 4.8 12.6a4.4 4.4 0 0 1 6.3-6.1L12 7.5l.9-1a4.4 4.4 0 0 1 6.3 6.1L12 20Z" /></I>
);

export const IconArrowsLR = (p) => (
  <I {...p}><path d="M7 8 3 12l4 4M17 8l4 4-4 4M3 12h18" /></I>
);

export const IconClose = (p) => (
  <I {...p}><path d="m5 5 14 14M19 5 5 19" /></I>
);

/* Solid gold trophy chip (matches the logo cup, no brackets) */
export const IconTrophy = ({ size = 16, color = "#ffd23e", className }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <rect x="17" y="8" width="30" height="5" rx="2.5" fill={color} />
    <path d="M21 15 H43 V25 A11 11 0 0 1 21 25 Z" fill={color} />
    <rect x="29.5" y="35" width="5" height="10" fill={color} />
    <rect x="22" y="46" width="20" height="5" rx="2" fill={color} />
  </svg>
);

/* Numbered medal badges for the podium (1–4) */
export function Medal({ place }) {
  return <span className={`medal-badge m${place}`}>{place}</span>;
}
