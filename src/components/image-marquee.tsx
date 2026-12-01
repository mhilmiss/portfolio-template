"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { marqueesHeld } from "@/lib/marquee-hold";

const LOOP_SECONDS = 60;
// Copies overlap by this much and fade in across it. Must match the -ml and mask classes below.
// Copy widths are rounded to whole pixels so every copy is rasterised at the same subpixel phase.
const SEAM = 80;
const ASPECT = 3200 / 569;
const MIN_HEIGHT = 140;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToViewport(onChange: () => void) {
  const reduced = window.matchMedia(REDUCED_MOTION);
  window.addEventListener("resize", onChange);
  reduced.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("resize", onChange);
    reduced.removeEventListener("change", onChange);
  };
}

/** One copy means a static band; otherwise enough copies to cover the viewport plus a spare on each side. */
function useCopies() {
  return useSyncExternalStore(
    subscribeToViewport,
    () => {
      if (window.matchMedia(REDUCED_MOTION).matches) return 1;
      return Math.ceil(window.innerWidth / (MIN_HEIGHT * ASPECT - SEAM)) + 2;
    },
    () => 4,
  );
}

type ImageMarqueeProps = {
  src: string;
  alt: string;
  pausedLabel: string;
  pauseLabel: string;
};

export function ImageMarquee({ src, alt, pausedLabel, pauseLabel }: ImageMarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef({ speed: 0 });
  const [paused, setPaused] = useState(false);
  const copies = useCopies();
  const isStatic = copies === 1;

  const { contextSafe } = useGSAP(
    () => {
      const track = trackRef.current;
      if (isStatic || !track) return;

      const items = gsap.utils.toArray<HTMLElement>("[data-copy]", track);
      const e = engineRef.current;
      const setX = gsap.quickSetter(track, "x", "px") as (value: number) => void;
      let step = 0;
      let pos = 0;
      let wrapX = (value: number) => value;

      const measure = () => {
        const next =
          items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
        if (!next) return;
        if (step) pos *= next / step;
        step = next;
        wrapX = gsap.utils.wrap(-2 * step, -step);
      };
      measure();

      const tick = (_time: number, deltaTime: number) => {
        if (!document.hidden && !marqueesHeld()) {
          pos -= (step / LOOP_SECONDS) * e.speed * (deltaTime / 1000);
        }
        setX(wrapX(pos));
      };
      gsap.ticker.add(tick);

      setPaused(false);
      e.speed = 0;
      gsap.to(e, { speed: 1, duration: 1.2, ease: "power2.inOut" });

      const observer = new ResizeObserver(measure);
      observer.observe(items[0]);

      return () => {
        gsap.ticker.remove(tick);
        observer.disconnect();
        gsap.set(track, { clearProps: "transform" });
      };
    },
    { scope: rootRef, dependencies: [copies], revertOnUpdate: true },
  );

  const toggle = () => {
    const next = !paused;
    setPaused(next);
    contextSafe(() => {
      gsap.to(engineRef.current, {
        speed: next ? 0 : 1,
        duration: next ? 0.8 : 1,
        ease: next ? "power2.out" : "power2.inOut",
        overwrite: "auto",
      });
    })();
  };

  return (
    <div
      ref={rootRef}
      className="group relative h-(--band-h) overflow-hidden [--band-h:140px] md:[--band-h:200px]"
    >
      <div
        ref={trackRef}
        className={`flex h-full [filter:grayscale(1)_brightness(0.45)] transition-[filter] duration-400 ease-out group-hover:[filter:grayscale(0)_brightness(1)] ${isStatic ? "w-full" : "w-max"}`}
      >
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            data-copy
            aria-hidden={i > 0 || undefined}
            className={
              isStatic
                ? "relative h-full w-full"
                : "relative h-full w-[round(calc(var(--band-h)*3200/569),1px)] shrink-0 [mask-image:linear-gradient(to_right,transparent,black_80px)] not-first:-ml-[80px]"
            }
          >
            <Image
              src={src}
              alt={i === 0 ? alt : ""}
              fill
              sizes={
                isStatic
                  ? "100vw"
                  : "(min-width: 768px) 1125px, 787px"
              }
              loading="eager"
              draggable={false}
              className="object-cover"
            />
          </div>
        ))}
      </div>

      {!isStatic && (
        <>
          <button
            type="button"
            onClick={toggle}
            aria-pressed={paused}
            aria-label={pauseLabel}
            className="absolute inset-0 cursor-pointer outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
          />
          <p
            aria-hidden
            className={`pointer-events-none absolute bottom-3 left-4 text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase transition-opacity duration-300 md:left-6 ${paused ? "opacity-100" : "opacity-0"}`}
          >
            {pausedLabel}
          </p>
        </>
      )}
    </div>
  );
}
