"use client";

import { Flip } from "gsap/Flip";
import { gsap } from "@/lib/gsap";
import { beginCaseHandoff, endCaseHandoff } from "@/lib/case-handoff";

gsap.registerPlugin(Flip);

const MOVE = 0.7;
const CROSS = MOVE * 0.4;

type HeroCaseTransition = {
  title: string;
  frame: HTMLElement;
  image: HTMLImageElement;
  titleEl: HTMLElement;
  navigate: () => void;
};

let running = false;

function ensureStyles() {
  let style = document.getElementById("hero-case-transition");
  if (!style) {
    style = document.createElement("style");
    style.id = "hero-case-transition";
    document.head.append(style);
  }
  style.textContent = `
    html[data-hero-case] [data-case-cover],
    html[data-hero-case] [data-case-title],
    html[data-hero-case] [data-hero-frame],
    html[data-hero-case] [data-hero-title] { visibility: hidden; }
    html[data-hero-case] header.sticky { opacity: 1; }
    html[data-hero-fade="all"] [data-count],
    html[data-hero-fade="all"] [data-hero-thumbs],
    html[data-hero-fade="all"] [aria-label="Previous project"],
    html[data-hero-fade="all"] [aria-label="Next project"] {
      opacity: 0;
      transition: opacity 0.2s linear;
    }
    html[data-hero-case="fade"] main { opacity: 0; transition: opacity 150ms linear; }
  `;
}

/**
 * GSAP Flip on a fixed overlay, then router.push.
 * The overlay lives outside the page, so the App Router can swap underneath
 * while Flip reads the case page's real cover and title boxes.
 * The flying title is painted in its end layout and only translated and scaled,
 * so the line breaks never reflow and the type stays inside the start and end boxes.
 */
export function playHeroCaseTransition(options: HeroCaseTransition) {
  if (running) return;
  running = true;
  ensureStyles();

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    fadeThrough(options.navigate);
    return;
  }

  beginCaseHandoff();
  document.documentElement.dataset.heroCase = "hold";
  document.documentElement.dataset.heroFade = "all";

  const overlay = document.createElement("div");
  overlay.dataset.heroCaseOverlay = "";
  overlay.setAttribute("aria-hidden", "true");
  overlay.style.cssText = "position:fixed;inset:0;z-index:40;pointer-events:auto;";

  const photo = buildPhoto(options.frame, options.image);
  const startTitle = buildTitle(options.titleEl, cloneStartVisual(options.titleEl));
  const titles = [startTitle];
  overlay.append(photo, startTitle);
  document.body.append(overlay);

  let closed = false;
  const finish = () => {
    if (closed) return;
    closed = true;
    running = false;
    Flip.killFlipsOf(photo);
    gsap.killTweensOf([
      photo,
      photo.querySelector("img"),
      photo.querySelector("[data-hero-case-veil]"),
      ...titles,
    ]);
    window.removeEventListener("popstate", onPop);
    overlay.remove();
    delete document.documentElement.dataset.heroCase;
    delete document.documentElement.dataset.heroFade;
    endCaseHandoff();
  };
  const onPop = () => finish();
  window.addEventListener("popstate", onPop);

  options.navigate();

  void waitForCase()
    .then((target) => {
      if (closed) return;
      const endTitle = buildTitle(target.title, target.title.textContent ?? options.title);
      titles.push(endTitle);
      overlay.append(endTitle);
      document.documentElement.dataset.heroCase = "move";

      const from = startTitle.getBoundingClientRect();
      const to = endTitle.getBoundingClientRect();
      const cross = lineCount(startTitle) !== lineCount(target.title);
      let pending = 2;
      const done = () => {
        if (--pending === 0) finish();
      };

      Flip.fit(photo, target.cover, {
        duration: MOVE,
        ease: "power3.inOut",
        absolute: true,
        scale: false,
        onComplete: done,
      });
      gsap.to(photo.querySelector("img"), {
        scale: 1,
        duration: MOVE,
        ease: "power3.inOut",
      });
      const veil = photo.querySelector("[data-hero-case-veil]");
      if (veil) gsap.to(veil, { autoAlpha: 0, duration: MOVE, ease: "power3.inOut" });

      endTitle.dataset.heroCaseTitle = "end";
      startTitle.dataset.heroCaseTitle = "start";
      flyTitle(endTitle, from, to, cross ? 0 : 1, done);
      if (cross) {
        gsap.to(endTitle, { opacity: 1, duration: CROSS, ease: "none" });
        flyTitle(startTitle, from, to, 1);
        gsap.to(startTitle, { opacity: 0, duration: CROSS, ease: "none" });
      } else {
        gsap.set(startTitle, { autoAlpha: 0 });
      }
    })
    .catch(() => finish());
}

