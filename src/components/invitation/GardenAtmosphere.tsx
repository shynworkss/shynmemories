"use client";

import { useShynMotionPreference } from "@/hooks/useShynMotionPreference";

type ButterflyTone = "blush" | "sage" | "wine";

const butterflies: {
  className: string;
  label: string;
  tone: ButterflyTone;
  wingSpeed?: "fast" | "slow";
}[] = [
  { className: "shyn-butterfly shyn-butterfly--one", label: "butterfly one", tone: "blush", wingSpeed: "fast" },
  { className: "shyn-butterfly shyn-butterfly--two", label: "butterfly two", tone: "sage", wingSpeed: "slow" },
  { className: "shyn-butterfly shyn-butterfly--three", label: "butterfly three", tone: "wine" },
  { className: "shyn-butterfly shyn-butterfly--four", label: "butterfly four", tone: "blush", wingSpeed: "slow" },
  { className: "shyn-butterfly shyn-butterfly--five", label: "butterfly five", tone: "sage", wingSpeed: "fast" },
  { className: "shyn-butterfly shyn-butterfly--six", label: "butterfly six", tone: "wine" },
  { className: "shyn-butterfly shyn-butterfly--seven", label: "butterfly seven", tone: "blush", wingSpeed: "slow" },
  { className: "shyn-butterfly shyn-butterfly--eight", label: "butterfly eight", tone: "sage", wingSpeed: "fast" },
  { className: "shyn-butterfly shyn-butterfly--nine", label: "butterfly nine", tone: "wine" },
  { className: "shyn-butterfly shyn-butterfly--ten", label: "butterfly ten", tone: "blush", wingSpeed: "slow" },
];

const leaves = [
  { className: "shyn-falling-leaf shyn-falling-leaf--one", variant: "single" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--two", variant: "double" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--three", variant: "single" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--four", variant: "double" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--five", variant: "single" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--six", variant: "double" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--seven", variant: "single" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--eight", variant: "double" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--nine", variant: "single" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--ten", variant: "double" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--eleven", variant: "single" as const },
  { className: "shyn-falling-leaf shyn-falling-leaf--twelve", variant: "double" as const },
];

const petals = [
  "shyn-floating-petal shyn-floating-petal--one",
  "shyn-floating-petal shyn-floating-petal--two",
  "shyn-floating-petal shyn-floating-petal--three",
  "shyn-floating-petal shyn-floating-petal--four",
  "shyn-floating-petal shyn-floating-petal--five",
  "shyn-floating-petal shyn-floating-petal--six",
];

const BUTTERFLY_PALETTES: Record<
  ButterflyTone,
  {
    upperLeft: string;
    upperRight: string;
    lowerLeft: string;
    lowerRight: string;
    spot: string;
    vein: string;
    body: string;
  }
> = {
  blush: {
    upperLeft: "#DDAEA0",
    upperRight: "#ECC7B8",
    lowerLeft: "#B88479",
    lowerRight: "#C99B8E",
    spot: "#FFF6EE",
    vein: "#8C635B",
    body: "#694840",
  },
  sage: {
    upperLeft: "#B8C4A9",
    upperRight: "#CED8BE",
    lowerLeft: "#8E9D7D",
    lowerRight: "#A3B192",
    spot: "#FBF8F1",
    vein: "#627154",
    body: "#4B5640",
  },
  wine: {
    upperLeft: "#C89598",
    upperRight: "#DAB0B1",
    lowerLeft: "#9B6268",
    lowerRight: "#B27A7F",
    spot: "#FDF2EC",
    vein: "#6E3B43",
    body: "#562B32",
  },
};

