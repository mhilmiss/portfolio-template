"use client";

import Image from "next/image";
import { useRef } from "react";
import { caseHandoffActive } from "@/lib/case-handoff";
import { gsap, useGSAP } from "@/lib/gsap";

type RevealImageProps = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Plays on load. Otherwise waits until the image scrolls into view. */
  immediate?: boolean;
  /** The case hero. Skips its wipe when the home card is already flying into it. */
  caseCover?: boolean;
};

export function RevealImage({
  src,
  alt,
  sizes,
  className,
  priority = false,
  immediate = false,
  caseCover = false,
}: RevealImageProps) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const frame = root.current?.querySelector<HTMLElement>("[data-frame]");
      const img = root.current?.querySelector<HTMLElement>("img");
      if (!frame || !img) return;

      if (caseCover && caseHandoffActive()) {
        gsap.set(frame, { clipPath: "none" });
        gsap.set(img, { scale: 1 });
        return;
      }

      const motion = gsap.matchMedia();
      motion.add("(prefers-reduced-motion: no-preference)", () => {
        const timeline = gsap.timeline(
          immediate
            ? undefined
            : {
                scrollTrigger: {
                  trigger: root.current,
                  start: "top 85%",
                  once: true,
                },
              },
        );
        timeline.fromTo(
          frame,
          { clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "power3.inOut" },
          0,
        );
        timeline.fromTo(
          img,
          { scale: 1.05 },
          { scale: 1, duration: 1.1, ease: "power3.out" },
          0,
        );
      });
    },
    { scope: root },
  );

  return (
    <div
      ref={root}
      data-case-cover={caseCover ? "" : undefined}
      className={`relative overflow-hidden ${className ?? ""}`}
    >
      <div
        data-frame
        className="absolute inset-0 [clip-path:inset(0_100%_0_0)] motion-reduce:[clip-path:none]"
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    </div>
  );
}