function flyTitle(
  el: HTMLElement,
  from: DOMRect,
  to: DOMRect,
  opacity: number,
  onComplete?: () => void,
) {
  const origin = el.getBoundingClientRect();
  gsap.set(el, {
    transformOrigin: "top left",
    x: from.left - origin.left,
    y: from.top - origin.top,
    scale: origin.width > 0 ? from.width / origin.width : 1,
    opacity,
  });
  gsap.to(el, {
    x: to.left - origin.left,
    y: to.top - origin.top,
    scale: origin.width > 0 ? to.width / origin.width : 1,
    duration: MOVE,
    ease: "power3.inOut",
    onComplete,
  });
}

function fadeThrough(navigate: () => void) {
  beginCaseHandoff();
  document.documentElement.dataset.heroCase = "fade";
  window.setTimeout(() => {
    navigate();
    void waitForCase()
      .then(
        () =>
          new Promise((resolve) => {
            requestAnimationFrame(() => requestAnimationFrame(resolve));
          }),
      )
      .finally(() => {
        running = false;
        delete document.documentElement.dataset.heroCase;
        endCaseHandoff();
      });
  }, 150);
}

function buildPhoto(frame: HTMLElement, image: HTMLImageElement) {
  const rect = frame.getBoundingClientRect();
  const photo = document.createElement("div");
  photo.dataset.heroCasePhoto = "";
  photo.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;overflow:hidden;z-index:2;pointer-events:none;`;

  const img = document.createElement("img");
  img.src = image.currentSrc || image.src;
  img.alt = "";
  const scale = readScale(image);
  img.style.cssText = `position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(${scale});`;
  photo.append(img);

  const sourceVeil = image.closest("[data-hero-card]")?.querySelector("div");
  if (sourceVeil) {
    const veil = sourceVeil.cloneNode(true) as HTMLElement;
    veil.dataset.heroCaseVeil = "";
    photo.append(veil);
  }
  return photo;
}

function buildTitle(source: HTMLElement, content: string | Node) {
  const rect = source.getBoundingClientRect();
  const cs = getComputedStyle(source);
  const el = document.createElement("div");
  el.dataset.heroCaseTitle = "";
  el.style.cssText = [
    "position:fixed",
    "margin:0",
    "box-sizing:border-box",
    "z-index:3",
    "pointer-events:none",
    "transform-origin:top left",
    `left:${rect.left}px`,
    `top:${rect.top}px`,
    `width:${rect.width}px`,
    `padding:${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`,
    `font-family:${cs.fontFamily}`,
    `font-size:${cs.fontSize}`,
    `font-weight:${cs.fontWeight}`,
    `font-style:${cs.fontStyle}`,
    `line-height:${cs.lineHeight}`,
    `letter-spacing:${cs.letterSpacing}`,
    `text-align:${cs.textAlign}`,
    `text-transform:${cs.textTransform}`,
    `text-shadow:${cs.textShadow}`,
    `color:${cs.color}`,
    `text-wrap:${cs.getPropertyValue("text-wrap") || "wrap"}`,
    `white-space:${cs.whiteSpace}`,
  ].join(";");
  if (typeof content === "string") el.textContent = content;
  else el.append(content);
  return el;
}

function cloneStartVisual(titleEl: HTMLElement) {
  const visual = titleEl.querySelector("[aria-hidden='true']");
  const fragment = document.createDocumentFragment();
  if (!visual) {
    fragment.append(document.createTextNode(titleEl.textContent ?? ""));
    return fragment;
  }
  const holder = document.createElement("div");
  holder.innerHTML = visual.innerHTML;
  holder.querySelectorAll<HTMLElement>("span").forEach((node) => {
    node.style.transform = "none";
    node.style.opacity = "1";
  });
  while (holder.firstChild) fragment.append(holder.firstChild);
  return fragment;
}

function lineCount(el: HTMLElement) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = Array.from(range.getClientRects()).filter((rect) => rect.width > 1 && rect.height > 1);
  if (rects.length === 0) return 1;
  const threshold = Math.max(...rects.map((rect) => rect.height)) * 0.45;
  const tops = rects.map((rect) => rect.top).sort((a, b) => a - b);
  let lines = 1;
  let cursor = tops[0] ?? 0;
  for (const top of tops) {
    if (top - cursor > threshold) {
      lines += 1;
      cursor = top;
    }
  }
  return lines;
}

function readScale(image: HTMLElement) {
  const transform = getComputedStyle(image).transform;
  if (!transform || transform === "none") return 1;
  const scale = new DOMMatrix(transform).a;
  return Number.isFinite(scale) && scale > 0 ? scale : 1;
}

function waitForCase() {
  return new Promise<{ cover: HTMLElement; title: HTMLElement }>((resolve, reject) => {
    const started = performance.now();
    const tick = () => {
      const cover = document.querySelector<HTMLElement>("[data-case-cover]");
      const title = document.querySelector<HTMLElement>("[data-case-title]");
      const coverBox = cover?.getBoundingClientRect();
      const titleBox = title?.getBoundingClientRect();
      if (cover && title && coverBox && titleBox && coverBox.height > 40 && titleBox.height > 8) {
        resolve({ cover, title });
        return;
      }
      if (performance.now() - started > 2500) {
        reject(new Error("case layout"));
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}
