import Link from "next/link";
import { ShynWordmark } from "@/components/invitation/ShynWordmark";
import { WatercolorDivider } from "@/components/invitation/WatercolorDivider";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center shyn-paper-surface px-4 text-center">
      <ShynWordmark href="/" />
      <WatercolorDivider />
      <h1
        className="text-4xl font-medium text-[#682536] sm:text-5xl"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Invitation Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#6E625B]">
        This wedding invitation link may still be in draft, unpublished, or the address
        may have a typo. Please check the link shared by the couple or SHYN.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/w/riya-sanu"
          className="inline-flex min-h-[44px] items-center rounded-full bg-[#682536] px-6 py-2 text-sm font-medium text-[#FFF9F2] hover:bg-[#4B1926]"
        >
          View Riya &amp; Sanu Demo
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-full border border-[#D8C49B] bg-[#FFF9F2] px-6 py-2 text-sm font-medium text-[#342522] hover:border-[#B4935A]"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
