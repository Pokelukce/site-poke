"use client";

import { useEffect } from "react";

const INTERACTIVE_SELECTOR = [
  ".button",
  ".icon-button",
  ".upload-box",
  ".topbar-links a",
  ".brand",
  ".segmented-control a",
  ".social-links a",
  ".featured-social",
  ".streamer-card",
  ".clip-card",
  ".footer-links a",
  ".back-link",
].join(", ");

const REVEAL_SELECTOR = [
  ".section",
  ".schedule-list li",
  ".stats-grid article",
  ".streamer-card",
  ".clip-card",
  ".featured-social",
  ".auth-box",
].join(", ");

/**
 * Efeitos leves, sem biblioteca: brilho que segue o ponteiro, onda ao
 * clicar/tocar e entrada suave das secoes ao rolar a pagina.
 * Tudo e desligado quando o aparelho pede menos movimento.
 */
export function InteractiveEffects() {
  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      return;
    }

    const root = document.documentElement;
    root.classList.add("motion-ready");

    function findInteractive(target: EventTarget | null) {
      return target instanceof Element
        ? target.closest<HTMLElement>(INTERACTIVE_SELECTOR)
        : null;
    }

    function handlePointerMove(event: PointerEvent) {
      const element = findInteractive(event.target);
      if (!element) {
        return;
      }
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      element.style.setProperty("--my", `${event.clientY - rect.top}px`);
    }

    function handlePointerDown(event: PointerEvent) {
      const element = findInteractive(event.target);
      if (!element || element.getAttribute("aria-disabled") === "true") {
        return;
      }
      if (element instanceof HTMLButtonElement && element.disabled) {
        return;
      }

      const rect = element.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 2;
      const ripple = document.createElement("span");
      ripple.className = "click-ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
      element.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 700);
    }

    document.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("pointerdown", handlePointerDown, { passive: true });

    const revealItems = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    let observer: IntersectionObserver | null = null;

    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
      );
      revealItems.forEach((item, index) => {
        item.classList.add("reveal-item");
        item.style.setProperty("--reveal-delay", `${Math.min(index % 3, 2) * 70}ms`);
        observer?.observe(item);
      });
    } else {
      revealItems.forEach((item) => item.classList.add("is-visible"));
    }

    return () => {
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerdown", handlePointerDown);
      observer?.disconnect();
      root.classList.remove("motion-ready");
    };
  }, []);

  return null;
}
