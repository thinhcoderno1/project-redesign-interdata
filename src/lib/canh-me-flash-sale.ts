import "server-only";

import {
  canhMeSaleSlots,
  type CanhMeSaleOffers,
  type CanhMeSaleRelease,
  type CanhMeVpsDiscount,
} from "@/data/canh-me-flash-sale";

const [morning, afternoon] = canhMeSaleSlots;
const fixedPriceSpecs = "2 vCPU - 2 GB RAM - 30 GB SSD";
const vibeSpecs = "2 vCPU - 4 GB RAM - 30 GB SSD";
const morningFixedPrice = {
  cycleMonths: 3,
  quantity: "01 suất/mã",
  soldOut: true,
  plans: {
    amd: { specs: fixedPriceSpecs },
    platinum: { specs: fixedPriceSpecs },
    gold: { specs: fixedPriceSpecs },
    vibe: { specs: vibeSpecs },
  },
} satisfies CanhMeSaleOffers["fixedPrice"];

const afternoonFixedPrice = {
  ...morningFixedPrice,
  soldOut: false,
  plans: {
    amd: { specs: fixedPriceSpecs, code: "FLASHSALE26-AMD12K" },
    platinum: { specs: fixedPriceSpecs, code: "FLASHSALE26-PLA12K" },
    gold: { specs: fixedPriceSpecs, code: "FLASHSALE26-GOLD12K" },
    vibe: { specs: vibeSpecs, code: "FLASHSALE26-VIBE12K" },
  },
} satisfies CanhMeSaleOffers["fixedPrice"];

const amdBenefits = {
  annually: { discount: 10, ssd: 10 },
  biennially: { discount: 15, ssd: 30 },
  triennially: { discount: 20, ssd: 50 },
};

const codesBySlot = {
  "11h": {
    vps: { 68: "VPS68-FLASHDAY2026", 60: "VPS60-FLASHDAY2026" },
    amd: {
      annually: "VPS10-INTERDAY2026",
      biennially: "VPS15-INTERDAY2026",
      triennially: "VPS20-INTERDAY2026",
    },
  },
  "15h": {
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
    vps: Record<CanhMeVpsDiscount, string>;
    amd: Record<keyof typeof amdBenefits, string>;
  }
>;

export function getCanhMeSaleRelease(
  serverNow = Date.now(),
): CanhMeSaleRelease {
  const schedule = { serverNow, endsAt: afternoon.endsAt };
  if (serverNow < Date.parse(morning.startsAt)) {
    return {
      ...schedule,
      startsAt: morning.startsAt,
      nextStartsAt: afternoon.startsAt,
      status: "upcoming",
      offers: null,
    };
  }
  if (serverNow >= Date.parse(afternoon.endsAt)) {
    return {
      ...schedule,
      startsAt: afternoon.startsAt,
      nextStartsAt: null,
      status: "ended",
      offers: null,
    };
  }

  const isMorning = serverNow < Date.parse(afternoon.startsAt);
  if (isMorning && serverNow >= Date.parse(morning.endsAt)) {
    return {
      ...schedule,
      startsAt: afternoon.startsAt,
      nextStartsAt: null,
      status: "upcoming",
      offers: { fixedPrice: morningFixedPrice },
    };
  }

  const slot = isMorning ? morning : afternoon;
  const { vps, amd } = codesBySlot[slot.label];
  return {
    ...schedule,
    startsAt: slot.startsAt,
    nextStartsAt: isMorning ? afternoon.startsAt : null,
    ...(isMorning && { nextTransitionAt: morning.endsAt }),
    status: "live",
    offers: {
      fixedPrice: isMorning ? morningFixedPrice : afternoonFixedPrice,
      vps,
      amd: {
        annually: { ...amdBenefits.annually, code: amd.annually },
        biennially: { ...amdBenefits.biennially, code: amd.biennially },
        triennially: { ...amdBenefits.triennially, code: amd.triennially },
      },
    },
  };
}
