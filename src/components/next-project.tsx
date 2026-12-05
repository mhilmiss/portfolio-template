"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { RollText } from "@/components/roll-text";
import { gsap, useGSAP } from "@/lib/gsap";

const PREVIEW_W = 180;
const PREVIEW_H = 120;

const focusRing =
  "outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent";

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
      motion.add(
        "(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)",
        () => {
          const xTo = gsap.quickTo(node, "x", { duration: 0.45, ease: "power3.out" });
          const yTo = gsap.quickTo(node, "y", { duration: 0.45, ease: "power3.out" });
          const show = () => gsap.to(node, { autoAlpha: 1, duration: 0.25, overwrite: "auto" });
          const hide = () => gsap.to(node, { autoAlpha: 0, duration: 0.2, overwrite: "auto" });

          const place = (clientX: number, clientY: number) => {
            const rect = anchor.getBoundingClientRect();
            const x = clientX - rect.left + 28;
            let y = clientY - rect.top - PREVIEW_H - 16;
            const title = anchor.querySelector("h2");
            if (title) {
              const titleTop = title.getBoundingClientRect().top - rect.top;
              const titleBottom = title.getBoundingClientRect().bottom - rect.top;
              if (y + PREVIEW_H > titleTop && y < titleBottom) y = titleTop - PREVIEW_H - 16;
            }
            xTo(gsap.utils.clamp(0, Math.max(0, rect.width - PREVIEW_W), x));
            yTo(gsap.utils.clamp(0, Math.max(0, rect.height - PREVIEW_H), y));
          };

          const onEnter = (event: PointerEvent) => {
            place(event.clientX, event.clientY);
            show();
          };
          const onMove = (event: PointerEvent) => place(event.clientX, event.clientY);
          const onFocus = () => {
            const rect = anchor.getBoundingClientRect();
            const title = anchor.querySelector("h2");
            const titleTop = title
              ? title.getBoundingClientRect().top - rect.top
              : rect.height * 0.4;
            xTo(Math.min(rect.width * 0.55, Math.max(0, rect.width - PREVIEW_W)));
            yTo(gsap.utils.clamp(0, Math.max(0, rect.height - PREVIEW_H), titleTop - PREVIEW_H - 16));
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
        },
      );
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
      <h2 className="mt-5 font-serif text-[44px] leading-[1.15] tracking-[-0.03em] lowercase md:mt-8 md:text-[112px]">
        <RollText>{title}</RollText>
      </h2>
      <div
        ref={preview}
        aria-hidden
        className="pointer-events-none absolute top-0 left-0 z-10 hidden h-[120px] w-[180px] opacity-0 md:block md:motion-reduce:top-8 md:motion-reduce:right-6 md:motion-reduce:left-auto md:motion-reduce:group-hover:opacity-100 md:motion-reduce:group-focus-visible:opacity-100"
      >
        <Image src={coverSrc} alt="" fill sizes="180px" className="object-cover" />
      </div>
    </Link>
  );
}
