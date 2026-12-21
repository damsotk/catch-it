const CARD_COUNT = 4;

const Bar = ({ className }: { className: string }) => (
  <span className={`block rounded-full bg-white/10 ${className}`} />
);

export function RouteOptionSkeletons() {
  return (
    <div role="status" aria-label="Searching for routes" className="space-y-2">
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <div
          key={index}
          aria-hidden
          className="animate-pulse rounded-2xl bg-[#1f2423] px-4 py-3"
          style={{ animationDelay: `${index * 120}ms` }}
        >
          <div className="flex h-5 items-center justify-between">
            <Bar className="h-3.5 w-28" />
            <Bar className="h-3 w-10" />
          </div>
          <div className="mt-2.5 space-y-1.5">
            <div className="flex h-5 items-center gap-2">
              <Bar className="h-5 w-9" />
              <Bar className="h-3 w-24" />
            </div>
            <div className="flex h-5 items-center gap-2">
              <Bar className="h-5 w-9" />
              <Bar className="h-3 w-32" />
            </div>
          </div>
          <Bar className="mt-3.5 h-3 w-16" />
        </div>
      ))}
    </div>
  );
}
