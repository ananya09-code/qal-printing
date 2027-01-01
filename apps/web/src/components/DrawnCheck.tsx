type DrawnCheckProps = { className?: string };

// A gold check mark that draws itself when something has worked
export const DrawnCheck = ({ className = "size-16" }: DrawnCheckProps) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 48 48"
    fill="none"
    stroke="currentColor"
    strokeWidth="4"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`shrink-0 text-gold ${className}`}
  >
    {/* A length of 1 makes each line exactly one dash, so it can be drawn. */}
    <circle
      cx="24"
      cy="24"
      r="21"
      pathLength={1}
      strokeDasharray={1}
      className="animate-draw"
    />
    <path
      d="m14.5 24.5 6.5 6.5 12.5-13.5"
      pathLength={1}
      strokeDasharray={1}
      className="animate-draw [animation-delay:0.35s]"
    />
  </svg>
);
