"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { LocalTime } from "@/components/local-time";
import { RollText } from "@/components/roll-text";
import { site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { setMarqueesHeld } from "@/lib/marquee-hold";

const focusRing =
  "outline-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-accent";

type Phase = "closed" | "open" | "closing";

type ContactContextValue = {
  open: () => void;
};

const ContactContext = createContext<ContactContextValue | null>(null);

/** The header control that should receive focus again after the panel closes. */
let contactTrigger: HTMLButtonElement | null = null;

export function ContactProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("closed");
  const held = phase !== "closed";

  useEffect(() => {
    setMarqueesHeld(held);
    const root = document.documentElement;
    if (!held) return;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
      setMarqueesHeld(false);
    };
  }, [held]);

  const open = useCallback(() => {
    setPhase("open");
  }, []);

  const requestClose = useCallback(() => {
    setPhase((current) => (current === "open" ? "closing" : current));
  }, []);

  const finishClose = useCallback(() => {
    setPhase("closed");
    requestAnimationFrame(() => contactTrigger?.focus());
  }, []);

  return (
    <ContactContext.Provider value={{ open }}>
      <div inert={held ? true : undefined} className="flex min-h-full flex-1 flex-col">
        {children}
      </div>
      {held ? (
        <ContactPanel phase={phase} onRequestClose={requestClose} onClosed={finishClose} />
      ) : null}
    </ContactContext.Provider>
  );
}

export function ContactButton() {
  const contact = useContext(ContactContext);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const node = buttonRef.current;
    contactTrigger = node;
    return () => {
      if (contactTrigger === node) contactTrigger = null;
    };
  }, []);

  if (!contact) return null;

  return (
    <button
      type="button"
      ref={buttonRef}
      onClick={contact.open}
      aria-haspopup="dialog"
      className={`group inline-flex min-h-11 items-center px-2 text-[13px] leading-[1.1] tracking-[0.02em] text-accent uppercase ${focusRing}`}
    >
      <RollText>Contact</RollText>
    </button>
  );
}

function ContactPanel({
  phase,
  onRequestClose,
  onClosed,
}: {
  phase: Exclude<Phase, "closed">;
  onRequestClose: () => void;
  onClosed: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
    };
  }, []);

  useEffect(() => {
    if (phase === "open") closeRef.current?.focus();
  }, [phase]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (phase === "open") onRequestClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [
        ...panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !panel.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, onRequestClose]);

  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel) return;
      let alive = true;
      const done = () => {
        if (alive) onClosed();
      };
      const lines = panel.querySelectorAll<HTMLElement>("[data-line]");
      const rows = panel.querySelectorAll<HTMLElement>("[data-row]");
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(panel, { clipPath: "none" });
        if (phase === "open") {
          gsap.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: "none" });
        } else {
          gsap.to(panel, { autoAlpha: 0, duration: 0.15, ease: "none", onComplete: done });
        }
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (phase === "open") {
          gsap.set(panel, { clipPath: "inset(100% 0% 0% 0%)", autoAlpha: 1 });
          gsap.set(lines, { yPercent: 110 });
          gsap.set(rows, { y: 16, autoAlpha: 0 });
          gsap
            .timeline()
            .to(panel, {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.7,
              ease: "power3.inOut",
            })
            .to(
              lines,
              { yPercent: 0, duration: 0.55, stagger: 0.08, ease: "power3.out" },
              "-=0.28",
            )
            .to(
              rows,
              { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.06, ease: "power3.out" },
              "-=0.3",
            );
          return;
        }

        gsap
          .timeline({ onComplete: done })
          .to(rows, { y: 12, autoAlpha: 0, duration: 0.18, stagger: 0.02, ease: "power2.in" })
          .to(lines, { yPercent: 110, duration: 0.22, stagger: 0.03, ease: "power2.in" }, "<")
          .to(
            panel,
            { clipPath: "inset(100% 0% 0% 0%)", duration: 0.35, ease: "power3.in" },
            "-=0.08",
          );
      });

      return () => {
        alive = false;
      };
    },
    { scope: panelRef, dependencies: [phase, onClosed] },
  );

  const copyEmail = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-contact-panel
      className="fixed inset-0 z-[80] overflow-x-hidden overflow-y-auto bg-cream text-bg"
    >
      <div className="flex min-h-full flex-col px-4 py-4 md:px-6 md:py-6">
        <div className="flex items-start justify-between gap-4">
          <LocalTime
            label={site.timeLabel}
            timeZone={site.timeZone}
            labelClassName="text-[13px] leading-[1.1] tracking-[0.02em] text-bg/60 uppercase"
          />
          <button
            ref={closeRef}
            type="button"
            onClick={onRequestClose}
            className={`group flex items-center gap-3 text-[15px] uppercase leading-[1.1] tracking-[0.02em] ${focusRing}`}
          >
            <RollText>{site.contact.close}</RollText>
            <span aria-hidden className="grid size-7 place-items-center rounded-full border border-accent">
              <span className="size-1 rounded-full bg-accent" />
            </span>
          </button>
        </div>

        <div className="mt-16 md:mt-auto md:pt-24">
          <p className="text-[13px] leading-[1.1] tracking-[0.02em] text-bg/60 uppercase">
            {site.contact.label}
          </p>
          <h2
            id={titleId}
            className="mt-4 font-serif text-[44px] leading-[0.92] tracking-[-0.03em] lowercase md:text-[96px]"
          >
            {site.contact.headline.map((line) => (
              <span key={line} className="block overflow-hidden">
                <span data-line className="block">
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <p className="mt-6 max-w-[48ch] text-[16px] leading-[1.5] text-pretty md:max-w-[44rem] md:text-[18px]">
            {site.contact.note.replace("within a day.", "within\u00a0a\u00a0day.")}
          </p>
        </div>

        <ul className="mt-10 border-b border-muted/40 md:mt-16">
          {site.contact.links.map((link) => {
            const external = link.href.startsWith("http");
            return (
              <li key={link.label} data-row className="border-t border-muted/40">
                <div className="flex flex-col gap-2 py-4 md:grid md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-center md:gap-6 md:py-5">
                  <span className="text-[13px] leading-[1.1] tracking-[0.02em] text-bg/60 uppercase md:self-center">
                    {link.label}
                  </span>
                  <div
                    className={
                      link.copy
                        ? "flex items-center gap-4 md:contents"
                        : "min-w-0 md:contents"
                    }
                  >
                    <a
                      href={link.href}
                      {...(external
                        ? { target: "_blank", rel: "noopener noreferrer" }
                        : {})}
                      className={`group flex min-w-0 flex-1 items-center gap-3 font-serif text-[32px] leading-[1.1] tracking-[-0.02em] lowercase md:flex-none md:self-center ${focusRing}`}
                    >
                      <span className="min-w-0 break-words transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 group-focus-visible:translate-x-2 motion-reduce:transition-none">
                        {link.value}
                      </span>
                      <span
                        aria-hidden
                        className="shrink-0 -translate-x-2 text-accent opacity-0 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none"
                      >
                        →
                      </span>
                    </a>
                    {link.copy ? (
                      <button
                        type="button"
                        onClick={() => copyEmail(link.value)}
                        aria-live="polite"
                        className={`shrink-0 text-[13px] leading-[1.1] tracking-[0.02em] uppercase transition-colors duration-300 hover:text-accent focus-visible:text-accent md:self-center md:justify-self-end ${focusRing}`}
                      >
                        {copied ? site.contact.copied : site.contact.copy}
                      </button>
                    ) : null}
                  </div>
                  {!link.copy ? <span className="hidden md:block" /> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  return createPortal(panel, document.body);
}
