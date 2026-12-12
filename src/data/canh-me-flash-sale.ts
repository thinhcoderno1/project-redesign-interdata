import type { PricingPeriod } from "@/lib/canh-me-pricing";
import type { TimedSaleRelease } from "@/lib/flash-sale";
import {
  flashSale1212EndsAt,
  flashSale1212FirstEndsAt,
  flashSale1212SecondStartsAt,
  flashSale1212StartsAt,
} from "./promotions";

export const canhMeSaleSlots = [
  {
    label: "11h",
    startsAt: flashSale1212StartsAt,
    endsAt: flashSale1212FirstEndsAt,
  },
  {
    label: "15h",
    startsAt: flashSale1212SecondStartsAt,
    endsAt: flashSale1212EndsAt,
  },
] as const;

export type CanhMeFixedPricePlanId = "amd" | "platinum" | "gold" | "vibe";
export type CanhMeVpsDiscount = 68 | 60;

export type CanhMeSaleOffers = {
  fixedPrice: {
    cycleMonths: number;
    quantity: string;
    soldOut: boolean;
    plans: Record<CanhMeFixedPricePlanId, { specs: string; code?: string }>;
  };
  vps?: Record<CanhMeVpsDiscount, string>;
  amd?: Partial<
    Record<PricingPeriod, { discount: number; ssd: number; code: string }>
  >;
};

export type CanhMeSaleRelease = TimedSaleRelease & {
  offers: CanhMeSaleOffers | null;
};
