"use client";

import type { HTMLAttributes } from "react";
import { useExpired } from "@/lib/use-clock";

/** Hides its content once `endsAt` passes; null means no deadline. */
export function PromotionExpiry({
  as: Tag,
  endsAt,
  ...props
}: HTMLAttributes<HTMLElement> & {
  as: "section" | "div" | "ul" | "li";
  endsAt: number | null;
}) {
  const expired = useExpired(endsAt);
  // PromotionExpiryScript may set `hidden` before React hydrates.
  return (
    <Tag
      {...props}
      data-ends-at={endsAt ?? undefined}
      hidden={expired}
      suppressHydrationWarning
    />
  );
}

const hideExpired = `(function(){var root=document.currentScript.parentElement;[root].concat(Array.from(root.querySelectorAll("[data-ends-at]"))).forEach(function(el){var end=el.getAttribute("data-ends-at");if(end&&Date.now()>=Number(end))el.hidden=true})})()`;

/**
 * Hides expired offers before first paint, even when the HTML is cached or
 * static. Must be the last child of the outermost PromotionExpiry.
 */
export function PromotionExpiryScript() {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: hideExpired }}
    />
  );
}
