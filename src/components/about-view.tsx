"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useContact } from "@/components/contact-modal";
import { about } from "@/content/about";
import { gsap, useGSAP } from "@/lib/gsap";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

const clipHidden = "inset(100% 0% 0% 0%)";
const clipShown = "inset(0% 0% 0% 0%)";

export function AboutView() {
  const root = useRef<HTMLDivElement>(null);
  const { open } = useContact();

  useGSAP(
    () => {
      const rootEl = root.current;
      if (!rootEl) return;

      const mm = gsap.matchMedia();
      const lines = () =>
        gsap.utils.toArray<HTMLElement>("[data-about-line]", rootEl);

      mm.add(
        "(prefers-reduced-motion: no-preference) and (max-width: 767px)",
        () => {
          gsap.fromTo(
            lines(),
            { clipPath: clipHidden },
            {
              clipPath: clipShown,
              duration: 0.5,
              ease: "power3.out",
              stagger: 0.08,
            },
          );

          const photo = rootEl.querySelector<HTMLElement>("[data-about-photo]");
          if (!photo) return;
          gsap.fromTo(
            photo,
            { clipPath: clipHidden },
            {
              clipPath: clipShown,
              duration: 0.6,
              ease: "power3.out",
              scrollTrigger: { trigger: photo, start: "top 80%" },
            },
          );
        },
      );

      mm.add(
        "(prefers-reduced-motion: no-preference) and (min-width: 768px)",
        () => {
          const intro = gsap.timeline();
          intro.fromTo(
            lines(),
            { clipPath: clipHidden },
            {
              clipPath: clipShown,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.08,
            },
          );
          intro.from(
            gsap.utils.toArray<HTMLElement>("[data-about-body]", rootEl),
            { autoAlpha: 0, y: 16, duration: 0.5, ease: "power2.out" },
            ">",
          );

          const photo = rootEl.querySelector<HTMLElement>("[data-about-photo]");
          const img = rootEl.querySelector<HTMLElement>("[data-about-photo-img]");
          if (photo) {
            gsap.fromTo(
              photo,
              { clipPath: clipHidden },
              {
                clipPath: clipShown,
                duration: 0.8,
                ease: "power3.out",
                scrollTrigger: { trigger: photo, start: "top 80%" },
              },
            );
          }
          if (photo && img) {
            gsap.fromTo(
              img,
              { scale: 1.06 },
              {
                scale: 1,
                duration: 1,
                ease: "power3.out",
                scrollTrigger: { trigger: photo, start: "top 80%" },
              },
            );
          }

          const timeline = rootEl.querySelector<HTMLElement>(
            "[data-about-timeline]",
          );
          if (timeline) {
            gsap.from(gsap.utils.toArray<HTMLElement>("[data-about-year]", rootEl), {
              autoAlpha: 0,
              y: 16,
              duration: 0.5,
              stagger: 0.07,
              ease: "power2.out",
              scrollTrigger: { trigger: timeline, start: "top 80%" },
            });
          }

          const principles = rootEl.querySelector<HTMLElement>(
            "[data-about-principles]",
          );
          if (principles) {
            gsap.from(
              gsap.utils.toArray<HTMLElement>("[data-about-principle]", rootEl),
              {
                autoAlpha: 0,
                y: 16,
                duration: 0.5,
                stagger: 0.08,
                ease: "power2.out",
                scrollTrigger: { trigger: principles, start: "top 80%" },
              },
            );
          }
        },
      );

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <div ref={root} className="px-5 pb-20 md:px-6 md:pb-28">
      <header className="pt-12 md:pt-24">
        <p className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase">
          {about.label}
        </p>
        <h1 className="mt-6 max-w-[960px] text-balance font-serif text-[40px] leading-[1.1] tracking-[-0.02em] text-ink md:mt-8 md:text-[72px]">
          {about.headline.map((line) => (
            <span key={line} data-about-line className="block">
              {line}
            </span>
          ))}
        </h1>
        <div
          data-about-body
          className="mt-8 max-w-[680px] space-y-5 md:mt-10"
        >
          {about.paragraphs.map((paragraph) => (
            <p
              key={paragraph}
              className="font-serif text-[18px] leading-[1.4] text-pretty text-ink md:text-[22px]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </header>

      <figure
        data-about-photo
        className="relative mt-16 aspect-[4/5] w-full overflow-hidden md:mt-28 md:aspect-[3/2]"
      >
        <div data-about-photo-img className="absolute inset-0">
          <Image
            src={about.portrait.src}
            alt={about.portrait.alt}
            fill
            priority
            sizes="(min-width: 768px) 1232px, 350px"
            className="object-cover object-[center_62%]"
          />
        </div>
      </figure>

      <div className="mt-16 md:mt-28">
        <ol data-about-timeline>
          {about.timeline.map((row, index) => (
            <li
              key={row.years}
              data-about-year
              className={`grid gap-3 py-8 md:grid-cols-12 md:items-baseline md:gap-x-8 ${
                index > 0 ? "border-t border-muted/40" : ""
              }`}
            >
              <p className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase md:col-span-2">
                {row.years}
              </p>
              <div className="md:col-span-10">
                <p className="text-[18px] leading-[1.4] text-ink">{row.role}</p>
                <p className="mt-1 text-[18px] leading-[1.4] text-pretty text-muted">
                  {row.sentence}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <ol
          data-about-principles
          className="mt-10 border-t border-muted/40 md:mt-14"
        >
          {about.principles.map((item) => (
            <li
              key={item.index}
              data-about-principle
              className="grid gap-3 border-t border-muted/40 py-8 first:border-t-0 md:grid-cols-12 md:items-start md:gap-x-8"
            >
              <p className="text-[13px] leading-[1.1] tracking-[0.02em] text-accent md:col-span-2">
                {item.index}
              </p>
              <h2 className="text-balance font-serif text-[28px] leading-[1.15] tracking-[-0.02em] text-ink md:col-span-5 md:text-[32px]">
                {item.title}
              </h2>
              <p className="text-[18px] leading-[1.4] text-pretty text-muted md:col-span-5">
                {item.body}
              </p>
            </li>
          ))}
        </ol>

        <dl className="mt-10 border-t border-muted/40 md:mt-14">
          {about.facts.map((fact) => (
            <div
              key={fact.label}
              className="grid gap-3 border-t border-muted/40 py-8 first:border-t-0 md:grid-cols-12 md:items-baseline md:gap-x-8"
            >
              <dt className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase md:col-span-2">
                {fact.label}
              </dt>
              <dd className="text-[18px] leading-[1.4] text-pretty text-ink md:col-span-10">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="mt-16 border-t border-muted/40 pt-10 md:mt-28 md:pt-14">
        <div className="grid gap-6 md:grid-cols-12 md:items-end md:gap-8">
          <p className="text-balance font-serif text-[32px] leading-[1.15] tracking-[-0.02em] text-ink md:col-span-7 md:max-w-[11em] md:text-[40px]">
            {about.close.line}
          </p>
          <button
            type="button"
            onClick={open}
            aria-haspopup="dialog"
            className={`inline-flex min-h-11 items-center justify-self-start text-[15px] leading-[1.1] tracking-[0.02em] text-accent uppercase md:col-span-5 md:col-start-8 md:text-[16px] ${focusRing}`}
          >
            {about.close.write}
            <span aria-hidden="true">{"\u00A0→"}</span>
          </button>
        </div>
        <div className="grid md:grid-cols-12 md:gap-8">
          <Link
            href="/"
            className={`inline-flex min-h-11 items-center justify-self-start text-[15px] leading-[1.1] tracking-[0.02em] text-ink uppercase no-underline md:col-span-5 md:col-start-8 md:text-[16px] ${focusRing}`}
          >
            {about.close.seeWork}
          </Link>
        </div>
      </section>
    </div>
  );
}
