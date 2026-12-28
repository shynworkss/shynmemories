"use client";

const butterflies = [
  { className: "shyn-butterfly shyn-butterfly--one", label: "butterfly one" },
  { className: "shyn-butterfly shyn-butterfly--two", label: "butterfly two" },
  { className: "shyn-butterfly shyn-butterfly--three", label: "butterfly three" },
  { className: "shyn-butterfly shyn-butterfly--four", label: "butterfly four" },
  { className: "shyn-butterfly shyn-butterfly--five", label: "butterfly five" },
];

const leaves = [
  "shyn-falling-leaf shyn-falling-leaf--one",
  "shyn-falling-leaf shyn-falling-leaf--two",
  "shyn-falling-leaf shyn-falling-leaf--three",
  "shyn-falling-leaf shyn-falling-leaf--four",
  "shyn-falling-leaf shyn-falling-leaf--five",
  "shyn-falling-leaf shyn-falling-leaf--six",
];

const petals = [
  "shyn-floating-petal shyn-floating-petal--one",
  "shyn-floating-petal shyn-floating-petal--two",
  "shyn-floating-petal shyn-floating-petal--three",
  "shyn-floating-petal shyn-floating-petal--four",
];

function Butterfly() {
  return (
    <svg viewBox="0 0 48 40" fill="none" aria-hidden="true">
      <g className="shyn-butterfly__wings">
        <path d="M23 18C19 5 8 2 5 8C1 16 10 24 22 23Z" fill="#D9B7A8" fillOpacity=".82" />
        <path d="M25 18C29 5 40 2 43 8C47 16 38 24 26 23Z" fill="#E7C9B8" fillOpacity=".82" />
        <path d="M22 22C13 19 8 24 11 31C14 37 21 33 24 24Z" fill="#B98D83" fillOpacity=".76" />
        <path d="M26 22C35 19 40 24 37 31C34 37 27 33 24 24Z" fill="#CBA194" fillOpacity=".76" />
        <path d="M23 16C18 10 11 8 8 10M25 16C30 10 37 8 40 10" stroke="#9B756D" strokeOpacity=".58" strokeWidth=".7" />
      </g>
      <path d="M24 15C21 20 21 26 24 29C27 26 27 20 24 15Z" fill="#76544C" />
      <path d="M23 15C21 11 18 10 16 10M25 15C27 11 30 10 32 10" stroke="#76544C" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export function GardenAtmosphere({ enabled = true }: { enabled?: boolean }) {
  if (!enabled) return null;

  return (
    <div className="shyn-garden-atmosphere" aria-hidden="true">
      <div className="shyn-garden-atmosphere__butterflies">
        {butterflies.map((butterfly) => (
          <span className={butterfly.className} key={butterfly.label}>
            <Butterfly />
          </span>
        ))}
      </div>
      <div className="shyn-garden-atmosphere__leaves">
        {leaves.map((className) => (
          <span className={className} key={className}>
            <svg viewBox="0 0 24 36" fill="none">
              <path d="M12 2C23 9 23 24 12 33C1 24 1 9 12 2Z" fill="#87927A" fillOpacity=".64" />
              <path d="M12 6C12 15 12 22 12 30" stroke="#5E7354" strokeOpacity=".7" strokeWidth="1" strokeLinecap="round" />
            </svg>
          </span>
        ))}
      </div>
      <div className="shyn-garden-atmosphere__petals">
        {petals.map((className) => (
          <span className={className} key={className} />
        ))}
      </div>
    </div>
  );
}
