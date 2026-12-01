"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import type { Project } from "@/content/projects";
import { gsap, useGSAP } from "@/lib/gsap";
import { marqueesHeld } from "@/lib/marquee-hold";

const LOOP_SECONDS = 40;
const HOVER_SPEED = 0.2;
// Opened slice keeps the base height and grows wider. Neighbours shrink to NEIGHBOUR_WIDTH.
const OPEN_WIDTH = 460;
const NEIGHBOUR_WIDTH = 240;
const MOBILE_MARGIN = 20;
const OPEN_DURATION = 0.6;
const EDGE = 16;
/** Movement past this distance is a drag or scroll, not a slice click. */
const CLICK_THRESHOLD = 5;
const RESUME_AFTER_MS = 1500;
const MOMENTUM_FACTOR = 280;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const DESKTOP = "(min-width: 768px)";
// Slice width + gap per breakpoint. Must match the slice classes in the markup.
const SLICE_STEP = { mobile: 232, desktop: 312 };

type Engine = {
  pos: number;
  offset: number;
  speed: number;
  wrap: boolean;
  wrapX: (value: number) => number;
  setWidth: number;
  baseWidth: number;
  hovering: boolean;
};

function subscribeToViewport(onChange: () => void) {
  const reduced = window.matchMedia(REDUCED_MOTION);
  window.addEventListener("resize", onChange);
  reduced.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("resize", onChange);
    reduced.removeEventListener("change", onChange);
  };
}

/**
 * Copies of the list needed so the wrapped track always covers the viewport,
 * with one spare set to the left and room for an opened slice on the right.
 */
function useCopies(count: number) {
  return useSyncExternalStore(
    subscribeToViewport,
    () => {
      if (window.matchMedia(REDUCED_MOTION).matches) return 1;
      const step = window.matchMedia(DESKTOP).matches
        ? SLICE_STEP.desktop
        : SLICE_STEP.mobile;
      return Math.ceil((window.innerWidth + OPEN_WIDTH) / (step * count)) + 2;
    },
    () => 3,
  );
}

type ProjectStripProps = {
  projects: Project[];
  label: string;
  years: string;
};

