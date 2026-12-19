type IconProps = { className?: string };

function StrokeIcon({ className, children }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export function WeatherIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M8 16.5h8.2a3.2 3.2 0 0 0 .4-6.4 4.6 4.6 0 0 0-8.8-1.4A3 3 0 0 0 8 16.5z" />
      <path d="M9 19.2v.5M12 19.2v.5M15 19.2v.5" />
    </StrokeIcon>
  );
}

export function OutfitIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M9 8.2 12 5l3 3.2" />
      <path d="M9 8.2 6.2 10.6l1.7 1.5.9-.8V19h6.4v-7.7l.9.8 1.7-1.5L15 8.2" />
      <path d="M10.2 8.6 12 11l1.8-2.4" />
    </StrokeIcon>
  );
}

export function UmbrellaIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 3.2V5" />
      <path d="M4 13a8 8 0 0 1 16 0z" />
      <path d="M12 5v8" />
      <path d="M12 13v6.2" />
      <path d="M12 19.2a2 2 0 0 0 3.6 1" />
    </StrokeIcon>
  );
}

export function TeaIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M6.2 9.2h10.2v5.4a3.2 3.2 0 0 1-3.2 3.2H9.4a3.2 3.2 0 0 1-3.2-3.2Z" />
      <path d="M16.4 10.6h.7a2.3 2.3 0 0 1 0 4.6h-.7" />
      <path d="M9.2 5.4c.45.7.45 1.15 0 1.9" />
      <path d="M12.4 4.8c.45.7.45 1.15 0 1.9" />
    </StrokeIcon>
  );
}

export function ReplyIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="4.2" y="6.2" width="15.6" height="11.6" rx="1.6" />
      <path d="m5 7.2 7 5.4 7-5.4" />
    </StrokeIcon>
  );
}

export function StretchIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="5.2" r="1.6" />
      <path d="M12 7.4v4.8" />
      <path d="M7.4 10.2 12 8.2l4.6 2" />
      <path d="m8.6 19 3.4-6.6L15.4 19" />
    </StrokeIcon>
  );
}

export function RoadIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M4 16.4h16" />
      <path d="M6.2 16.4 7.6 12h8.8l1.4 4.4" />
      <path d="m8.8 12 .7-2.4h4.9l.8 2.4" />
      <circle cx="8.4" cy="16.4" r="1.35" />
      <circle cx="15.6" cy="16.4" r="1.35" />
    </StrokeIcon>
  );
}

export function CautionIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 4.2 20.2 19H3.8L12 4.2z" />
      <path d="M12 9.6v4.2" />
      <path d="M12 16.4v.4" />
    </StrokeIcon>
  );
}

export function WaistIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="5.4" r="1.7" />
      <path d="M12 7.6c-2.2 1.6-3.4 3.4-3.6 6.2" />
      <path d="M12 7.6c2.2 1.6 3.4 3.4 3.6 6.2" />
      <path d="M8.2 13.6h7.6" />
      <path d="m8.6 19 1.6-4.2M15.4 19l-1.6-4.2" />
    </StrokeIcon>
  );
}

export function NeckIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M7.2 10.2c1.8-2.8 7.8-2.8 9.6 0" />
      <path d="M8 12.4c2.1 1.8 5.9 1.8 8 0" />
      <path d="m10.4 14.2-1.2 5" />
      <path d="m13.6 14.2 1.2 5" />
    </StrokeIcon>
  );
}

export function DropIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <path d="M12 4.2s4.8 5 4.8 8.2a4.8 4.8 0 0 1-9.6 0C7.2 9.2 12 4.2 12 4.2z" />
    </StrokeIcon>
  );
}

export function LockIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <rect x="6" y="10.6" width="12" height="8.6" rx="1.8" />
      <path d="M8.4 10.6V8.2a3.6 3.6 0 0 1 7.2 0v2.4" />
    </StrokeIcon>
  );
}

export function SunIcon({ className }: IconProps) {
  return (
    <StrokeIcon className={className}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 4.1v1.8M12 18.1v1.8M4.1 12h1.8M18.1 12h1.8" />
      <path d="m6.3 6.3 1.3 1.3M16.4 16.4l1.3 1.3M17.7 6.3l-1.3 1.3M7.6 16.4l-1.3 1.3" />
    </StrokeIcon>
  );
}
