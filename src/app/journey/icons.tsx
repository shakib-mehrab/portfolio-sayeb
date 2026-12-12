import type { SVGProps } from 'react';

// Line icons drawn to match lucide (24px grid, 2px round strokes) for things lucide doesn't have.
type IconProps = SVGProps<SVGSVGElement> & { size?: number | string; strokeWidth?: number | string };

function Svg({ size = 24, strokeWidth = 2, children, ...rest }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...rest}
    >
      {children}
    </svg>
  );
}

export function Shuttlecock(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="17.5" cy="17.5" r="3" />
      <path d="M15.4 15.4 4 4" />
      <path d="M15.4 15.4 3 9" />
      <path d="M15.4 15.4 9 3" />
      <path d="M3 9c2-.4 4-2.5 4-2.5S8.6 4.6 9 3" />
      <path d="M6 6.5 13 11" />
    </Svg>
  );
}

export function Parachute(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M2 10a10 7 0 0 1 20 0" />
      <path d="M2 10c1.7-1 3.3-1 5 0 1.7-1 3.3-1 5 0 1.7-1 3.3-1 5 0 1.7-1 3.3-1 5 0" />
      <path d="m2 10 8.5 9" />
      <path d="m22 10-8.5 9" />
      <path d="m12 10 0 9" />
      <rect x="10" y="19" width="4" height="3" rx="1" />
    </Svg>
  );
}

export function Beads(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="3.5" r="1.5" />
      <circle cx="17.5" cy="6" r="1.5" />
      <circle cx="19.5" cy="11.5" r="1.5" />
      <circle cx="17" cy="16.5" r="1.5" />
      <circle cx="6.5" cy="6" r="1.5" />
      <circle cx="4.5" cy="11.5" r="1.5" />
      <circle cx="7" cy="16.5" r="1.5" />
      <path d="M12 18v2.5" />
      <circle cx="12" cy="18" r="1" />
      <path d="M11 22h2" />
    </Svg>
  );
}
