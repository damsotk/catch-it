import type { ReactNode } from "react";

function Badge({
  tone,
  children,
}: {
  tone: "blue" | "gray";
  children: ReactNode;
}) {
  return (
    <span
      className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
        tone === "blue" ? "bg-[#0a84ff]" : "bg-[#3a3f41]"
      }`}
    >
      {children}
    </span>
  );
}

type RouteInputRowProps = {
  icon: ReactNode;
  tone: "blue" | "gray";
  isFirst?: boolean;
  isLast?: boolean;
  className?: string;
  children: ReactNode;
};

export function RouteInputRow({
  icon,
  tone,
  isFirst,
  isLast,
  className = "",
  children,
}: RouteInputRowProps) {
  return (
    <div className={`relative flex items-center gap-3 px-4 ${className}`}>
      <span
        aria-hidden
        className={`pointer-events-none absolute left-[30px] w-px bg-white/10 ${
          isFirst ? "top-1/2" : "top-0"
        } ${isLast ? "bottom-1/2" : "bottom-0"}`}
      />
      <Badge tone={tone}>{icon}</Badge>
      <div
        className={`flex min-w-0 flex-1 items-center justify-between gap-2 py-3.5 ${
          isFirst ? "" : "border-t border-white/10"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
