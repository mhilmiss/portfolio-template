"use client";

import {
  Children,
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
import { RollText } from "@/components/roll-text";
import { site } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { setMarqueesHeld } from "@/lib/marquee-hold";

const panelFocus =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A87A1F]";

const panelLabel =
  "text-[13px] leading-[1.1] tracking-[0.02em] text-bg/60 uppercase";

const rowArrow =
  "shrink-0 translate-x-0 text-[var(--accent-on-cream)] opacity-100 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-visible:translate-x-0 group-focus-visible:opacity-100 motion-reduce:transition-none max-md:translate-x-0 max-md:opacity-100 [@media(hover:hover)]:md:-translate-x-2 [@media(hover:hover)]:md:opacity-0 [@media(hover:hover)]:md:group-hover:translate-x-0 [@media(hover:hover)]:md:group-hover:opacity-100";

function tabbable(panel: HTMLElement) {
  return [...panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")].filter((el) => {
    if (el.getClientRects().length === 0) return false;
    const style = getComputedStyle(el);
    return style.visibility !== "hidden" && style.display !== "none";
  });
}

type Phase = "closed" | "open" | "closing";

function historyHasContact(state: unknown) {
  return (
    typeof state === "object" &&
    state !== null &&
    "contact" in state &&
    (state as { contact?: unknown }).contact === true
  );
}

type ContactContextValue = {
  open: () => void;
};

const ContactContext = createContext<ContactContextValue | null>(null);

/** Header CONTACT, used when the opener is not a focused element. */
let contactTrigger: HTMLButtonElement | null = null;
/** The control that opened the panel. Focus returns here on close. */
let contactReturn: HTMLElement | null = null;

