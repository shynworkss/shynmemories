import Link from "next/link";

export function ShynWordmark({
  href = "/",
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  const inner = (
    <span className="inline-flex flex-col leading-none">
      <span
        className="font-serif tracking-[0.18em] text-[#682536] uppercase"
        style={{ fontFamily: "var(--font-display)", fontSize: compact ? "1.125rem" : "1.35rem", fontWeight: 600 }}
      >
        SHYN
      </span>
      <span className="text-[0.625rem] font-medium tracking-[0.28em] text-[#81746C] uppercase mt-0.5">
        Memories
      </span>
    </span>
  );

  if (!href) return inner;

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 rounded-md py-1 pr-2 focus-visible:outline-offset-4"
      aria-label="SHYN Memories Home"
    >
      {inner}
    </Link>
  );
}
