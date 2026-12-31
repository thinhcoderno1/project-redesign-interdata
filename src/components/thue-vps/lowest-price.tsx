"use client";

import type { ReactNode } from "react";
import { vpsLines } from "@/data/thue-vps";
import { formatPrice, lowestPrice } from "@/lib/vps-plan-price";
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
  if (vpsLines.some(({ key }) => !plans[key])) return fallback;
  // A line without stock has no price of its own.
  const prices = vpsLines.flatMap(({ key }) => lowestPrice(plans[key]!) ?? []);
  if (!prices.length) return fallback;
  return `${before}${formatPrice(Math.min(...prices))}${after}`;
}
