export function RouteLine({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 200"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <path
        d="M8 180C80 180 90 40 170 40S250 160 320 120 392 20 392 20"
        pathLength={1}
        strokeWidth="1.25"
        strokeLinecap="round"
        className="route-line stroke-green-400 opacity-70"
      />
    </svg>
  );
}
