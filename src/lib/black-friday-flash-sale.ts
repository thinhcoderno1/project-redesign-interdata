import "server-only";

import {
  blackFridayFlashSale,
  blackFridayFlashSaleUpcomingDates,
} from "@/data/black-friday";
import {
  blackFridayFlashSaleFreeOffers,
  blackFridayFlashSaleGroups,
  type FlashSaleOfferId,
  type FlashSaleRelease,
  type PublishedFlashSaleOffer,
} from "@/data/black-friday-flash-sale";
import { getFlashSaleState } from "./flash-sale";

const platinumVpsStoreUrl =
  "https://support.interdata.vn/index.php?rp=/store/vps-platinum-viettel-hcm";
const platinumCloudStoreUrl =
  "https://support.interdata.vn/index.php?rp=/store/platinum-g2-cloud";
const vpsFlashSaleSpecs = "1 vCore - 2GB RAM - 20GB SSD";
const platinumSpecsLimit = "Tối đa 4 vCPU - 8GB RAM - 80GB SSD";
const vpsFlashSaleCycle = "3–12 tháng";

const openingRoundOffers: Record<
  FlashSaleOfferId,
  Omit<PublishedFlashSaleOffer, "code"> & { code?: string }
> = {
  freeAmd: {
    code: "CYBER26-VPS-QO7LFREE",
    checkoutHref: "https://support.interdata.vn/index.php?rp=/store/amd-g3-vps",
    specs: vpsFlashSaleSpecs,
    cycle: vpsFlashSaleCycle,
  },
  freePlatinum: {
    code: "CYBER26-VPS-ZI4CFREE",
    checkoutHref: platinumVpsStoreUrl,
    specs: vpsFlashSaleSpecs,
    cycle: vpsFlashSaleCycle,
  },
  free: {
    code: "CYBER26-DOMAIN-TE8YFREE",
    checkoutHref: "https://support.interdata.vn/cart.php?a=add&domain=register",
    cycle: "1 năm",
  },
  vps99: {
    code: "CYBER26-VPS-CK5O1L99",
    checkoutHref: platinumVpsStoreUrl,
    specs: vpsFlashSaleSpecs,
    cycle: vpsFlashSaleCycle,
  },
  vps70: {
    code: "CYBER26-VPS-WU2J9A70",
    checkoutHref: platinumVpsStoreUrl,
    specs: platinumSpecsLimit,
    cycle: vpsFlashSaleCycle,
  },
  vps60: {
    code: "CYBER26-VPS-WK3J8Q60",
    checkoutHref: platinumVpsStoreUrl,
    specs: platinumSpecsLimit,
    cycle: vpsFlashSaleCycle,
  },
  cloud61: {
    checkoutHref: platinumCloudStoreUrl,
    specs: "2 vCPU - 2GB RAM - 30GB SSD",
  },
  cloud51: {
    checkoutHref: platinumCloudStoreUrl,
    specs: "2 vCPU - 4GB RAM - 50GB SSD",
  },
  cloud41: {
    checkoutHref: platinumCloudStoreUrl,
    specs: "4 vCPU - 8GB RAM - 80GB SSD",
  },
};

const visibleOfferIds = [
  ...blackFridayFlashSaleFreeOffers.map(({ id }) => id),
  ...blackFridayFlashSaleGroups.flatMap(({ offers }) =>
    offers.map(({ id }) => id),
  ),
];
const visibleOffers = Object.fromEntries(
  visibleOfferIds.flatMap((id) => {
    const { code, ...details } = openingRoundOffers[id];
    return code ? [[id, { ...details, code }] as const] : [];
  }),
);

export function getBlackFridayFlashSaleRelease(
  now = Date.now(),
): FlashSaleRelease {
  const startsAt = blackFridayFlashSale.startsAt ?? "";
  const start = Date.parse(startsAt);
  const nextStartsAt =
    blackFridayFlashSaleUpcomingDates.find(
      (date) => Date.parse(date) > start,
    ) ?? null;
  const live =
    blackFridayFlashSale.mode === "preview"
      ? /(?:Z|[+-]\d{2}:\d{2})$/.test(startsAt) && now >= start
      : getFlashSaleState(blackFridayFlashSale, now).phase === "live";
  const nextRound = live && nextStartsAt && now >= Date.parse(nextStartsAt);
  return {
    serverNow: now,
    startsAt: nextRound ? nextStartsAt : startsAt,
    nextStartsAt: nextRound ? null : nextStartsAt,
    status: live ? "live" : "upcoming",
    offers: live && !nextRound ? visibleOffers : {},
  };
}
