import "server-only";

import {
  canhMeSaleSlots,
  type CanhMeFixedPricePlanId,
  type CanhMeSaleRelease,
  type CanhMeVpsDiscount,
} from "@/data/canh-me-flash-sale";
import { flashSale1212EndsAt } from "@/data/promotions";

const [morning, afternoon] = canhMeSaleSlots;
const fixedPriceSpecs = "2 vCPU - 2 GB RAM - 30 GB SSD";
const vibeSpecs = "2 vCPU - 4 GB RAM - 30 GB SSD";
const amdBenefits = {
  annually: { discount: 10, ssd: 10 },
  biennially: { discount: 15, ssd: 30 },
  triennially: { discount: 20, ssd: 50 },
};

const codesBySlot = {
  "11h": {
    fixedPrice: {
      amd: "AMD12K-FLASH26",
      platinum: "PLA12K-FLASH26",
      gold: "GOLD12K-FLASH26",
      vibe: "VIBE12K-FLASH26",
    },
    vps: { 68: "VPS68-FLASHDAY2026", 60: "VPS60-FLASHDAY2026" },
    amd: {
      annually: "VPS10-INTERDAY2026",
      biennially: "VPS15-INTERDAY2026",
      triennially: "VPS20-INTERDAY2026",
    },
  },
  "15h": {
    fixedPrice: {
      amd: "FLASHSALE26-AMD12K",
      platinum: "FLASHSALE26-PLA12K",
      gold: "FLASHSALE26-GOLD12K",
      vibe: "FLASHSALE26-VIBE12K",
    },
    vps: { 68: "FLASHDAY2026-VPS68", 60: "FLASHDAY2026-VPS60" },
    amd: {
      annually: "INTERDAY26-VPS10",
      biennially: "INTERDAY26-VPS15",
      triennially: "INTERDAY26-VPS20",
    },
  },
} satisfies Record<
  (typeof canhMeSaleSlots)[number]["label"],
  {
    fixedPrice: Record<CanhMeFixedPricePlanId, string>;
    vps: Record<CanhMeVpsDiscount, string>;
    amd: Record<keyof typeof amdBenefits, string>;
  }
>;

export function getCanhMeSaleRelease(
  serverNow = Date.now(),
): CanhMeSaleRelease {
  const schedule = { serverNow, endsAt: flashSale1212EndsAt };
  if (serverNow < Date.parse(morning.startsAt)) {
    return {
      ...schedule,
      startsAt: morning.startsAt,
      nextStartsAt: afternoon.startsAt,
      status: "upcoming",
      offers: null,
    };
  }
  if (serverNow >= Date.parse(flashSale1212EndsAt)) {
    return {
      ...schedule,
      startsAt: afternoon.startsAt,
      nextStartsAt: null,
      status: "ended",
      offers: null,
    };
  }

  const slot = serverNow < Date.parse(afternoon.startsAt) ? morning : afternoon;
  const { fixedPrice, vps, amd } = codesBySlot[slot.label];
  return {
    ...schedule,
    startsAt: slot.startsAt,
    nextStartsAt: slot === morning ? afternoon.startsAt : null,
    status: "live",
    offers: {
      fixedPrice: {
        cycleMonths: 3,
        quantity: "01 suất/mã",
        plans: {
          amd: { specs: fixedPriceSpecs, code: fixedPrice.amd },
          platinum: { specs: fixedPriceSpecs, code: fixedPrice.platinum },
          gold: { specs: fixedPriceSpecs, code: fixedPrice.gold },
          vibe: { specs: vibeSpecs, code: fixedPrice.vibe },
        },
      },
      vps,
      amd: {
        annually: { ...amdBenefits.annually, code: amd.annually },
        biennially: { ...amdBenefits.biennially, code: amd.biennially },
        triennially: { ...amdBenefits.triennially, code: amd.triennially },
      },
    },
  };
}
