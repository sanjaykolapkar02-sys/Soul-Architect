export default function RatioBar({ signalCount, totalCount, size = "md", showLabels = true, testId = "ratio-bar" }) {
  const signalPct = totalCount ? Math.round((signalCount / totalCount) * 100) : 0;
  const noisePct = totalCount ? 100 - signalPct : 0;
  const height = size === "sm" ? "h-1.5" : "h-3";
  return (
    <div data-testid={testId}>
      {showLabels && (
        <div className="mb-3 flex items-center justify-between text-xs font-medium">
          <span className="flex items-center gap-2 text-text" data-testid={`${testId}-signal`}>
            <span className="h-2 w-2 rounded-full bg-primary" />
            Signal {signalPct}%
          </span>
          <span className="flex items-center gap-2 text-text-secondary" data-testid={`${testId}-noise`}>
            Noise {noisePct}%
            <span className="h-2 w-2 rounded-full bg-danger" />
          </span>
        </div>
      )}
      <div
        role="img"
        aria-label={`${signalPct}% signal, ${noisePct}% noise`}
        className={`flex w-full gap-1 overflow-hidden rounded-full ${height}`}
      >
        {!totalCount && <div className="w-full rounded-full bg-surface-elevated" />}
        {signalPct > 0 && (
          <div className="rounded-full bg-primary transition-[width] duration-500 ease-out" style={{ width: `${signalPct}%` }} />
        )}
        {noisePct > 0 && (
          <div className="rounded-full bg-danger/70 transition-[width] duration-500 ease-out" style={{ width: `${noisePct}%` }} />
        )}
      </div>
    </div>
  );
}
