"use client";

import type { ReactNode } from "react";
import { formatPrice, lowestOverall } from "@/lib/vps-plan-price";
import { useSelection } from "./selection";

/** Cheapest VPS price; renders the fallback until every line has loaded. */
export function LowestPrice({
  before,
  after,
  fallback = null,
  className,
}: {
  before: string;
  after: string;
  fallback?: ReactNode;
  /** Wraps the price in a span, which the fallback does not get. */
  className?: string;
}) {
  const { plans } = useSelection();
  const lowest = lowestOverall(plans);
  if (lowest === null) return fallback;
  const text = `${before}${formatPrice(lowest)}${after}`;
  return className ? <span className={className}>{text}</span> : text;
}
