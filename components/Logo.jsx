/* Bracketeer mark — gold trophy between red square brackets.
   From the brand sheet: below 24px the brackets thicken to stroke 5. */
export default function Logo({ size = 26, cup = "#ffd23e", brackets = "#e8402a", className }) {
  const stroke = size < 24 ? 5 : 4;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="17" y="8" width="30" height="5" rx="2.5" fill={cup} />
      <path d="M21 15 H43 V25 A11 11 0 0 1 21 25 Z" fill={cup} />
      <rect x="29.5" y="35" width="5" height="10" fill={cup} />
      <rect x="22" y="46" width="20" height="5" rx="2" fill={cup} />
      <path d={`M16 17 H9 V28 H14`} stroke={brackets} strokeWidth={stroke} fill="none" />
      <path d={`M48 17 H55 V28 H50`} stroke={brackets} strokeWidth={stroke} fill="none" />
    </svg>
  );
}
