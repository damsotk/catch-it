export type StopRole = "origin" | "destination";

const ACTIONS: { role: StopRole; label: string }[] = [
  { role: "origin", label: "From here" },
  { role: "destination", label: "To here" },
];

type StopPopupActionsProps = {
  onPick: (role: StopRole) => void;
  roles?: StopRole[];
};

export function StopPopupActions({
  onPick,
  roles = ["origin", "destination"],
}: StopPopupActionsProps) {
  return (
    <div className="mt-2.5 flex gap-2">
      {ACTIONS.filter(({ role }) => roles.includes(role)).map(
        ({ role, label }) => (
          <button
            key={role}
            type="button"
            onClick={() => onPick(role)}
            className="min-h-9 flex-1 cursor-pointer rounded-xl bg-white/10 px-3 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/20"
          >
            {label}
          </button>
        ),
      )}
    </div>
  );
}
