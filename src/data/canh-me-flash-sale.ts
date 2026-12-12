import type { PricingPeriod } from "@/lib/canh-me-pricing";
import type { TimedSaleRelease } from "@/lib/flash-sale";
import {
  flashSale1212SecondStartsAt,
  flashSale1212StartsAt,
} from "./promotions";

export const canhMeSaleSlots = [
  { label: "11h", startsAt: flashSale1212StartsAt },
  { label: "15h", startsAt: flashSale1212SecondStartsAt },
] as const;

export type CanhMeFixedPricePlanId = "amd" | "platinum" | "gold" | "vibe";
export type CanhMeVpsDiscount = 68 | 60;

export type CanhMeSaleOffers = {
  fixedPrice: {
    cycleMonths: number;
    quantity: string;
    plans: Record<CanhMeFixedPricePlanId, { specs: string; code: string }>;
  };
  vps: Record<CanhMeVpsDiscount, string>;
  amd: Partial<
    Record<PricingPeriod, { discount: number; ssd: number; code: string }>
  >;
};

export type CanhMeSaleRelease = TimedSaleRelease & {
  offers: CanhMeSaleOffers | null;
};
