/**
 * A stylised outline of the Panchachuli peaks as seen from Chaukori.
 * The one bold element on the page: drawn once on load (skipped for reduced motion).
 */
const Ridge = ({ className = '' }: { className?: string }) => (
  <svg
    viewBox="0 0 1200 170"
    preserveAspectRatio="none"
    className={className}
    role="img"
    aria-label="Outline of the Panchachuli peaks, as seen from Chaukori"
  >
    <path
      d="M0 162 L70 150 L150 142 L230 148 L300 131 L380 138 L450 114 L505 122 L548 86 L582 98 L622 46 L650 66 L688 24 L716 52 L742 40 L770 64 L808 50 L846 82 L888 74 L948 108 L1030 100 L1110 124 L1200 116 L1200 170 L0 170 Z"
      className="fill-shield-100/60"
    />
    <path
      d="M0 162 L70 150 L150 142 L230 148 L300 131 L380 138 L450 114 L505 122 L548 86 L582 98 L622 46 L650 66 L688 24 L716 52 L742 40 L770 64 L808 50 L846 82 L888 74 L948 108 L1030 100 L1110 124 L1200 116"
      pathLength={1}
      className="ridge-line fill-none stroke-ribbon"
      strokeWidth={3}
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
  </svg>
);

export default Ridge;
