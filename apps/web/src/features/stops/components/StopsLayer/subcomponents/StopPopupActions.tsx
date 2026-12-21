export type StopRole = "origin" | "destination";

const ACTIONS: { role: StopRole; label: string }[] = [
  { role: "origin", label: "From here" },
  { role: "destination", label: "To here" },
];

export function StopPopupActions({
  onPick,
}: {
  onPick: (role: StopRole) => void;
}) {
  return (
    <div className="mt-2.5 flex gap-2">
      {ACTIONS.map(({ role, label }) => (
        <button
          key={role}
          type="button"
          onClick={() => onPick(role)}
          className="min-h-9 flex-1 cursor-pointer rounded-xl bg-white/10 px-3 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-white/20"
        >
          {label}
        </button>
      ))}
    </div>
  );
}
