/**
 * Hiasan pita, hati, bintang kecil pastel + ikon brand X & Instagram.
 */
export function BowSvg({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden="true">
      <path
        d="M30 20C23 8 8 4 6 16C4 28 20 30 30 20Z"
        fill="#F9A8D4"
        stroke="#EC4899"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M34 20C41 8 56 4 58 16C60 28 44 30 34 20Z"
        fill="#F9A8D4"
        stroke="#EC4899"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M27 23L19 37L27 33L31 24" fill="#FBCFE8" stroke="#EC4899" strokeWidth="2" strokeLinejoin="round" />
      <path d="M37 23L45 37L37 33L33 24" fill="#FBCFE8" stroke="#EC4899" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="32" cy="20" rx="5.5" ry="5" fill="#FEF08A" stroke="#EC4899" strokeWidth="2" />
    </svg>
  );
}

export function BlueStarSvg({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M16 3L19.6 11.4L28.5 12.2L21.8 18.2L23.8 27L16 22.3L8.2 27L10.2 18.2L3.5 12.2L12.4 11.4L16 3Z"
        fill="#BAE6FD"
        stroke="#38BDF8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HeartSvg({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 24.2C14 24.2 3.5 17.6 3.5 10.2C3.5 6.4 6.4 3.8 9.8 3.8C11.8 3.8 13.4 4.8 14 6.2C14.6 4.8 16.2 3.8 18.2 3.8C21.6 3.8 24.5 6.4 24.5 10.2C24.5 17.6 14 24.2 14 24.2Z"
        fill="#F472B6"
        stroke="#DB2777"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function XLogoIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}
