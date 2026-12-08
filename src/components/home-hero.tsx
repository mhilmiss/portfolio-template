"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { playHeroCaseTransition } from "@/lib/hero-case-transition";
import { gsap, useGSAP } from "@/lib/gsap";

export type HeroSlide = {
  slug: string;
  title: string;
  src: string;
  alt: string;
  isNew?: boolean;
};

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

const clipOpen = "inset(0% 0% 0% 0%)";

type Flip = { from: number; direction: 1 | -1; settled?: boolean };

function pad(value: number) {
  return String(value).padStart(2, "0");
}

/** Instrument Serif has no tabular figures, so each digit gets a fixed cell. */
function Digits({ label }: { label: string }) {
  return (
    <>
      {label.split("").map((digit, digitIndex) => (
        <span key={digitIndex} className="inline-block w-[0.43em] text-center">
          {digit}
        </span>
      ))}
    </>
  );
}

function FlipFace({
  part,
  label,
  flap = false,
}: {
  part: "top" | "bottom";
  label: string;
  flap?: boolean;
}) {
  const top = part === "top";
  return (
    <div
      data-flap={flap ? part : undefined}
      data-static={flap ? undefined : part}
      data-label={label}
      className={`absolute inset-x-0 h-1/2 bg-bg opacity-100 ${
        top ? "top-0 origin-bottom" : "bottom-0 origin-top"
      } ${flap ? "z-[1]" : "z-0"}`}
    >
      <div className="absolute inset-0 overflow-hidden bg-bg">
        <div className={`absolute inset-x-0 h-[200%] ${top ? "top-0" : "bottom-0"}`}>
          <div className="flex h-[1em] items-center justify-center">
            <Digits label={label} />
          </div>
        </div>
        {flap ? (
          <div
            data-flap-shade
            className="pointer-events-none absolute inset-0 bg-[#000] opacity-0"
          />
        ) : null}
      </div>
    </div>
  );
}

function letterStagger(count: number, start: number, duration: number) {
  if (count <= 1) return 0;
  const room = Math.max(0, 0.86 - start - duration);
  return Math.min(0.02, room / (count - 1));
}

// Fades only the edge that still has thumbs past it. No mask when the row fits.
function thumbMask(left: boolean, right: boolean) {
  if (!left && !right) return undefined;
  const start = left ? "transparent, #000 16px" : "#000";
  const end = right ? "#000 calc(100% - 16px), transparent" : "#000";
  const image = `linear-gradient(to right, ${start}, ${end})`;
  return { maskImage: image, WebkitMaskImage: image } as const;
}

// Start from the CSS size, then step down until the title fits the card.
// Runs before paint so the intro never shows the oversized size.
function fitHeroTitle(rootEl: HTMLElement) {
  const title = rootEl.querySelector<HTMLElement>("[data-hero-title]");
  const frame = rootEl.querySelector<HTMLElement>("[data-hero-frame]");
  if (!title || !frame) return;
  const floor = window.matchMedia("(min-width: 768px)").matches ? 48 : 32;
  title.style.fontSize = "";
  let size = Number.parseFloat(window.getComputedStyle(title).fontSize);
  const limit = frame.getBoundingClientRect().height * 0.75;
  if (!Number.isFinite(size) || limit <= 0 || title.clientWidth <= 0) return;
  const words = [...title.querySelectorAll<HTMLElement>('[aria-hidden="true"] > span')];
  for (let step = 0; step < 40; step += 1) {
    const tooTall = title.offsetHeight > limit + 0.5;
    words.forEach((word) => {
      word.style.whiteSpace = "nowrap";
      word.style.maxWidth = "none";
    });
    const tooWide = title.scrollWidth > title.clientWidth + 1;
    words.forEach((word) => {
      word.style.whiteSpace = "";
      word.style.maxWidth = "";
    });
    if (!tooTall && !tooWide) return;
    if (size <= floor + 0.25) return;
    size = Math.max(floor, size * 0.92);
    title.style.fontSize = `${size}px`;
  }
}

