"use client";

import { useEffect } from "react";

/**
 * Sections with `content-visibility: auto` keep an estimated height until they
 * are first drawn, which would make in-page links stop at the wrong place.
 * Once the page has loaded, lay them out one at a time while the browser is idle.
 */
export function RenderWhenIdle({ targets }: { targets: string }) {
  useEffect(() => {
    if (!CSS.supports("content-visibility", "auto")) return;
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(targets),
    );
    const idle = "requestIdleCallback" in window;
    let pending = 0;

    const renderNext = () => {
      const section = sections.shift();
      if (!section) return;
      section.style.contentVisibility = "visible";
      schedule();
    };
    const schedule = () => {
      pending = idle
        ? window.requestIdleCallback(renderNext, { timeout: 500 })
        : window.setTimeout(renderNext, 100);
    };

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });
    return () => {
      window.removeEventListener("load", schedule);
      if (idle) window.cancelIdleCallback(pending);
      else window.clearTimeout(pending);
    };
  }, [targets]);

  return null;
}
