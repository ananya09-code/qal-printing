type EmptyHangerProps = { className?: string };

// A hanger where a shirt could be. It swings a little, then hangs still.
export const EmptyHanger = ({ className = "size-32" }: EmptyHangerProps) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 120 116"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`origin-top animate-swing ${className}`}
  >
    <path
      d="M44 42 19 56l9 19 10-5v41h44V70l10 5 9-19-25-14c-4 9-28 9-32 0Z"
      strokeDasharray="1 7"
      className="text-field"
      stroke="currentColor"
    />
    <path
      d="M60 32v-6c0-3 7-4 7-11a7 7 0 0 0-14 0M60 32 30 50h60Z"
      className="text-gold"
      stroke="currentColor"
    />
  </svg>
);
