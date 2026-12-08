import Link from "next/link";
import { RollText } from "@/components/roll-text";

const focusRing =
  "outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col px-4 pt-8 pb-16 md:px-6 md:pt-12 md:pb-24">
      <p className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase">404</p>
      <h1 className="mt-4 max-w-[10ch] font-serif text-[44px] leading-[0.92] tracking-[-0.03em] lowercase md:text-[112px]">
        Page not found
      </h1>
      <p className="mt-8 max-w-[36ch] text-[16px] leading-[1.5] md:text-[18px]">
        That address does not match a project. The work is listed on the home page.
      </p>
      <Link
        href="/"
        className={`group mt-10 inline-block min-h-11 -my-[calc((2.75rem-1lh)/2)] self-start py-[calc((2.75rem-1lh)/2)] text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase md:my-0 md:min-h-0 md:py-0 ${focusRing}`}
      >
        <RollText>← All work</RollText>
      </Link>
    </main>
  );
}
