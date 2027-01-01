"use client";

import type { ReactNode } from "react";
import { formatPrice, lowestOverall } from "@/lib/vps-plan-price";
import { useSelection } from "./selection";

/** Cheapest VPS price; renders the fallback until every line has loaded. */
export function LowestPrice({
  before,
  after,
  fallback = null,
}: {
  before: string;
  after: string;
  fallback?: ReactNode;
}) {
  const { plans } = useSelection();
  const lowest = lowestOverall(plans);
  if (lowest === null) return fallback;
  return `${before}${formatPrice(lowest)}${after}`;
}
