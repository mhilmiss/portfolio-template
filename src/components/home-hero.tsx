"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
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

const figure =
  "font-serif leading-none tracking-[-0.04em] text-ink tabular-nums [font-variant-numeric:lining-nums_tabular-nums]";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function letterStagger(count: number, start: number, duration: number) {
  if (count <= 1) return 0;
  const room = Math.max(0, 0.86 - start - duration);
  return Math.min(0.02, room / (count - 1));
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
  const [index, setIndex] = useState(initialIndex);
  const [announcement, setAnnouncement] = useState("");
  const [bgReady, setBgReady] = useState(false);
  const indexRef = useRef(initialIndex);
  const previous = useRef(initialIndex);
  const directionRef = useRef<1 | -1>(1);
  const animating = useRef(playIntro);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const count = slides.length;
  const active = slides[index] ?? slides[0];

  const go = useCallback(
    (nextIndex: number, direction: 1 | -1) => {
      if (animating.current || count === 0) return;
      const wrapped = (nextIndex + count) % count;
      if (wrapped === indexRef.current) return;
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

  useEffect(() => {
    const img = root.current?.querySelector<HTMLImageElement>("[data-hero-card] img");
    if (!img?.complete || img.naturalWidth === 0) return;
    const timer = window.setTimeout(() => setBgReady(true), 120);
    return () => window.clearTimeout(timer);
  }, [index]);

  useEffect(() => {
    const row = thumbRow.current;
    if (!row) return;
    const thumb = row.querySelector<HTMLElement>('[aria-current="true"]');
    if (!thumb) return;
    const left = thumb.offsetLeft - (row.clientWidth - thumb.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left) });
  }, [index]);

  useGSAP(
    () => {
      const rootEl = root.current;
      if (!rootEl || !active) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const cards = gsap.utils.toArray<HTMLElement>("[data-hero-card]", rootEl);
      const bgs = gsap.utils.toArray<HTMLElement>("[data-hero-bg]", rootEl);
      const letters = gsap.utils.toArray<HTMLElement>("[data-hero-letter]", rootEl);
      const flaps = gsap.utils.toArray<HTMLElement>("[data-flap]", rootEl);
      const from = previous.current;
      const to = index;
      const incoming = cards[to];
      const outgoing = cards[from];
      const bgIn = bgs[to];
      const bgOut = bgs[from];
      if (!incoming || !bgIn) return;

      const hideFlaps = () => {
        gsap.set(flaps, { autoAlpha: 0, rotateX: 0 });
        gsap.set(gsap.utils.toArray("[data-flap-shade]", rootEl), { opacity: 0 });
      };

      const settle = () => {
        gsap.set(cards, { autoAlpha: 0, clipPath: clipOpen, zIndex: 0 });
        gsap.set(incoming, { autoAlpha: 1, clipPath: clipOpen, zIndex: 1 });
        gsap.set(bgs, { autoAlpha: 0 });
        gsap.set(bgIn, { autoAlpha: 0.11 });
        gsap.set(letters, { y: 0, autoAlpha: 1 });
        hideFlaps();
        animating.current = false;
        previous.current = to;
      };

      const queueFlip = (timeline: gsap.core.Timeline, direction: 1 | -1) => {
        if (reduce || from === to) return;
        const down = rootEl.querySelector<HTMLElement>('[data-flap="down"]');
        const up = rootEl.querySelector<HTMLElement>('[data-flap="up"]');
        if (!down || !up) return;
        const oldLabel = pad(from + 1);
        rootEl.querySelectorAll<HTMLElement>("[data-flap-text]").forEach((node) => {
          node.textContent = oldLabel;
        });
        const shadeDown = down.querySelector("[data-flap-shade]");
        const shadeUp = up.querySelector("[data-flap-shade]");
        gsap.set([down, up], { autoAlpha: 1, rotateX: 0 });
        gsap.set([shadeDown, shadeUp], { opacity: 0 });
        const flap = direction === 1 ? down : up;
        const cover = direction === 1 ? up : down;
        const shade = direction === 1 ? shadeDown : shadeUp;
        timeline.to(
          flap,
          {
            rotateX: direction === 1 ? -180 : 180,
            transformPerspective: 400,
            duration: 0.48,
            ease: "power2.inOut",
          },
          0,
        );
        if (shade) {
          timeline.to(shade, { opacity: 0.42, duration: 0.22, ease: "power1.in" }, 0);
        }
        timeline.to(cover, { autoAlpha: 0, duration: 0.08, ease: "power1.in" }, 0.2);
      };

      const slug = new URLSearchParams(window.location.search).get("p");
      const urlMatchesSlide = Boolean(slug && slides[to]?.slug === slug);

      // Coming back, or loading /?p=, is already on this slide. A slide change
      // has from !== to, so PREV / NEXT still animate. The counter does not flip.
      if (urlMatchesSlide && from === to) {
        previous.current = to;
        settle();
        return () => {
          animating.current = false;
        };
      }

      if (reduce) {
        if (from === to) {
          settle();
          return;
        }
        gsap.set(cards, { autoAlpha: 0, clipPath: clipOpen });
        gsap.set(bgs, { autoAlpha: 0 });
        gsap.set(letters, { y: 0, autoAlpha: 1 });
        hideFlaps();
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
        if (!playIntro) {
          settle();
          return;
        }
        animating.current = true;
        gsap.set(cards, { autoAlpha: 0, clipPath: clipOpen });
        gsap.set(incoming, { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(bgs, { autoAlpha: 0 });
        gsap.set(letters, { y: 24, autoAlpha: 0 });
        hideFlaps();
        const stagger = letterStagger(letters.length, 0.32, 0.4);
        gsap
          .timeline({ onComplete: settle })
          .to(incoming, { clipPath: clipOpen, duration: 0.55, ease: "power3.out" })
          .to(bgIn, { autoAlpha: 0.11, duration: 0.55, ease: "power2.out" }, 0)
          .to(
            letters,
            { y: 0, autoAlpha: 1, duration: 0.4, stagger, ease: "power3.out" },
            0.32,
          );
        return;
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
    { scope: root, dependencies: [index, playIntro] },
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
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
      if (event.key === "ArrowRight") go(indexRef.current + 1, 1);
      else go(indexRef.current - 1, -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  if (!active) return null;

  const current = pad(index + 1);
  const total = pad(count);

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Selected work"
      className="relative flex h-[calc(100svh-72px)] flex-col bg-bg"
      onPointerDown={(event) => {
        if (event.pointerType === "mouse") return;
        touch.current = { x: event.clientX, y: event.clientY };
      }}
      onPointerUp={(event) => {
        const start = touch.current;
        touch.current = null;
        if (!start || event.pointerType === "mouse") return;
        const dx = event.clientX - start.x;
        const dy = event.clientY - start.y;
        if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;
        if (event.target instanceof Element && event.target.closest("button, [data-hero-thumbs]")) {
          return;
        }
        if (dx < 0) go(index + 1, 1);
        else go(index - 1, -1);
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

      <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-5 md:px-6">
        <div className="relative w-full max-w-[760px] md:w-[56vw]">
          <div
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${count}`}
            className="relative"
          >
            <Link href={`/work/${active.slug}`} className={`relative block ${focusRing}`}>
              <div className="relative z-0 aspect-[4/5] w-full max-h-[calc(100svh-72px-13.5rem)] overflow-hidden md:aspect-[16/10] md:max-h-none">
                {slides.map((slide, slideIndex) => (
                  <div
                    key={slide.slug}
                    data-hero-card
                    className={`absolute inset-0 ${slideIndex === index ? "" : "opacity-0"}`}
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
                      className="object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
                  </div>
                ))}
              </div>
              <h2
                data-hero-title
                className="absolute inset-x-0 bottom-[10%] z-20 text-balance text-center font-serif text-[clamp(48px,14vw,56px)] leading-[0.9] tracking-[-0.03em] text-ink lowercase md:inset-x-[-14vw] md:bottom-[-0.08em] md:text-[clamp(56px,15vw,210px)]"
              >
                <span className="sr-only">{active.title}</span>
                <span aria-hidden="true">
                  {active.title.split(" ").map((word, wordIndex, words) => (
                    <span
                      key={`${active.slug}-${wordIndex}`}
                      className="inline-block whitespace-nowrap"
                    >
                      {word.split("").map((char, charIndex) => (
                        <span
                          key={`${active.slug}-${wordIndex}-${charIndex}`}
                          data-hero-letter
                          className="inline-block"
                        >
                          {char}
                        </span>
                      ))}
                      {wordIndex < words.length - 1 ? (
                        <span data-hero-letter className="inline-block">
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
            className="mt-3 flex justify-end md:absolute md:top-0 md:left-full md:mt-0 md:ml-6"
          >
            <div className="relative h-[92px] w-[104px] md:h-[150px] md:w-[170px]">
              <span className="absolute bottom-0 left-0 z-0 h-px w-[138.9px] origin-left -rotate-[41.5deg] bg-accent md:w-[226.7px]" />
              <div className={`absolute top-0 left-0 z-10 h-[44px] [perspective:400px] md:h-[72px] ${figure}`}>
                <div
                  data-count-face
                  className="text-[44px] md:text-[72px]"
                >
                  {current}
                </div>
                <div
                  data-flap="down"
                  className="pointer-events-none absolute inset-x-0 top-0 h-1/2 overflow-hidden opacity-0 [backface-visibility:hidden]"
                  style={{ transformOrigin: "center bottom" }}
                >
                  <div data-flap-text className="h-[200%] text-[44px] md:text-[72px]">
                    {current}
                  </div>
                  <div data-flap-shade className="absolute inset-0 bg-bg opacity-0" />
                </div>
                <div
                  data-flap="up"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 overflow-hidden opacity-0 [backface-visibility:hidden]"
                  style={{ transformOrigin: "center top" }}
                >
                  <div
                    data-flap-text
                    className="h-[200%] -translate-y-1/2 text-[44px] md:text-[72px]"
                  >
                    {current}
                  </div>
                  <div data-flap-shade className="absolute inset-0 bg-bg opacity-0" />
                </div>
              </div>
              <span
                className={`absolute right-0 bottom-0 z-10 text-[44px] md:text-[72px] ${figure}`}
              >
                {total}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-30 flex shrink-0 items-center gap-2 px-5 pt-2 pb-4 md:gap-4 md:px-6 md:pb-6">
        <button
          type="button"
          aria-label="Previous project"
          onClick={() => go(index - 1, -1)}
          className={`inline-flex min-h-11 shrink-0 items-center justify-center px-1 text-[13px] leading-[1.1] tracking-[0.02em] whitespace-nowrap text-ink uppercase transition-colors duration-200 hover:text-accent focus-visible:text-accent motion-reduce:transition-none ${focusRing}`}
        >
          Prev
        </button>
        <div className="flex min-w-0 flex-1 justify-center">
          <div
            ref={thumbRow}
            data-hero-thumbs
            className="flex w-max max-w-full gap-1.5 overflow-x-auto pb-2 [scrollbar-width:none] md:gap-2 [&::-webkit-scrollbar]:hidden"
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
                  className={`flex shrink-0 flex-col ${focusRing}`}
                >
                  <span className="relative block h-14 w-11 md:h-20 md:w-16">
                    <Image
                      src={slide.src}
                      alt=""
                      fill
                      sizes="64px"
                      loading={selected ? "eager" : "lazy"}
                      fetchPriority="low"
                      className={`object-cover ${selected ? "" : "grayscale opacity-70"}`}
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
          onClick={() => go(index + 1, 1)}
          className={`inline-flex min-h-11 shrink-0 items-center justify-center px-1 text-[13px] leading-[1.1] tracking-[0.02em] whitespace-nowrap text-ink uppercase transition-colors duration-200 hover:text-accent focus-visible:text-accent motion-reduce:transition-none ${focusRing}`}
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