export function HomeHero({
  slides,
  initialIndex,
  playIntro,
}: {
  slides: HeroSlide[];
  initialIndex: number;
  playIntro: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const thumbRow = useRef<HTMLDivElement>(null);
  const suppressClick = useRef(false);
  const router = useRouter();
  const [index, setIndex] = useState(initialIndex);
  // First paint keeps the photo and title out. Released before the intro plays.
  const [holdIntro, setHoldIntro] = useState(playIntro);
  // A direct /?p= load keeps the title hidden until that slide's photo can paint.
  const [awaitPhoto, setAwaitPhoto] = useState(!playIntro);
  const [announcement, setAnnouncement] = useState("");
  const [bgReady, setBgReady] = useState(false);
  const [flip, setFlip] = useState<Flip | null>(null);
  const indexRef = useRef(initialIndex);
  const previous = useRef(initialIndex);
  const directionRef = useRef<1 | -1>(1);
  const animating = useRef(playIntro);
  const touch = useRef<{
    x: number;
    y: number;
    id: number;
    locked: boolean;
    ignore: boolean;
  } | null>(null);
  const count = slides.length;
  const active = slides[index] ?? slides[0];

  useLayoutEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("p");
    if (!slug) return;
    const found = slides.findIndex((slide) => slide.slug === slug);
    if (found < 0) {
      const url = new URL(window.location.href);
      url.searchParams.delete("p");
      const qs = url.searchParams.toString();
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}${qs ? `?${qs}` : ""}${url.hash}`,
      );
      return;
    }
    if (!animating.current) window.scrollTo(0, 0);
  }, [initialIndex, slides]);

  useLayoutEffect(() => {
    const rootEl = root.current;
    if (!rootEl) return;
    const frame = rootEl.querySelector<HTMLElement>("[data-hero-frame]");
    if (!frame) return;
    const fit = () => fitHeroTitle(rootEl);
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [index, active?.title]);

  const go = useCallback(
    (nextIndex: number, direction: 1 | -1) => {
      if (animating.current || count === 0) return;
      const wrapped = (nextIndex + count) % count;
      if (wrapped === indexRef.current) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setFlip(reduce ? null : { from: indexRef.current, direction });
      directionRef.current = direction;
      indexRef.current = wrapped;
      animating.current = true;
      setIndex(wrapped);
      setAnnouncement(slides[wrapped].title);
      const url = new URL(window.location.href);
      url.searchParams.set("p", slides[wrapped].slug);
      window.history.replaceState(
        window.history.state,
        "",
        `${url.pathname}?${url.searchParams.toString()}`,
      );
    },
    [count, slides],
  );

  const step = useCallback(
    (direction: 1 | -1) => go(indexRef.current + direction, direction),
    [go],
  );

  useEffect(() => {
    const img = root.current?.querySelector<HTMLImageElement>("[data-hero-card] img");
    if (!img?.complete || img.naturalWidth === 0) return;
    const timer = window.setTimeout(() => setBgReady(true), 120);
    return () => window.clearTimeout(timer);
  }, [index]);

  const thumbReady = useRef(false);
  const [thumbFade, setThumbFade] = useState({ left: false, right: false });

  useEffect(() => {
    const row = thumbRow.current;
    if (!row) return;
    const thumb = row.querySelector<HTMLElement>('[aria-current="true"]');
    if (!thumb) return;
    const behavior = thumbReady.current ? "smooth" : "auto";
    thumbReady.current = true;
    const pageX = window.scrollX;
    const pageY = window.scrollY;
    thumb.scrollIntoView({ inline: "center", block: "nearest", behavior });
    if (window.scrollX !== pageX || window.scrollY !== pageY) window.scrollTo(pageX, pageY);
  }, [index]);

  useEffect(() => {
    const row = thumbRow.current;
    if (!row) return;
    const update = () => {
      const next = {
        left: row.scrollLeft > 1,
        right: row.scrollLeft < row.scrollWidth - row.clientWidth - 1,
      };
      setThumbFade((current) =>
        current.left === next.left && current.right === next.right ? current : next,
      );
    };
    update();
    row.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(row);
    const onWheel = (event: WheelEvent) => {
      if (row.scrollWidth <= row.clientWidth + 1) return;
      // Trackpad and shift-wheel already move overflow-x. A vertical wheel does not.
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.deltaY === 0) return;
      const max = row.scrollWidth - row.clientWidth;
      const next = Math.min(max, Math.max(0, row.scrollLeft + event.deltaY));
      if (next === row.scrollLeft) return;
      event.preventDefault();
      row.scrollLeft = next;
    };
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      row.removeEventListener("scroll", update);
      row.removeEventListener("wheel", onWheel);
      observer.disconnect();
    };
  }, [slides.length, index]);

  useGSAP(
    () => {
      const rootEl = root.current;
      if (!rootEl || !active) return;

      // The query is the source of truth. A restored hero can still be on
      // another slide; PREV / NEXT set animating first, so they are left alone.
      const liveSlug = new URLSearchParams(window.location.search).get("p");
      if (liveSlug) {
        const found = slides.findIndex((slide) => slide.slug === liveSlug);
        if (found < 0) {
          const url = new URL(window.location.href);
          url.searchParams.delete("p");
          const qs = url.searchParams.toString();
          window.history.replaceState(
            window.history.state,
            "",
            `${url.pathname}${qs ? `?${qs}` : ""}${url.hash}`,
          );
        } else if (!animating.current && found !== index) {
          previous.current = found;
          indexRef.current = found;
          setHoldIntro(false);
          setAwaitPhoto(true);
          setFlip(null);
          setIndex(found);
          window.scrollTo(0, 0);
          return;
        } else if (!animating.current && previous.current !== found) {
          previous.current = found;
          indexRef.current = found;
        }
      }

      fitHeroTitle(rootEl);

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const cards = gsap.utils.toArray<HTMLElement>("[data-hero-card]", rootEl);
      const bgs = gsap.utils.toArray<HTMLElement>("[data-hero-bg]", rootEl);
      const letters = gsap.utils.toArray<HTMLElement>("[data-hero-letter]", rootEl);
      const from = previous.current;
      const to = index;
      const incoming = cards[to];
      const outgoing = cards[from];
      const bgIn = bgs[to];
      const bgOut = bgs[from];
      if (!incoming || !bgIn) return;

      const settle = () => {
        gsap.set(cards, { autoAlpha: 0, clipPath: clipOpen, zIndex: 0 });
        gsap.set(incoming, { autoAlpha: 1, clipPath: clipOpen, zIndex: 1 });
        gsap.set(bgs, { autoAlpha: 0 });
        gsap.set(bgIn, { autoAlpha: 0.11 });
        gsap.set(letters, { y: 0, autoAlpha: 1 });
        gsap.set(rootEl.querySelectorAll("[data-static]"), { visibility: "visible" });
        animating.current = false;
        previous.current = to;
        setFlip(null);
      };

      // A skipped intro must not paint the title on empty ink. Hold the letters
      // until this slide's photo can paint, then show them together.
      const revealWhenReady = () => {
        const img = incoming.querySelector("img");
        let cancelled = false;
        const show = () => {
          if (cancelled) return;
          setAwaitPhoto(false);
          settle();
        };
        if (!img || (img.complete && img.naturalWidth > 0)) {
          show();
          return () => {
            cancelled = true;
          };
        }
        gsap.set(letters, { autoAlpha: 0 });
        img.addEventListener("load", show);
        img.addEventListener("error", show);
        return () => {
          cancelled = true;
          img.removeEventListener("load", show);
          img.removeEventListener("error", show);
        };
      };

      // NEXT: the old top flap folds 0 → -90, then the new bottom flap falls
      // 90 → 0. PREV mirrors it. Each face keeps its label for the whole fold.
      const queueFlip = (timeline: gsap.core.Timeline, direction: 1 | -1) => {
        if (reduce || from === to) return;
        const top = rootEl.querySelector<HTMLElement>('[data-flap="top"]');
        const bottom = rootEl.querySelector<HTMLElement>('[data-flap="bottom"]');
        if (!top || !bottom) return;
        const front = direction === 1 ? top : bottom;
        const back = direction === 1 ? bottom : top;
        const frontShade = front.querySelector("[data-flap-shade]");
        const backShade = back.querySelector("[data-flap-shade]");
        const frontStatic = rootEl.querySelector<HTMLElement>(
          direction === 1 ? '[data-static="top"]' : '[data-static="bottom"]',
        );
        const backStatic = rootEl.querySelector<HTMLElement>(
          direction === 1 ? '[data-static="bottom"]' : '[data-static="top"]',
        );
        const fold = direction === 1 ? -90 : 90;
        gsap.set(rootEl.querySelectorAll("[data-static]"), { zIndex: 0, visibility: "visible" });
        gsap.set(front, { rotateX: 0, zIndex: 3, opacity: 1 });
        gsap.set(back, { rotateX: -fold, zIndex: 2, opacity: 1 });
        gsap.set(frontShade, { opacity: 0 });
        gsap.set(backShade, { opacity: 0.35 });
        if (frontStatic) gsap.set(frontStatic, { visibility: "hidden" });
        timeline
          .to(front, { rotateX: fold, duration: 0.28, ease: "power2.in" }, 0)
          .to(frontShade, { opacity: 0.35, duration: 0.28, ease: "power2.in" }, 0)
          .set(frontStatic, { visibility: "visible" }, 0.28)
          .set(backStatic, { visibility: "hidden" }, 0.28)
          .to(back, { rotateX: 0, duration: 0.27, ease: "back.out(1.2)" }, 0.28)
          .to(backShade, { opacity: 0, duration: 0.27, ease: "power2.out" }, 0.28)
          .call(
            () => {
              setFlip((currentFlip) =>
                currentFlip ? { ...currentFlip, settled: true } : currentFlip,
              );
            },
            undefined,
            0.55,
          );
      };

      if (
        playIntro &&
        from === to &&
        performance.getEntriesByName("hero-mount").length === 0
      ) {
        performance.mark("hero-mount");
      }
      // The server paint is still holding the photo and title. The next pass plays the intro.
      if (playIntro && holdIntro && from === to) {
        setHoldIntro(false);
        return;
      }

      const slug = new URLSearchParams(window.location.search).get("p");
      const urlMatchesSlide = Boolean(slug && slides[to]?.slug === slug);

      // Coming back, or loading /?p=, is already on this slide. A slide change
      // has from !== to, so PREV / NEXT still animate. The counter does not flip.
      if (urlMatchesSlide && from === to) {
        previous.current = to;
        return revealWhenReady();
      }

      if (reduce) {
        if (from === to) {
          if (!playIntro) return revealWhenReady();
          if (performance.getEntriesByName("hero-wipe").length === 0) {
            performance.mark("hero-wipe");
          }
          gsap.set(cards, { autoAlpha: 0, clipPath: clipOpen });
          gsap.set(incoming, { autoAlpha: 0, clipPath: clipOpen });
          gsap.set(bgs, { autoAlpha: 0 });
          gsap.set(letters, { y: 0, autoAlpha: 0 });
          gsap.to(incoming, { autoAlpha: 1, duration: 0.2, ease: "power1.out" });
          gsap.to(bgIn, { autoAlpha: 0.11, duration: 0.2, ease: "power1.out" });
          gsap.to(letters, {
            autoAlpha: 1,
            duration: 0.2,
            ease: "power1.out",
            onComplete: settle,
          });
          return;
        }
        gsap.set(cards, { autoAlpha: 0, clipPath: clipOpen });
        gsap.set(bgs, { autoAlpha: 0 });
        gsap.set(letters, { y: 0, autoAlpha: 1 });
        gsap.fromTo(
          incoming,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.35, ease: "power1.out" },
        );
        gsap.fromTo(
          bgIn,
          { autoAlpha: 0 },
          {
            autoAlpha: 0.11,
            duration: 0.35,
            ease: "power1.out",
            onComplete: settle,
          },
        );
        return;
      }

      if (from === to) {
        if (!playIntro) return revealWhenReady();
        animating.current = true;
        gsap.set(cards, { autoAlpha: 0, clipPath: clipOpen });
        gsap.set(incoming, { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(bgs, { autoAlpha: 0 });
        gsap.set(letters, { y: 24, autoAlpha: 0 });
        const stagger = letterStagger(letters.length, 0.32, 0.4);
        const img = incoming.querySelector("img");
        let timeout = 0;
        let started = false;
        let titled = false;
        const addTitle = (timeline: gsap.core.Timeline) => {
          if (titled) return;
          titled = true;
          const tween = {
            y: 0,
            autoAlpha: 1,
            duration: 0.4,
            stagger,
            ease: "power3.out",
          };
          if (timeline.progress() < 1) {
            timeline.to(letters, tween, Math.max(0.32, timeline.time()));
          } else {
            gsap.to(letters, { ...tween, onComplete: settle });
          }
        };
        let onTitle: (() => void) | null = null;
        const begin = () => {
          if (started) return;
          started = true;
          window.clearTimeout(timeout);
          img?.removeEventListener("load", begin);
          if (performance.getEntriesByName("hero-wipe").length === 0) {
            performance.mark("hero-wipe");
          }
          const timeline = gsap.timeline({
            onComplete: () => {
              if (titled) settle();
              else animating.current = false;
            },
          });
          timeline
            .to(incoming, { clipPath: clipOpen, duration: 0.55, ease: "power3.out" })
            .to(bgIn, { autoAlpha: 0.11, duration: 0.55, ease: "power2.out" }, 0);
          if (!img || (img.complete && img.naturalWidth > 0)) addTitle(timeline);
          else {
            onTitle = () => addTitle(timeline);
            img.addEventListener("load", onTitle, { once: true });
            img.addEventListener("error", onTitle, { once: true });
          }
        };
        if (img && img.complete && img.naturalWidth > 0) begin();
        else {
          timeout = window.setTimeout(begin, 300);
          img?.addEventListener("load", begin, { once: true });
        }
        return () => {
          window.clearTimeout(timeout);
          img?.removeEventListener("load", begin);
          if (onTitle && img) {
            img.removeEventListener("load", onTitle);
            img.removeEventListener("error", onTitle);
          }
          animating.current = false;
        };
      }

      const hidden = directionRef.current === 1 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
      animating.current = true;
      gsap.set(bgs, { autoAlpha: 0 });
      if (bgOut) gsap.set(bgOut, { autoAlpha: 0.11 });
      gsap.set(bgIn, { autoAlpha: 0 });
      gsap.set(incoming, { autoAlpha: 1, clipPath: hidden, zIndex: 2 });
      if (outgoing) gsap.set(outgoing, { autoAlpha: 1, zIndex: 1 });
      gsap.set(letters, { y: 24, autoAlpha: 0 });
      const stagger = letterStagger(letters.length, 0.18, 0.38);
      const timeline = gsap.timeline({ onComplete: settle });
      timeline
        .to(incoming, { clipPath: clipOpen, duration: 0.55, ease: "power3.out" }, 0)
        .to(bgOut ?? bgIn, { autoAlpha: 0, duration: 0.5, ease: "power2.out" }, 0)
        .to(bgIn, { autoAlpha: 0.11, duration: 0.5, ease: "power2.out" }, 0)
        .to(
          letters,
          { y: 0, autoAlpha: 1, duration: 0.38, stagger, ease: "power3.out" },
          0.18,
        );
      queueFlip(timeline, directionRef.current);
      return () => {
        animating.current = false;
      };
    },
    { scope: root, dependencies: [index, playIntro, holdIntro] },
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const hero = root.current;
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const onScreen = rect.bottom > 80 && rect.top < window.innerHeight - 40;
      if (!onScreen) return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || target.isContentEditable) return;
      }
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  if (!active) return null;

  const current = pad(index + 1);
  const total = pad(count);
  const old = flip ? pad(flip.from + 1) : current;
  const nextward = flip?.direction !== -1;
  const settled = Boolean(flip?.settled);
  const staticTop = !flip || settled || nextward ? current : old;
  const staticBottom = !flip || settled || !nextward ? current : old;
  const topFlap = flip ? (nextward ? old : current) : current;
  const bottomFlap = flip ? (nextward ? current : old) : current;
  const controlText =
    "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center px-1 text-[13px] leading-[1.1] tracking-[0.02em] whitespace-nowrap text-ink uppercase transition-colors duration-200 hover:text-accent focus-visible:text-accent motion-reduce:transition-none";

  return (
    <section
      ref={root}
      data-hero-intro={holdIntro ? "" : undefined}
      aria-roledescription="carousel"
      aria-label="Selected work"
      className="relative flex h-[calc(100svh-72px)] flex-col bg-bg touch-pan-y overscroll-x-none"
      onPointerDown={(event) => {
        if (event.pointerType === "mouse") return;
        const target = event.target;
        touch.current = {
          x: event.clientX,
          y: event.clientY,
          id: event.pointerId,
          locked: false,
          ignore:
            target instanceof Element &&
            Boolean(target.closest("button, [data-hero-thumbs]")),
        };
      }}
      onPointerMove={(event) => {
        const start = touch.current;
        if (!start || start.ignore || event.pointerId !== start.id) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (!start.locked) {
          if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
          start.locked = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        event.preventDefault();
      }}
      onPointerUp={(event) => {
        const start = touch.current;
        touch.current = null;
        if (!start || start.ignore || event.pointerType === "mouse") return;
        if (event.pointerId !== start.id) return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (start.locked || (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy))) {
          suppressClick.current = true;
        }
        if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;
        step(dx < 0 ? 1 : -1);
      }}
      onPointerCancel={() => {
        touch.current = null;
      }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {slides.map((slide, slideIndex) => (
          <div
            key={slide.slug}
            data-hero-bg
            className={`absolute inset-0 ${slideIndex === index ? "opacity-[0.11]" : "opacity-0"}`}
          >
            {bgReady ? (
              <Image
                src={slide.src}
                alt=""
                width={64}
                height={64}
                sizes="64px"
                loading="lazy"
                fetchPriority="low"
                  className="absolute top-1/2 left-1/2 h-16 w-16 max-w-none -translate-x-1/2 -translate-y-1/2 object-cover grayscale blur-xl"
              />
            ) : null}
          </div>
        ))}
      </div>

      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-5 md:static md:z-auto md:px-6">
        <div className="relative w-full max-w-[760px] md:static md:w-[56vw]">
          <div
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            className="relative z-10"
          >
            <Link
              href={`/work/${active.slug}`}
              prefetch
              className={`group/card relative block ${focusRing}`}
              onClick={(event) => {
                if (suppressClick.current) {
                  suppressClick.current = false;
                  event.preventDefault();
                  return;
                }
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
                  return;
                }
                const frame = event.currentTarget.querySelector<HTMLElement>("[data-hero-frame]");
                const image = frame?.querySelector<HTMLImageElement>(
                  "[data-hero-card]:not(.opacity-0) img",
                );
                const titleEl = event.currentTarget.querySelector<HTMLElement>("[data-hero-title]");
                if (!frame || !image || !titleEl) return;
                event.preventDefault();
                playHeroCaseTransition({
                  title: active.title,
                  frame,
                  image,
                  titleEl,
                  navigate: () => router.push(`/work/${active.slug}`),
                });
              }}
            >
              <div
                data-hero-frame
                className="relative z-0 aspect-[4/5] w-full max-h-[calc(100svh-72px-13.5rem)] overflow-hidden md:aspect-[16/10] md:max-h-none"
              >
                {slides.map((slide, slideIndex) => (
                  <div
                    key={slide.slug}
                    data-hero-card
                    className={`absolute inset-0 ${slideIndex === index ? "" : "opacity-0"}${holdIntro ? " [clip-path:inset(0%_100%_0%_0%)]" : ""}`}
                    aria-hidden={slideIndex !== index}
                  >
                    <Image
                      src={slide.src}
                      alt={slideIndex === index ? slide.alt : ""}
                      fill
                      sizes="(min-width: 768px) 760px, calc(100vw - 40px)"
                      priority={slideIndex === index}
                      fetchPriority={slideIndex === index ? "high" : "auto"}
                      loading={slideIndex === index ? "eager" : "lazy"}
                      onLoad={
                        slideIndex === index
                          ? () => {
                              window.setTimeout(() => setBgReady(true), 120);
                            }
                          : undefined
                      }
                      className="object-cover transition-transform duration-400 ease-out motion-safe:group-hover/card:scale-[1.03] motion-reduce:transition-none"
                    />
                    <div className="absolute inset-0 bg-[color-mix(in_srgb,var(--bg)_30%,transparent)]" />
                    <div className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--bg)_75%,transparent)_0%,color-mix(in_srgb,var(--bg)_40%,transparent)_50%,color-mix(in_srgb,var(--bg)_12%,transparent)_72%,transparent_88%)]" />
                  </div>
                ))}
              </div>
              <h2
                data-hero-title
                className="absolute inset-x-0 bottom-[10%] z-20 text-balance text-center font-serif text-[clamp(48px,14vw,56px)] leading-[0.9] tracking-[-0.03em] text-ink lowercase hyphens-manual wrap-normal [word-break:normal] [text-shadow:0_0_0.5em_color-mix(in_srgb,var(--bg)_55%,transparent),0_0_0.12em_color-mix(in_srgb,var(--bg)_40%,transparent)] md:inset-x-[-14vw] md:bottom-[-0.25em] md:text-[clamp(56px,15vw,210px)]"
              >
                <span className="sr-only">{active.title}</span>
                <span aria-hidden="true">
                  {active.title.split(" ").map((word, wordIndex, words) => (
                    <span
                      key={`${active.slug}-${wordIndex}`}
                      className="inline-block max-w-full hyphens-manual wrap-normal [word-break:normal]"
                    >
                      {word.split("").map((char, charIndex) => (
                        <span
                          key={`${active.slug}-${wordIndex}-${charIndex}`}
                          data-hero-letter
                          className={`inline-block${holdIntro || awaitPhoto ? " invisible" : ""}`}
                        >
                          {char}
                        </span>
                      ))}
                      {wordIndex < words.length - 1 ? (
                        <span data-hero-letter className={`inline-block${holdIntro || awaitPhoto ? " invisible" : ""}`}>
                          {"\u00A0"}
                        </span>
                      ) : null}
                    </span>
                  ))}
                </span>
              </h2>
            </Link>
          </div>

          <div
            aria-hidden="true"
            className="mt-3 flex justify-end md:absolute md:top-[-6px] md:right-8 md:z-[60] md:mt-0"
          >
            {/* Square % in em so it scales with the digits. Desktop type is 28px,
                so the box, card, and slash thickness shrink with it. */}
            <div
              data-count={current}
              className="relative size-[2.209em] font-serif text-[32px] leading-none text-ink md:text-[28px]"
            >
              <svg
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full overflow-visible text-accent"
              >
                <line
                  x1="0"
                  y1="100"
                  x2="100"
                  y2="0"
                  stroke="currentColor"
                  vectorEffect="non-scaling-stroke"
                  className="[stroke-width:0.04em] md:hidden"
                />
                <line
                  x1="25"
                  y1="75"
                  x2="75"
                  y2="25"
                  stroke="currentColor"
                  vectorEffect="non-scaling-stroke"
                  className="hidden [stroke-width:0.04em] md:block"
                />
              </svg>
              <div
                data-flip
                className="absolute top-0 left-0 h-[1em] w-[1.11em] [perspective:600px]"
              >
                <FlipFace part="top" label={staticTop} />
                <FlipFace part="bottom" label={staticBottom} />
                <FlipFace part="top" label={topFlap} flap />
                <FlipFace part="bottom" label={bottomFlap} flap />
                <span className="pointer-events-none absolute inset-x-0 top-[calc(50%-0.5px)] z-10 h-px bg-[color-mix(in_srgb,var(--ink)_8%,transparent)]" />
              </div>
              <span
                data-count-total
                className="absolute right-[0.19em] bottom-[0.06em] flex h-[1em] items-center"
              >
                <Digits label={total} />
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-30 flex shrink-0 items-center gap-2 px-5 pt-2 pb-4 md:gap-4 md:px-6 md:pb-6">
        <button
          type="button"
          aria-label="Previous project"
          onClick={() => step(-1)}
          className={`${controlText} ${focusRing}`}
        >
          Prev
        </button>
        <div className="flex min-w-0 flex-1 justify-center">
          <div
            ref={thumbRow}
            data-hero-thumbs
            style={thumbMask(thumbFade.left, thumbFade.right)}
            className="flex w-max min-w-0 max-w-[calc(100%-176px)] snap-x snap-mandatory gap-1.5 overflow-x-auto px-1 pt-1 pb-2 [scrollbar-width:none] max-md:max-w-full md:gap-2 [&::-webkit-scrollbar]:hidden"
          >
            {slides.map((slide, slideIndex) => {
              const selected = slideIndex === index;
              return (
                <button
                  key={slide.slug}
                  type="button"
                  aria-label={slide.title}
                  aria-current={selected ? "true" : undefined}
                  onClick={() => go(slideIndex, slideIndex > index ? 1 : -1)}
                  className="group flex shrink-0 snap-center cursor-pointer flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="relative block h-14 w-11 md:h-20 md:w-16">
                    <Image
                      src={slide.src}
                      alt=""
                      fill
                      sizes="64px"
                      loading={selected ? "eager" : "lazy"}
                      fetchPriority="low"
                      className={`object-cover transition-[filter,opacity] duration-200 ease-out motion-reduce:transition-none ${
                        selected
                          ? ""
                          : "opacity-70 grayscale group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0"
                      }`}
                    />
                    {slide.isNew ? (
                      <span className="absolute top-0.5 left-0.5 text-[10px] leading-none tracking-[0.04em] text-accent uppercase">
                        New
                      </span>
                    ) : null}
                  </span>
                  <span
                    className={`mt-1 h-0.5 w-full ${selected ? "bg-accent" : "bg-transparent"}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
        <button
          type="button"
          aria-label="Next project"
          onClick={() => step(1)}
          className={`${controlText} ${focusRing}`}
        >
          Next
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </section>
  );
}
