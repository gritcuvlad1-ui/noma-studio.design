/* Iconițe custom, în locul celor generice lucide (X, ChevronDown,
   ChevronLeft/Right, ArrowRight/Left, ZoomIn, Check). Un SINGUR contur, fără
   liniuțe/contururi-ecou „fațetă” în jur (cerut explicit 2026-10-29, „să nu
   mai folosiți asta niciodată”: se citesc ca zgârieturi). currentColor,
   ca fiecare loc de folosire să-și păstreze propria culoare de accent. */

type IconProps = { size?: number; strokeWidth?: number; className?: string };

/* `simple` rămâne acceptat ca să nu stricăm apelurile existente; X-ul e oricum mereu simplu. */
export const IconClose = ({
  size = 18,
  strokeWidth = 1.6,
  className,
}: IconProps & { simple?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

export const IconChevronDown = ({ size = 14, strokeWidth = 1.8, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M5 9L12 16L19 9" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconChevronLeft = ({ size = 24, strokeWidth = 1.6, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M15 5L8 12L15 19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconChevronRight = ({ size = 24, strokeWidth = 1.6, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M9 5L16 12L9 19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const IconArrowRight = ({ size = 18, strokeWidth = 2, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4 12H19M19 12L13.5 6.5M19 12L13.5 17.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* O singură linie + vârf, fără cele două linii-ecou subțiri de deasupra/
   dedesubt (erau un accent decorativ; la 20px se citeau ca zgârieturi, nu
   ca parte din desen). */
export const IconArrowLeft = ({ size = 20, strokeWidth = 1.6, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M20 12H5M5 12L10.5 6.5M5 12L10.5 17.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* Săgeată simplă, dar ÎNCLINATĂ (diagonală, colț dreapta-sus) — nu orizontală
   ca IconArrowRight, ca să nu citească a șablon generic. O singură linie +
   vârful săgeții, fără accente în plus. */
export const IconArrowUpRight = ({ size = 16, strokeWidth = 2, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 18L18 6M18 6L12.3 6.8M18 6L17.2 11.7"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const IconZoom = ({ size = 20, strokeWidth = 1.5, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" strokeWidth={strokeWidth} />
    <path d="M10.5 7.5V13.5M7.5 10.5H13.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    <path d="M15.5 15.5L20.5 20.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

export const IconCheck = ({ size = 14, strokeWidth = 2.6, className }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M4 12.5L9.5 18L20 6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
