import { useLanguage } from "@/lib/useLanguage";

export type StopRole = "origin" | "destination";

const ROLES: StopRole[] = ["origin", "destination"];

type StopPopupActionsProps = {
  onPick: (role: StopRole) => void;
  roles?: StopRole[];
};

export function StopPopupActions({
  onPick,
  roles = ROLES,
}: StopPopupActionsProps) {
  const { t } = useLanguage();
  return (
    <div className="mt-2.5 flex gap-2">
      {ROLES.filter((role) => roles.includes(role)).map((role) => (
        <button
          key={role}
          type="button"
          onClick={() => onPick(role)}
          className="min-h-9 flex-1 cursor-pointer rounded-xl bg-white/10 px-3 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/20"
        >
          {role === "origin" ? t.fromHere : t.toHere}
        </button>
      ))}
    </div>
  );
}
