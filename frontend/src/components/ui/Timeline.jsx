import Skeleton from "@/components/ui/Skeleton";

export default function Timeline({ items, testId = "timeline" }) {
  return (
    <ol className="relative" data-testid={testId}>
      {items.map((item, i) => (
        <li key={item.key} className="stagger relative grid grid-cols-[14px_1fr] gap-x-5 pb-10 last:pb-0 sm:gap-x-7" data-testid={`${testId}-group-${item.key}`}>
          <div className="relative flex justify-center">
            <span className="relative z-10 mt-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background" />
            {i < items.length - 1 && (
              <span className="absolute bottom-[-0.375rem] top-4 border-l border-dashed border-border" />
            )}
          </div>
          <div className="min-w-0">
            <div className="mb-4 flex items-baseline gap-2">
              <span className="font-semibold text-text">{item.label}</span>
              {item.sublabel && <span className="text-sm text-text-secondary">{item.sublabel}</span>}
            </div>
            {item.content}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function TimelineSkeleton({ groups = 3 }) {
  return (
    <div className="space-y-10" data-testid="timeline-skeleton">
      {Array.from({ length: groups }, (_, i) => (
        <div key={i} className="grid grid-cols-[14px_1fr] gap-x-5 sm:gap-x-7">
          <Skeleton className="mt-1.5 h-2.5 w-2.5 rounded-full" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-28 w-full rounded-3xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
