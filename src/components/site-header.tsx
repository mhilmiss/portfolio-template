"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ContactButton } from "@/components/contact-modal";
import { RollText } from "@/components/roll-text";
import { site } from "@/content/site";

const focusRing =
  "outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent";

const navLink =
  "group inline-flex min-h-11 items-center px-2 text-[13px] leading-[1.1] tracking-[0.02em] text-ink uppercase no-underline transition-colors duration-200 hover:text-accent focus-visible:text-accent motion-reduce:transition-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#cc9933]";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const workCurrent = pathname === "/" || pathname.startsWith("/work");
  const aboutCurrent = pathname === "/about" || pathname.startsWith("/about/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-bg text-ink transition-colors duration-300 ${
        scrolled ? "border-muted/40" : "border-transparent"
      }`}
    >
      <div className="flex min-h-[72px] items-center justify-between gap-3 px-4 md:px-6">
        <Link href="/" className={`min-w-0 max-w-[10.5rem] md:max-w-[18rem] ${focusRing}`}>
          <Wordmark name={site.wordmark} />
          <span className="mt-0.5 hidden text-[13px] leading-[1.1] text-muted min-[390px]:block">
            {site.tagline}
          </span>
        </Link>

        <nav aria-label="Primary" className="flex shrink-0 items-center">
          <Link
            href="/"
            aria-current={workCurrent ? "page" : undefined}
            className={navLink}
          >
            <RollText>Work</RollText>
          </Link>
          <Link
            href="/about"
            prefetch
            aria-current={aboutCurrent ? "page" : undefined}
            className={navLink}
          >
            <RollText>About</RollText>
          </Link>
          <ContactButton />
        </nav>
      </div>
    </header>
  );
}

/** Stays at 22px, wraps inside the slot, and drops to 18px only if two lines still overflow. */
function Wordmark({ name }: { name: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState(22);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fit = () => {
      el.style.fontSize = "22px";
      const twoLines = 22 * 1.05 * 2 + 2;
      setSize(el.scrollHeight > twoLines ? 18 : 22);
    };

    fit();
    const observer = new ResizeObserver(fit);
    if (el.parentElement) observer.observe(el.parentElement);
    return () => observer.disconnect();
  }, [name]);

  return (
    <span
      ref={ref}
      style={{ fontSize: size }}
      className="block font-serif leading-[1.05] tracking-[-0.02em] lowercase wrap-break-word"
    >
      {name}
      <span className="text-accent">.</span>
    </span>
  );
}