export function ProjectStrip({ projects, label, years }: ProjectStripProps) {
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const revealedRef = useRef(false);
  const engineRef = useRef<Engine>({
    pos: 0,
    offset: 0,
    speed: 0,
    wrap: true,
    wrapX: (value) => value,
    setWidth: 0,
    baseWidth: 0,
    hovering: false,
  });

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const count = projects.length;
  const copies = useCopies(count);
  const activeIndex = openIndex ?? hoverIndex;
  const activeProject =
    activeIndex === null ? null : projects[activeIndex % count];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", desktop: DESKTOP },
        (context, contextSafe) => {
          const track = trackRef.current;
          const viewport = viewportRef.current;
          if (!context.conditions?.motion || !track || !viewport || !contextSafe) {
            return;
          }
          const safe = <T extends (...args: never[]) => void>(fn: T) =>
            contextSafe(fn) as T;

          const e = engineRef.current;
          const slices = gsap.utils.toArray<HTMLElement>("[data-slice]", track);
          const secondSet = slices[count];
          e.baseWidth = slices[0].offsetWidth;
          e.setWidth = secondSet
            ? secondSet.offsetLeft - slices[0].offsetLeft
            : track.scrollWidth;
          e.wrapX = gsap.utils.wrap(-2 * e.setWidth, -e.setWidth);
          e.wrap = true;
          e.pos = 0;
          e.offset = 0;
          e.speed = 0;
          let openAt: number | null = null;
          setOpenIndex(null);

          const setX = gsap.quickSetter(track, "x", "px") as (value: number) => void;
          const render = () => {
            const raw = e.pos + e.offset;
            setX(e.wrap ? e.wrapX(raw) : raw);
          };

          const pxPerSecond = e.setWidth / LOOP_SECONDS;
          let running = false;
          const tick = (_time: number, deltaTime: number) => {
            if (running && !document.hidden && !marqueesHeld()) {
              e.pos -= pxPerSecond * e.speed * (deltaTime / 1000);
            }
            render();
          };
          render();
          gsap.ticker.add(tick);

          const setSpeed = safe((speed: number, duration: number) => {
            gsap.to(e, { speed, duration, ease: "power2.out", overwrite: "auto" });
          });
          const resumeSpeed = () => (e.hovering ? HOVER_SPEED : 1);

          let resumeTimer: number | null = null;
          let momentumTween: gsap.core.Tween | null = null;

          const clearResumeTimer = () => {
            if (resumeTimer !== null) {
              window.clearTimeout(resumeTimer);
              resumeTimer = null;
            }
          };

          const pauseForUser = () => {
            clearResumeTimer();
            momentumTween?.kill();
            momentumTween = null;
            gsap.killTweensOf(e, "speed");
            e.speed = 0;
          };

          const scheduleResume = () => {
            clearResumeTimer();
            if (openAt !== null) return;
            resumeTimer = window.setTimeout(() => {
              resumeTimer = null;
              setSpeed(resumeSpeed(), 1.2);
            }, RESUME_AFTER_MS);
          };

          const nudgeOffset = (delta: number) => {
            pauseForUser();
            e.offset -= delta;
            render();
            scheduleResume();
          };

          // Eases the row to a stop over a known distance (power2.out starts at twice the
          // average speed), so callers can aim for where the row will end up.
          let stopTween: gsap.core.Tween | null = null;
          let stopTarget = 0;
          const runStopTween = safe((target: number, duration: number) => {
            stopTween = gsap.to(e, { pos: target, duration, ease: "power2.out" });
          });
          const stop = (duration: number) => {
            // Not isActive(): a tween created in this frame has not started yet.
            if (stopTween && stopTween.progress() < 1) return e.pos - stopTarget;
            gsap.killTweensOf(e, "speed");
            const distance = (pxPerSecond * e.speed * duration) / 2;
            e.speed = 0;
            if (distance > 0.5) {
              stopTarget = e.pos - distance;
              runStopTween(stopTarget, duration);
            }
            return distance;
          };

          const start = safe(() => {
            running = true;
            if (openAt !== null) return;
            gsap.to(e, {
              speed: resumeSpeed(),
              duration: 1.2,
              ease: "power2.inOut",
              overwrite: "auto",
            });
          });

          const vw = window.innerWidth;
          const onScreen = slices.filter((slice) => {
            const rect = slice.getBoundingClientRect();
            return rect.right > 0 && rect.left < vw;
          });
          if (revealedRef.current) {
            gsap.set(slices, { clipPath: "inset(0% 0% 0% 0%)" });
            start();
          } else {
            gsap.set(
              slices.filter((slice) => !onScreen.includes(slice)),
              { clipPath: "inset(0% 0% 0% 0%)" },
            );
            gsap
              .timeline({
                onComplete: () => {
                  revealedRef.current = true;
                  start();
                },
              })
              .fromTo(
                onScreen,
                { clipPath: "inset(0% 100% 0% 0%)" },
                {
                  clipPath: "inset(0% 0% 0% 0%)",
                  duration: 0.7,
                  ease: "power3.out",
                  stagger: { amount: 0.5 },
                },
                0,
              )
              .fromTo(
                onScreen.map((slice) => slice.querySelector("img")),
                { scale: 1.05 },
                { scale: 1, duration: 0.7, ease: "power3.out", stagger: { amount: 0.5 } },
                0,
              );
          }

          /** Shift the row so a slice ends up fully on screen once the target widths settle. */
          const keepOnScreen = (
            index: number,
            targets: number[],
            center = false,
            drift = 0,
          ) => {
            const rect = slices[index].getBoundingClientRect();
            let collapse = 0;
            for (let i = 0; i < index; i++) {
              collapse += slices[i].offsetWidth - targets[i];
            }
            // The row keeps drifting left while it eases to a stop, so aim for where the
            // slice will be once it has stopped.
            const left = rect.left - collapse - drift;
            const right = left + targets[index];
            const width = window.innerWidth;
            let shift = 0;
            if (center) {
              shift = (width - targets[index]) / 2 - left;
            } else {
              if (right > width - EDGE) shift = width - EDGE - right;
              if (left + shift < EDGE) shift = EDGE - left;
            }
            if (shift) {
              gsap.to(e, {
                offset: e.offset + shift,
                duration: OPEN_DURATION,
                ease: "power3.out",
                overwrite: "auto",
              });
            }
          };

          const layout = (index: number | null, drift = 0) => {
            const isDesktop = Boolean(context.conditions?.desktop);
            const openWidth = isDesktop
              ? OPEN_WIDTH
              : window.innerWidth - MOBILE_MARGIN * 2;
            const near = isDesktop ? NEIGHBOUR_WIDTH : e.baseWidth * 0.8;
            const targets = slices.map((_, i) => {
              if (index === null) return e.baseWidth;
              const distance = Math.abs(i - index);
              if (distance === 0) return openWidth;
              if (distance === 1) return near;
              return distance === 2 ? (near + e.baseWidth) / 2 : e.baseWidth;
            });
            if (index !== null) keepOnScreen(index, targets, !isDesktop, drift);
            slices.forEach((slice, i) => {
              const isOpen = i === index;
              gsap.to(slice, {
                width: targets[i],
                duration: OPEN_DURATION,
                ease: "power3.out",
                overwrite: "auto",
              });
              gsap.to(slice.querySelector("img"), {
                filter: isOpen
                  ? "grayscale(0) brightness(1)"
                  : "grayscale(1) brightness(0.55)",
                scale: isOpen ? 1.05 : 1,
                duration: OPEN_DURATION,
                ease: "power3.out",
                overwrite: "auto",
              });
            });
          };

          // Wrapping jumps the row by one set width, which is only invisible while every
          // slice has its base width. Freeze it while a slice is open or focused.
          const unwrap = () => {
            if (!e.wrap) return;
            const raw = e.pos + e.offset;
            e.offset += e.wrapX(raw) - raw;
            e.wrap = false;
          };
          let rewrapCall: gsap.core.Tween | null = null;
          const rewrap = safe((delay: number) => {
            rewrapCall?.kill();
            rewrapCall = gsap.delayedCall(delay, () => {
              if (openAt === null) e.wrap = true;
            });
          });

          const open = safe((index: number) => {
            unwrap();
            openAt = index;
            setOpenIndex(index);
            layout(index, stop(OPEN_DURATION));
          });

          const close = safe(() => {
            if (openAt === null) return;
            openAt = null;
            setOpenIndex(null);
            layout(null);
            setSpeed(resumeSpeed(), 0.9);
            rewrap(OPEN_DURATION + 0.05);
          });

          let suppressClick = false;
          const onTrackClick = (event: MouseEvent) => {
            const slice = (event.target as Element).closest<HTMLElement>("[data-slice]");
            if (!slice) return;
            if (suppressClick) {
              event.preventDefault();
              suppressClick = false;
              return;
            }
            const index = Number(slice.dataset.index);
            if (openAt === index) return;
            event.preventDefault();
            open(index);
          };

          const onDocumentClick = (event: MouseEvent) => {
            if (openAt === null) return;
            if ((event.target as Element).closest("[data-slice]")) return;
            close();
          };

          const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") close();
          };

          const onPointerEnter = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            e.hovering = true;
            if (openAt === null && resumeTimer === null && !momentumTween?.isActive()) {
              setSpeed(HOVER_SPEED, 0.6);
            }
          };

          const onPointerLeave = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            e.hovering = false;
            if (openAt === null && resumeTimer === null && !momentumTween?.isActive()) {
              setSpeed(1, 0.8);
            }
          };

          type DragState = {
            startX: number;
            startY: number;
            startOffset: number;
            moved: boolean;
            axis: "x" | "y" | null;
            lastX: number;
            lastT: number;
            velocity: number;
            pointerId: number;
            capturing: boolean;
          };

          let drag: DragState | null = null;

          const releaseCapture = () => {
            if (!drag?.capturing || !viewport) return;
            try {
              viewport.releasePointerCapture(drag.pointerId);
            } catch {
              // pointer already ended
            }
            drag.capturing = false;
          };

          const onPointerDown = (event: PointerEvent) => {
            if (openAt !== null) return;
            if (event.button !== 0) return;
            momentumTween?.kill();
            momentumTween = null;
            const now = performance.now();
            drag = {
              startX: event.clientX,
              startY: event.clientY,
              startOffset: e.offset,
              moved: false,
              axis: null,
              lastX: event.clientX,
              lastT: now,
              velocity: 0,
              pointerId: event.pointerId,
              capturing: false,
            };
          };

          const onPointerMove = (event: PointerEvent) => {
            if (!drag || event.pointerId !== drag.pointerId) return;
            const dx = event.clientX - drag.startX;
            const dy = event.clientY - drag.startY;

            if (drag.axis === null) {
              const adx = Math.abs(dx);
              const ady = Math.abs(dy);
              if (adx < CLICK_THRESHOLD && ady < CLICK_THRESHOLD) return;
              if (ady > adx) {
                drag = null;
                return;
              }
              drag.axis = "x";
              drag.moved = true;
              pauseForUser();
              try {
                viewport.setPointerCapture(event.pointerId);
                drag.capturing = true;
              } catch {
                // capture not supported
              }
            }

            if (drag.axis !== "x") return;

            const now = performance.now();
            const dt = now - drag.lastT;
            if (dt > 0) {
              drag.velocity = (event.clientX - drag.lastX) / dt;
            }
            drag.lastX = event.clientX;
            drag.lastT = now;

            e.offset = drag.startOffset + dx;
            render();
            if (drag.moved) event.preventDefault();
          };

          const onPointerEnd = (event: PointerEvent) => {
            if (!drag || event.pointerId !== drag.pointerId) return;
            const ended = drag;
            releaseCapture();

            if (ended.axis === "x" && ended.moved) {
              suppressClick = true;
              window.setTimeout(() => (suppressClick = false), 80);

              const isTouchLike =
                event.pointerType === "touch" || event.pointerType === "pen";
              if (isTouchLike && Math.abs(ended.velocity) > 0.25) {
                const travel = ended.velocity * MOMENTUM_FACTOR;
                pauseForUser();
                momentumTween = gsap.to(e, {
                  offset: e.offset + travel,
                  duration: Math.min(0.95, 0.35 + Math.abs(travel) / 1400),
                  ease: "power3.out",
                  onUpdate: render,
                  onComplete: () => {
                    momentumTween = null;
                    scheduleResume();
                  },
                });
              } else {
                scheduleResume();
              }
            }

            drag = null;
          };

          const onWheel = (event: WheelEvent) => {
            if (openAt !== null) return;

            let delta = event.deltaX;
            if (event.shiftKey && Math.abs(event.deltaY) > Math.abs(delta)) {
              delta = event.deltaY;
            } else if (Math.abs(event.deltaY) >= Math.abs(delta)) {
              delta = event.deltaY;
            }
            if (Math.abs(delta) < 0.01) return;

            event.preventDefault();
            nudgeOffset(delta);
          };

          const onFocusIn = (event: FocusEvent) => {
            const slice = (event.target as Element).closest<HTMLElement>("[data-slice]");
            if (!slice || openAt !== null) return;
            rewrapCall?.kill();
            unwrap();
            keepOnScreen(
              Number(slice.dataset.index),
              slices.map((s) => s.offsetWidth),
              false,
              stop(0.4),
            );
          };
          const onFocusOut = (event: FocusEvent) => {
            if (track.contains(event.relatedTarget as Node | null)) return;
            if (openAt !== null) return;
            setSpeed(resumeSpeed(), 0.8);
            rewrap(0);
          };

          track.addEventListener("click", onTrackClick);
          track.addEventListener("focusin", onFocusIn);
          track.addEventListener("focusout", onFocusOut);
          viewport.addEventListener("pointerenter", onPointerEnter);
          viewport.addEventListener("pointerleave", onPointerLeave);
          viewport.addEventListener("pointerdown", onPointerDown);
          viewport.addEventListener("pointermove", onPointerMove);
          viewport.addEventListener("pointerup", onPointerEnd);
          viewport.addEventListener("pointercancel", onPointerEnd);
          viewport.addEventListener("wheel", onWheel, { passive: false });
          document.addEventListener("click", onDocumentClick);
          window.addEventListener("keydown", onKeyDown);

          return () => {
            clearResumeTimer();
            momentumTween?.kill();
            gsap.ticker.remove(tick);
            gsap.set(track, { clearProps: "transform" });
            track.removeEventListener("click", onTrackClick);
            track.removeEventListener("focusin", onFocusIn);
            track.removeEventListener("focusout", onFocusOut);
            viewport.removeEventListener("pointerenter", onPointerEnter);
            viewport.removeEventListener("pointerleave", onPointerLeave);
            viewport.removeEventListener("pointerdown", onPointerDown);
            viewport.removeEventListener("pointermove", onPointerMove);
            viewport.removeEventListener("pointerup", onPointerEnd);
            viewport.removeEventListener("pointercancel", onPointerEnd);
            viewport.removeEventListener("wheel", onWheel);
            document.removeEventListener("click", onDocumentClick);
            window.removeEventListener("keydown", onKeyDown);
          };
        },
      );
    },
    { scope: rootRef, dependencies: [copies, count], revertOnUpdate: true },
  );

  return (
    <section
      ref={rootRef}
      aria-label={label}
      className="flex flex-col pt-10 pb-6 md:pt-16 md:pb-10"
    >
      <div
        ref={viewportRef}
        onPointerLeave={() => setHoverIndex(null)}
        className="touch-pan-y overflow-x-clip motion-reduce:overflow-x-auto"
      >
        <ul
          ref={trackRef}
          className="flex w-max gap-3 motion-reduce:px-4 md:motion-reduce:px-6"
        >
          {Array.from({ length: copies }, (_, copy) =>
            projects.map((project, i) => {
              const index = copy * count + i;
              // The second copy is the one in view, so it carries focus and screen reader text.
              const isCopy = copy !== (copies > 1 ? 1 : 0);
              return (
                <li
                  key={`${copy}-${project.slug}`}
                  data-slice
                  data-index={index}
                  data-open={openIndex === index || undefined}
                  aria-hidden={isCopy || undefined}
                  className="relative size-[220px] shrink-0 overflow-hidden [clip-path:inset(0_100%_0_0)] motion-reduce:[clip-path:none] md:size-[300px]"
                >
                  <Link
                    href={`/work/${project.slug}`}
                    tabIndex={isCopy ? -1 : undefined}
                    draggable={false}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setHoverIndex(i);
                    }}
                    className="relative block size-full outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
                  >
                    <Image
                      src={project.cover.src}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 460px, 350px"
                      loading="eager"
                      draggable={false}
                      className="object-cover [filter:grayscale(1)_brightness(0.55)] motion-reduce:hover:[filter:none]"
                    />
                    <span className="sr-only">
                      {project.title}, {project.client}
                    </span>
                  </Link>
                </li>
              );
            }),
          )}
        </ul>
      </div>

      <div className="mt-5 grid gap-x-6 gap-y-4 px-4 md:mt-6 md:grid-cols-4 md:px-6">
        <p className="self-end text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase">
          {label} {years}
        </p>
        <ActiveProject project={activeProject} />
      </div>
    </section>
  );
}

function ActiveProject({ project }: { project: Project | null }) {
  return (
    <div className="order-first min-h-[62px] md:order-none md:col-span-3 md:min-h-[86px]">
      {project && (
        <div key={project.slug}>
          <p className="overflow-hidden">
            <span className="block animate-roll-in pb-[0.08em] font-serif text-[36px] leading-[1.05] tracking-[-0.02em] lowercase motion-reduce:animate-none md:text-[56px]">
              {project.title}
            </span>
          </p>
          <p className="mt-1.5 flex animate-meta-in gap-4 text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase motion-reduce:animate-none">
            <span>{project.client}</span>
            <span>{project.year}</span>
          </p>
        </div>
      )}
    </div>
  );
}
