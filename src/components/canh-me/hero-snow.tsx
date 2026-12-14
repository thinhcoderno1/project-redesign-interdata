"use client";

import { useEffect } from "react";

export function CanhMeHeroSnow() {
  useEffect(() => {
    const hero = document.getElementById("canh-me-hero");
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!hero || !header) return;

    let frame: number | null = null;
    const update = () => {
      frame = null;
      const heroBounds = hero.getBoundingClientRect();
      const visibleHeight = Math.max(
        0,
        heroBounds.bottom - header.getBoundingClientRect().bottom,
      );
      const extraHeight = visibleHeight > 0 ? heroBounds.height : 0;

      header.style.setProperty("--snowfall-extra-height", `${extraHeight}px`);
      header.style.setProperty(
        "--snowfall-clip-bottom",
        `${Math.max(0, extraHeight - visibleHeight)}px`,
      );
      header.style.setProperty(
        "--snowfall-time-scale",
        extraHeight ? "1.65" : "1",
      );
    };
    const scheduleUpdate = () => {
      if (frame === null) frame = window.requestAnimationFrame(update);
    };

    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(header);
    observer.observe(hero);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    update();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      if (frame !== null) window.cancelAnimationFrame(frame);
      header.style.removeProperty("--snowfall-extra-height");
      header.style.removeProperty("--snowfall-clip-bottom");
      header.style.removeProperty("--snowfall-time-scale");
    };
  }, []);

  return null;
}
