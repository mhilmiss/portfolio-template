"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { RollText } from "@/components/roll-text";
import { gsap, useGSAP } from "@/lib/gsap";

const PREVIEW_W = 180;
const PREVIEW_H = 120;
const CURSOR_OFFSET = 24;
/** Keeps the picture off the section's top hairline when the cursor is near it. */
const TOP_GAP = 8;

const canFollow =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

const focusRing =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#cc9933]";

type NextProjectProps = {
  slug: string;
  title: string;
  coverSrc: string;
};

export function NextProject({ slug, title, coverSrc }: NextProjectProps) {
  const link = useRef<HTMLAnchorElement>(null);
  const preview = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const anchor = link.current;
      const node = preview.current;
      if (!anchor || !node) return;

      const motion = gsap.matchMedia();
      motion.add(canFollow, () => {
        gsap.set(node, { autoAlpha: 0, scale: 0.9, x: 0, y: 0 });
        const xTo = gsap.quickTo(node, "x", { duration: 0.5, ease: "power3.out" });
        const yTo = gsap.quickTo(node, "y", { duration: 0.5, ease: "power3.out" });
        const show = () =>
          gsap.to(node, { autoAlpha: 1, scale: 1, duration: 0.25, overwrite: "auto" });
        const hide = () =>
          gsap.to(node, { autoAlpha: 0, scale: 0.9, duration: 0.2, overwrite: "auto" });

        const target = (clientX: number, clientY: number) => {
          const rect = anchor.getBoundingClientRect();
          const maxX = Math.max(0, rect.width - PREVIEW_W);
          const maxY = Math.max(TOP_GAP, rect.height - PREVIEW_H);
          return {
            x: gsap.utils.clamp(0, maxX, clientX - rect.left + CURSOR_OFFSET - PREVIEW_W / 2),
            y: gsap.utils.clamp(TOP_GAP, maxY, clientY - rect.top - CURSOR_OFFSET - PREVIEW_H / 2),
          };
        };
        const jump = (clientX: number, clientY: number) => {
          const { x, y } = target(clientX, clientY);
          xTo(x, x);
          yTo(y, y);
        };
        const follow = (clientX: number, clientY: number) => {
          const { x, y } = target(clientX, clientY);
          xTo(x);
          yTo(y);
        };

        const onEnter = (event: PointerEvent) => {
          jump(event.clientX, event.clientY);
          show();
        };
        const onMove = (event: PointerEvent) => follow(event.clientX, event.clientY);
        const onFocus = () => {
          const title = anchor.querySelector("h2");
          const rect = (title ?? anchor).getBoundingClientRect();
          jump(rect.left + 80, rect.top + rect.height / 2);
          show();
        };

        anchor.addEventListener("pointerenter", onEnter);
        anchor.addEventListener("pointermove", onMove);
        anchor.addEventListener("pointerleave", hide);
        anchor.addEventListener("focus", onFocus);
        anchor.addEventListener("blur", hide);
        return () => {
          anchor.removeEventListener("pointerenter", onEnter);
          anchor.removeEventListener("pointermove", onMove);
          anchor.removeEventListener("pointerleave", hide);
          anchor.removeEventListener("focus", onFocus);
          anchor.removeEventListener("blur", hide);
        };
      });
    },
    { scope: link },
  );

  return (
    <Link
      ref={link}
      href={`/work/${slug}`}
      prefetch
      className={`group relative block px-4 py-16 md:px-6 md:py-28 ${focusRing}`}
    >
      <p className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase">
        Next project
      </p>
      <div
        data-next-static
        className="relative mt-5 block h-[120px] w-[180px] [@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:hidden"
      >
        <Image src={coverSrc} alt="" fill sizes="180px" className="object-cover" />
      </div>
      <h2 className="mt-5 font-serif text-[44px] leading-[1.15] tracking-[-0.03em] lowercase md:mt-8 md:text-[112px]">
        <RollText>{title}</RollText>
      </h2>
      <div
        ref={preview}
        data-next-float
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 hidden h-[120px] w-[180px] origin-center opacity-0 [@media(hover:hover)_and_(pointer:fine)_and_(prefers-reduced-motion:no-preference)]:block"
      >
        <Image src={coverSrc} alt="" fill sizes="180px" className="object-cover" />
      </div>
    </Link>
  );
}
