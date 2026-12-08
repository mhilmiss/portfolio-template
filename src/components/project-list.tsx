"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type ProjectListItem = {
  slug: string;
  title: string;
  year: number;
  /** First service. The project records have no separate type field. */
  type: string;
  image: string;
};

const focusRing =
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-[#cc9933] max-md:focus-visible:outline-offset-[-2px] md:focus-visible:outline-offset-4";

/** The sliding cream fill is a desktop hover. Touch and narrow screens keep the row still. */
function fillEnabled() {
  return window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)").matches;
}

const hairline = "border-[color-mix(in_srgb,var(--ink)_24%,transparent)]";

/**
 * One cream window follows the active row and clips an ink copy of the list,
 * so the fill glides between rows instead of each background fading on its own.
 */
export function ProjectList({ projects }: { projects: ProjectListItem[] }) {
  const rowsRef = useRef<HTMLDivElement>(null);
  const hoverRef = useRef<number | null>(null);
  const focusRef = useRef<number | null>(null);
  const shownRef = useRef(false);
  const [active, setActive] = useState<number | null>(null);
  const [box, setBox] = useState({ top: 0, height: 0 });
  const [slide, setSlide] = useState(false);

  const clearFill = () => {
    if (!shownRef.current) return;
    shownRef.current = false;
    setSlide(false);
    setActive(null);
  };

  const sync = (index: number | null) => {
    if (index === null || !fillEnabled()) {
      clearFill();
      return;
    }
    const row = rowsRef.current?.querySelectorAll<HTMLElement>("[data-project-row]")[index];
    if (!row) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setSlide(shownRef.current && !reduce);
    shownRef.current = true;
    setBox({ top: row.offsetTop, height: row.offsetHeight });
    setActive(index);
  };

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 768px)");
    const onChange = () => {
      if (!query.matches) {
        hoverRef.current = null;
        focusRef.current = null;
        shownRef.current = false;
        setSlide(false);
        setActive(null);
        return;
      }
      const index = focusRef.current;
      if (index === null) return;
      const row = rowsRef.current?.querySelectorAll<HTMLElement>("[data-project-row]")[index];
      if (!row) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setSlide(shownRef.current && !reduce);
      shownRef.current = true;
      setBox({ top: row.offsetTop, height: row.offsetHeight });
      setActive(index);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const count = String(projects.length).padStart(2, "0");

  return (
    <section data-selected-work className="bg-bg pt-12 pb-16 text-ink md:pt-16 md:pb-24">
      <div className="mb-5 flex items-baseline gap-4 px-4 md:mb-6 md:px-6">
        <h2 className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted uppercase">
          Selected work
        </h2>
        <p className="text-[13px] leading-[1.1] tracking-[0.02em] text-muted">{count}</p>
      </div>

      <div
        ref={rowsRef}
        className={`relative border-b ${hairline}`}
        onPointerOver={(event) => {
          if (!fillEnabled()) return;
          const row = (event.target as HTMLElement).closest<HTMLElement>("[data-project-row]");
          if (!row || !rowsRef.current?.contains(row)) return;
          const index = Number(row.dataset.index);
          if (hoverRef.current === index) return;
          hoverRef.current = index;
          sync(index);
        }}
        onPointerLeave={() => {
          hoverRef.current = null;
          sync(focusRef.current);
        }}
        onFocus={(event) => {
          const row = (event.target as HTMLElement).closest<HTMLElement>("[data-project-row]");
          if (!row) return;
          focusRef.current = Number(row.dataset.index);
          if (!fillEnabled()) {
            clearFill();
            return;
          }
          sync(hoverRef.current ?? focusRef.current);
        }}
        onBlur={(event) => {
          const next = event.relatedTarget;
          if (next instanceof Node && rowsRef.current?.contains(next)) return;
          focusRef.current = null;
          sync(hoverRef.current);
        }}
      >
        <div>
          {projects.map((project, index) => (
            <ProjectRow
              key={project.slug}
              project={project}
              index={index}
              active={active === index}
              interactive
            />
          ))}
        </div>

        <div
          aria-hidden
          data-project-fill
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 overflow-hidden bg-cream [--accent-on-cream:#A87A1F] motion-reduce:transition-none max-md:hidden [@media(hover:none)]:hidden ${
            slide
              ? "transition-[transform,height,opacity] duration-[250ms] ease-out"
              : "transition-opacity duration-[250ms] ease-out"
          } ${active === null ? "opacity-0" : "opacity-100"}`}
          style={{ transform: `translateY(${box.top}px)`, height: box.height }}
        >
          <div
            className={
              slide
                ? "transition-transform duration-[250ms] ease-out motion-reduce:transition-none"
                : ""
            }
            style={{ transform: `translateY(${-box.top}px)` }}
          >
            {projects.map((project, index) => (
              <ProjectRow
                key={project.slug}
                project={project}
                index={index}
                active={active === index}
                interactive={false}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectRow({
  project,
  index,
  active,
  interactive,
}: {
  project: ProjectListItem;
  index: number;
  active: boolean;
  interactive: boolean;
}) {
  const number = String(index + 1).padStart(2, "0");
  const className = `group grid min-h-11 grid-cols-[56px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-t px-4 py-4 no-underline md:grid-cols-[2.75rem_minmax(0,1fr)_auto_auto] md:gap-x-8 md:px-6 md:py-6 ${
    interactive ? `${hairline} text-ink scroll-mt-20 ${focusRing}` : "border-transparent text-bg"
  }`;

  const body = (
    <>
      <Image
        src={project.image}
        alt=""
        width={56}
        height={56}
        sizes="56px"
        className="col-start-1 row-span-2 size-14 object-cover grayscale md:hidden"
      />
      <span className="col-start-2 flex min-w-0 items-start gap-3 pr-4 md:contents md:pr-0">
        <span className="pt-2 text-[13px] leading-[1.1] tracking-[0.02em] md:self-center md:pt-0">
          {number}
        </span>
        <span className="name min-w-0 flex-1 font-serif text-[clamp(36px,9vw,40px)] leading-[0.95] tracking-[-0.03em] lowercase transition-transform duration-[250ms] ease-out md:self-center md:text-[clamp(56px,5vw,72px)] md:group-data-active:translate-x-3 motion-reduce:transition-none motion-reduce:md:group-data-active:translate-x-0">
          {project.title}
        </span>
      </span>
      <span className="col-start-2 flex items-center justify-between gap-3 md:contents">
        <span className="text-[13px] leading-[1.1] tracking-[0.02em] uppercase md:self-center">
          {project.type} · {project.year}
        </span>
        <span
          aria-hidden
          className={`text-[18px] leading-none md:self-center ${
            interactive
              ? "text-accent md:opacity-0"
              : "text-[var(--accent-on-cream)] md:translate-x-3 md:opacity-0 md:transition-[transform,opacity] md:duration-[250ms] md:ease-out md:group-data-active:translate-x-0 md:group-data-active:opacity-100 motion-reduce:md:translate-x-0 motion-reduce:md:transition-none"
          }`}
        >
          ↗
        </span>
      </span>
    </>
  );

  if (!interactive) {
    return (
      <div className={className} data-active={active ? "" : undefined}>
        {body}
      </div>
    );
  }

  return (
    <Link
      href={`/work/${project.slug}`}
      prefetch
      data-project-row
      data-index={index}
      data-active={active ? "" : undefined}
      className={className}
    >
      {body}
    </Link>
  );
}