export function ContactProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("closed");
  const phaseRef = useRef(phase);
  const historyPushed = useRef(false);
  const historyClosing = useRef(false);
  const held = phase !== "closed";

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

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
    if (phaseRef.current !== "closed") return;
    const active = document.activeElement;
    contactReturn =
      active instanceof HTMLElement && active !== document.body
        ? active
        : contactTrigger;
    if (!historyPushed.current) {
      window.history.pushState({ contact: true }, "");
      historyPushed.current = true;
    }
    setPhase("open");
  }, []);

  const requestClose = useCallback(() => {
    setPhase((current) => (current === "open" ? "closing" : current));
  }, []);

  const dismiss = useCallback(() => {
    if (phaseRef.current !== "open" || historyClosing.current) return;
    if (historyPushed.current && historyHasContact(window.history.state)) {
      historyClosing.current = true;
      window.history.back();
      return;
    }
    requestClose();
  }, [requestClose]);

  useEffect(() => {
    const onPop = () => {
      if (!historyPushed.current) return;
      // Back landed on our entry (something newer was above it). Leave it.
      if (historyHasContact(window.history.state)) return;
      historyPushed.current = false;
      historyClosing.current = false;
      requestClose();
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [requestClose]);

  const restoreFocus = useRef(false);

  const finishClose = useCallback(() => {
    restoreFocus.current = true;
    setPhase("closed");
  }, []);

  useEffect(() => {
    if (phase !== "closed" || !restoreFocus.current) return;
    restoreFocus.current = false;
    const target = contactReturn ?? contactTrigger;
    target?.focus();
  }, [phase]);

  const slots = Children.toArray(children);

  return (
    <ContactContext.Provider value={{ open }}>
      {slots.map((slot, index) => (
        <div
          key={index}
          inert={held ? true : undefined}
          className={index === slots.length - 1 ? "flex min-h-full flex-1 flex-col" : undefined}
        >
          {slot}
        </div>
      ))}
      {held ? (
        <ContactPanel phase={phase} onRequestClose={dismiss} onClosed={finishClose} />
      ) : null}
    </ContactContext.Provider>
  );
}

export function useContact() {
  const contact = useContext(ContactContext);
  if (!contact) {
    throw new Error("useContact must be used within ContactProvider");
  }
  return contact;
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
      className="group inline-flex min-h-11 shrink-0 items-center px-2 text-[13px] leading-[1.1] tracking-[0.02em] whitespace-nowrap text-accent uppercase focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#cc9933]"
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
      const items = tabbable(panel);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && panel.contains(active);
      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (target instanceof Node && panel.contains(target)) return;
      tabbable(panel)[0]?.focus();
    };

    window.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocusIn);
    };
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
    copiedTimer.current = window.setTimeout(() => setCopied(false), 1500);
  };

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-contact-panel
      className="fixed inset-0 z-[80] overflow-x-hidden overflow-y-auto bg-cream text-bg [--accent-on-cream:#A87A1F]"
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes contact-sep-blink{0%,100%{opacity:1}50%{opacity:.4}}
            [data-contact-panel] .contact-sep{animation:contact-sep-blink 2.4s ease-in-out infinite}
            @media (hover:none){
              [data-contact-panel] [data-row-arrow]{
                opacity:1 !important;
                transform:translateX(0) !important;
              }
            }
          `,
        }}
      />
      <div className="flex min-h-full flex-col px-4 py-4 md:px-6 md:py-6">
        <PanelCopyAnnounce copied={copied} text={site.contact.copied} />
        <div className="flex items-start justify-between gap-4">
          <PanelClock label={site.panelTimeLabel} timeZone={site.timeZone} />
          <button
            ref={closeRef}
            type="button"
            onClick={onRequestClose}
            className={`group flex items-center gap-3 text-[15px] uppercase leading-[1.1] tracking-[0.02em] ${panelFocus}`}
          >
            <RollText>{site.contact.close}</RollText>
            <span
              aria-hidden
              className="grid size-7 place-items-center rounded-full border border-[var(--accent-on-cream)]"
            >
              <span className="size-1 rounded-full bg-[var(--accent-on-cream)]" />
            </span>
          </button>
        </div>

        <div className="mt-16 md:mt-auto md:pt-24">
          <p className={panelLabel}>{site.contact.label}</p>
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
          {site.contact.links.map((link) => (
            <li key={link.label} data-row className="border-t border-muted/40">
              <div className="flex flex-col gap-2 py-4 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-6 md:py-5">
                <a
                  href={link.href}
                  {...(link.offSite
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  className={`group grid min-w-0 grid-cols-1 gap-2 md:grid-cols-[9rem_minmax(0,1fr)_auto] md:items-center md:gap-6 ${panelFocus}`}
                >
                  <span className={`${panelLabel} md:self-center`}>{link.label}</span>
                  <span className="flex min-w-0 items-center gap-3 font-serif text-[32px] leading-[1.1] tracking-[-0.02em] lowercase md:col-span-2 md:self-center">
                    <span className="min-w-0">
                      <span className="block min-w-0 break-words transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-2 group-focus-visible:translate-x-2 motion-reduce:transition-none">
                        {link.value}
                      </span>
                      {"cue" in link && link.cue ? (
                        <span className="contact-cue mt-1 block font-sans text-[13px] leading-[1.1] tracking-[0.02em] text-bg normal-case">
                          {link.cue}
                        </span>
                      ) : null}
                    </span>
                    <span aria-hidden data-row-arrow className={rowArrow}>
                      {link.arrow}
                    </span>
                  </span>
                </a>
                {link.copy ? (
                  <button
                    type="button"
                    onClick={() => copyEmail(link.value)}
                    className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center self-start px-2 text-[13px] leading-[1.1] tracking-[0.02em] uppercase transition-colors duration-300 hover:text-[var(--accent-on-cream)] focus-visible:text-[var(--accent-on-cream)] md:self-center md:justify-self-end ${panelFocus}`}
                  >
                    {copied ? site.contact.copied : site.contact.copy}
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return createPortal(panel, document.body);
}

function PanelCopyAnnounce({
  copied,
  text,
}: {
  copied: boolean;
  text: string;
}) {
  return (
    <span className="sr-only" aria-live="polite">
      {copied ? text : ""}
    </span>
  );
}

function PanelClock({ label, timeZone }: { label: string; timeZone: string }) {
  const time = usePanelClock(timeZone);
  const [hours, minutes] = (time ?? "00:00").split(":");

  return (
    <div>
      <p className={panelLabel}>{label}</p>
      <p className={`tabular-nums ${time ? "" : "opacity-0"}`}>
        {hours}
        <span className="contact-sep inline-block px-[0.35em] motion-reduce:animate-none motion-reduce:opacity-100">
          ·
        </span>
        {minutes}
      </p>
    </div>
  );
}

function usePanelClock(timeZone: string) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, []);
  void tick;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}
