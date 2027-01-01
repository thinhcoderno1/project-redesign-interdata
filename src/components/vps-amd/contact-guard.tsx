"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./contact-guard.module.css";

/**
 * Hides the site-wide floating contact buttons while its content is on screen,
 * at the widths where they would cover it (see the stylesheet).
 */
export function ContactGuard({ children }: { children: ReactNode }) {
  const area = useRef<HTMLDivElement>(null);
  // Starts true so the buttons do not flash over the content on load.
  const [inView, setInView] = useState(true);
  useEffect(() => {
    let observer: IntersectionObserver | undefined;
    const observe = () => {
      observer?.disconnect();
      // What is behind the sticky site header does not count as visible.
      const header =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--site-header-height",
          ),
        ) || 0;
      observer = new IntersectionObserver(
        (entries) => setInView(entries[entries.length - 1].isIntersecting),
        { rootMargin: `-${header}px 0px 0px` },
      );
      observer.observe(area.current!);
    };
    observe();
    window.addEventListener("resize", observe);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", observe);
    };
  }, []);
  return (
    <div ref={area} className={styles.guard} data-in-view={inView}>
      {children}
    </div>
  );
}