function ButterflySvg({
  tone = "blush",
  resting = false,
  wingSpeed,
}: {
  tone?: ButterflyTone;
  resting?: boolean;
  wingSpeed?: "fast" | "slow";
}) {
  const p = BUTTERFLY_PALETTES[tone];
  const wingClass = resting
    ? "shyn-butterfly__wings shyn-butterfly__wings--resting"
    : wingSpeed === "fast"
      ? "shyn-butterfly__wings shyn-butterfly__wings--fast"
      : wingSpeed === "slow"
        ? "shyn-butterfly__wings shyn-butterfly__wings--slow"
        : "shyn-butterfly__wings";

  return (
    <svg viewBox="0 0 48 40" fill="none" aria-hidden="true" className="h-full w-full">
      <g className={wingClass}>
        <path d="M23 18C19 5 8 2 5 8C1 16 10 24 22 23Z" fill={p.upperLeft} fillOpacity=".9" />
        <path d="M25 18C29 5 40 2 43 8C47 16 38 24 26 23Z" fill={p.upperRight} fillOpacity=".9" />
        <path d="M22 22C13 19 8 24 11 31C14 37 21 33 24 24Z" fill={p.lowerLeft} fillOpacity=".84" />
        <path d="M26 22C35 19 40 24 37 31C34 37 27 33 24 24Z" fill={p.lowerRight} fillOpacity=".84" />
        <circle cx="12.5" cy="11" r="1.6" fill={p.spot} fillOpacity=".62" />
        <circle cx="35.5" cy="11" r="1.6" fill={p.spot} fillOpacity=".62" />
        <path
          d="M23 16C18 10 11 8 8 10M25 16C30 10 37 8 40 10"
          stroke={p.vein}
          strokeOpacity=".6"
          strokeWidth=".8"
        />
      </g>
      <path d="M24 15C21 20 21 26 24 29C27 26 27 20 24 15Z" fill={p.body} />
      <path
        d="M23 15C21 11 18 10 16 10M25 15C27 11 30 10 32 10"
        stroke={p.body}
        strokeWidth="1.05"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LeafSvg({ variant = "single" }: { variant?: "single" | "double" }) {
  if (variant === "double") {
    return (
      <svg viewBox="0 0 32 42" fill="none" aria-hidden="true" className="h-full w-full">
        <path d="M16 38C15 26 16 16 18 5" stroke="#5E7354" strokeOpacity=".7" strokeWidth="1.15" strokeLinecap="round" />
        <path d="M16 24C8 20 4 12 9 4C16 8 18 16 16 24Z" fill="#87927A" fillOpacity=".76" />
        <path d="M17 19C25 16 29 9 24 2C17 6 15 13 17 19Z" fill="#99A889" fillOpacity=".76" />
        <path d="M15 32C9 29 7 24 11 19C15 22 17 27 15 32Z" fill="#6F7F62" fillOpacity=".7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 36" fill="none" aria-hidden="true" className="h-full w-full">
      <path d="M12 2C23 9 23 24 12 33C1 24 1 9 12 2Z" fill="#87927A" fillOpacity=".76" />
      <path d="M12 6C12 15 12 22 12 30" stroke="#5E7354" strokeOpacity=".75" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Ambient drifting butterflies, falling olive leaves, and soft floating petals.
 * Uses z-index 5 behind content cards (z-10) so butterflies & leaves glide behind cards.
 */
export function GardenAtmosphere({
  enabled = true,
  contained = false,
  className = "",
}: {
  enabled?: boolean;
  contained?: boolean;
  className?: string;
}) {
  const { allowContinuous } = useShynMotionPreference();

  if (!enabled || !allowContinuous) return null;

  return (
    <div
      className={`shyn-garden-atmosphere ${contained ? "shyn-garden-atmosphere--contained" : ""} ${className}`}
      aria-hidden="true"
      data-motion-decorative="true"
    >
      <div className="shyn-garden-atmosphere__butterflies">
        {butterflies.map((butterfly) => (
          <span className={butterfly.className} key={butterfly.label}>
            <ButterflySvg tone={butterfly.tone} wingSpeed={butterfly.wingSpeed} />
          </span>
        ))}
      </div>
      <div className="shyn-garden-atmosphere__leaves">
        {leaves.map((leaf) => (
          <span className={leaf.className} key={leaf.className}>
            <LeafSvg variant={leaf.variant} />
          </span>
        ))}
      </div>
      <div className="shyn-garden-atmosphere__petals">
        {petals.map((classNameItem) => (
          <span className={classNameItem} key={classNameItem} />
        ))}
      </div>
    </div>
  );
}

/**
 * A delicate butterfly gently resting on top of a card corner or heading letters.
 */
export function RestingButterfly({
  tone = "blush",
  size = "md",
  className = "",
}: {
  tone?: ButterflyTone;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { allowContinuous } = useShynMotionPreference();
  if (!allowContinuous) return null;

  const sizeClass =
    size === "sm"
      ? "h-6 w-7 sm:h-7 sm:w-8"
      : size === "lg"
        ? "h-9 w-11 sm:h-11 sm:w-13"
        : "h-7 w-9 sm:h-9 sm:w-11";

  return (
    <span
      aria-hidden="true"
      data-motion-decorative="true"
      className={`shyn-butterfly-perched pointer-events-none select-none absolute z-20 inline-block ${sizeClass} ${className}`}
    >
      <ButterflySvg tone={tone} resting />
    </span>
  );
}

/**
 * A soft watercolor olive leaf sprig resting gently on a card edge or heading baseline.
 */
export function RestingLeaf({
  size = "md",
  flip = false,
  className = "",
}: {
  size?: "sm" | "md";
  flip?: boolean;
  className?: string;
}) {
  const { allowContinuous } = useShynMotionPreference();
  if (!allowContinuous) return null;

  const sizeClass =
    size === "sm" ? "h-6 w-5 sm:h-7 sm:w-6" : "h-8 w-6 sm:h-9 sm:w-7";

  return (
    <span
      aria-hidden="true"
      data-motion-decorative="true"
      className={`shyn-leaf-rustle pointer-events-none select-none absolute z-20 inline-block ${sizeClass} ${
        flip ? "-scale-x-100" : ""
      } ${className}`}
      style={{ transformOrigin: "bottom center" }}
    >
      <LeafSvg variant="double" />
    </span>
  );
}
