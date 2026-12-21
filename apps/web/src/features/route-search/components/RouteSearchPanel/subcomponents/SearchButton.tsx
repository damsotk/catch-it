type SearchButtonProps = {
  searching: boolean;
  disabled: boolean;
  // Steps back while the results already answer what the fields ask for.
  quiet: boolean;
  onClick: () => void;
};

export function SearchButton({
  searching,
  disabled,
  quiet,
  onClick,
}: SearchButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`h-12 w-full cursor-pointer rounded-2xl text-base font-semibold transition-colors duration-200 disabled:cursor-default disabled:bg-white/10 disabled:text-neutral-400 ${
        quiet
          ? "bg-white/10 text-neutral-100 hover:bg-white/15"
          : "bg-[#2ed058] text-[#0b0d12] hover:bg-[#3fe06c]"
      }`}
    >
      {searching ? "Searching…" : "Find a route"}
    </button>
  );
}
