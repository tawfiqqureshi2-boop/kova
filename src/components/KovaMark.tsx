interface KovaMarkProps {
  size?: number;
  className?: string;
}

export function KovaMark({ size = 20, className = '' }: KovaMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M7 4v16M7 12l10-8M11 9l7 11"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
