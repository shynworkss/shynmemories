export function WatercolorDivider({ label }: { label?: string }) {
  return (
    <div className="my-6 flex items-center justify-center gap-3" aria-hidden="true">
      <span className="h-px w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#D8C49B]" />
      <svg className="h-4 w-4 text-[#B4935A]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
      </svg>
      {label ? (
        <span className="text-xs uppercase tracking-[0.24em] text-[#81746C]">{label}</span>
      ) : null}
      <span className="h-px w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#D8C49B]" />
    </div>
  );
}
