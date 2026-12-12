"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function VisibleDecoration({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const decoration = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = decoration.current;
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-motion-visible", entry.isIntersecting);
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={decoration} className={className} aria-hidden="true">
      {children}
    </div>
  );
}
