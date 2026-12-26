import { useLanguage } from "@/lib/useLanguage";

const CARD_COUNT = 5;

const Bar = ({ className }: { className: string }) => (
  <span className={`block rounded-full bg-white/10 ${className}`} />
);

export function RouteOptionSkeletons() {
  const { t } = useLanguage();
  return (
    <div role="status" aria-label={t.searchingRoutes} className="space-y-2">
      {Array.from({ length: CARD_COUNT }, (_, index) => (
        <div
          key={index}
          aria-hidden
          className="animate-pulse rounded-2xl bg-[#1f2423] px-4 py-3"
          style={{ animationDelay: `${index * 120}ms` }}
        >
          <div className="flex h-6 items-center justify-between">
            <Bar className="h-4 w-24" />
            <Bar className="h-3 w-12" />
          </div>
          <div className="mt-1.5 flex h-5 items-center justify-between">
            <Bar className="h-5 w-20" />
            <Bar className="h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}
