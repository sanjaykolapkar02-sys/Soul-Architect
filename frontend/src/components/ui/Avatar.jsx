const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-11 w-11 text-sm",
  lg: "h-20 w-20 text-2xl",
};

export default function Avatar({ src, name = "", size = "md", className = "" }) {
  const initials =
    name
      .split(/[\s@.]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?";
  if (src) {
    return <img src={src} alt={name} className={`shrink-0 rounded-full object-cover ${SIZES[size]} ${className}`} />;
  }
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-full border border-border bg-surface-elevated font-semibold text-text ${SIZES[size]} ${className}`}>
      {initials}
    </span>
  );
}
