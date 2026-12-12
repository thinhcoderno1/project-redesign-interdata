"use client";

import { useTimedSaleRelease } from "@/components/shared/use-timed-sale-release";
import type { FlashSaleRelease } from "@/data/black-friday-flash-sale";

export function useFlashSaleRelease() {
  return useTimedSaleRelease<FlashSaleRelease>("/api/black-friday-flash-sale/");
}
