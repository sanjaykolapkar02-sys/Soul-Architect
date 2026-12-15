export default function Logo({ className = "" }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="2" y="4" width="14" height="24" rx="2.5" fill="currentColor" opacity="0.45" />
      <path d="M16 4a12 12 0 0 1 0 24z" fill="currentColor" />
    </svg>
  );
}
