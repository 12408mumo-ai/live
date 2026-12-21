import { useId } from 'react';

interface ButterflyProps {
  className?: string;
  /** Slightly different gold so the pair feels hand-drawn, not cloned. */
  variant?: 'classic' | 'pale';
  flipped?: boolean;
  /** Theme colors — when supplied they replace the default gold palette. */
  mainColor?: string;
  softColor?: string;
  deepColor?: string;
}

/**
 * An elegant golden butterfly, drawn in SVG (recolored by the proposal theme).
 * Wings flap via CSS (scaleX from the body), so it stays smooth and cheap.
 */
export default function Butterfly({
  className = '',
  variant = 'classic',
  flipped = false,
  mainColor,
  softColor,
  deepColor,
}: ButterflyProps) {
  const main = mainColor ?? (variant === 'classic' ? '#D4AF37' : '#F5DE9A');
  const deep = deepColor ?? (variant === 'classic' ? '#9A7B24' : '#C9A227');
  const soft = softColor ?? (variant === 'classic' ? '#F5DE9A' : '#FBF3D5');
  const uid = useId().replace(/[:]/g, '');
  const gradLeft = `wingL-${uid}`;
  const gradRight = `wingR-${uid}`;
  const gradBody = `body-${uid}`;

  const wing = (side: 'left' | 'right') => {
    const upper = side === 'left'
      ? 'M50 46 C30 12 6 6 4 22 C2 38 26 46 50 50 Z'
      : 'M50 46 C70 12 94 6 96 22 C98 38 74 46 50 50 Z';
    const lower = side === 'left'
      ? 'M50 54 C34 52 16 60 20 74 C24 88 42 78 50 62 Z'
      : 'M50 54 C66 52 84 60 80 74 C76 88 58 78 50 62 Z';
    return (
      <g className={side === 'left' ? 'butterfly-wing-left' : 'butterfly-wing-right'}>
        <path d={upper} fill={`url(#${side === 'left' ? gradLeft : gradRight})`} stroke={deep} strokeWidth="1.4" />
        <path d={lower} fill={`url(#${side === 'left' ? gradLeft : gradRight})`} stroke={deep} strokeWidth="1.4" opacity="0.92" />
        <circle cx={side === 'left' ? 26 : 74} cy="30" r="4" fill={soft} opacity="0.85" />
        <circle cx={side === 'left' ? 34 : 66} cy="66" r="2.6" fill={soft} opacity="0.7" />
      </g>
    );
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={flipped ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradLeft} x1="100%" y1="50%" x2="0%" y2="50%">
          <stop offset="0%" stopColor={main} />
          <stop offset="55%" stopColor={soft} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
        <linearGradient id={gradRight} x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor={main} />
          <stop offset="55%" stopColor={soft} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
        <linearGradient id={gradBody} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={soft} />
          <stop offset="100%" stopColor={deep} />
        </linearGradient>
      </defs>
      {wing('left')}
      {wing('right')}
      {/* antennae */}
      <path d="M48 30 C42 20 36 14 30 10" fill="none" stroke={deep} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M52 30 C58 20 64 14 70 10" fill="none" stroke={deep} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="29" cy="9" r="2.4" fill={main} />
      <circle cx="71" cy="9" r="2.4" fill={main} />
      {/* body */}
      <ellipse cx="50" cy="56" rx="4.2" ry="24" fill={`url(#${gradBody})`} />
      <circle cx="50" cy="30" r="5" fill={deep} />
    </svg>
  );
}
