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
const eveningVpsFlashSaleSpecs = "2 vCore - 2GB RAM - 30GB SSD";
const platinumSpecsLimit = "Tối đa 4 vCPU - 8GB RAM - 80GB SSD";
const vpsFlashSaleCycle = "3–12 tháng";

const offerDetails: Record<
  FlashSaleOfferId,
  Omit<PublishedFlashSaleOffer, "code">
> = {
  freeAmd: {
    checkoutHref: "https://support.interdata.vn/index.php?rp=/store/amd-g3-vps",
    specs: vpsFlashSaleSpecs,
    cycle: vpsFlashSaleCycle,
  },
  freePlatinum: {
    checkoutHref: platinumVpsStoreUrl,
    specs: vpsFlashSaleSpecs,
    cycle: vpsFlashSaleCycle,
  },
  free: {
    checkoutHref: "https://support.interdata.vn/cart.php?a=add&domain=register",
    cycle: "1 năm",
  },
  vps99: {
    checkoutHref: platinumVpsStoreUrl,
    specs: vpsFlashSaleSpecs,
    cycle: vpsFlashSaleCycle,
  },
  vps70: {
    checkoutHref: platinumVpsStoreUrl,
    specs: platinumSpecsLimit,
    cycle: vpsFlashSaleCycle,
  },
  vps60: {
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

type RoundOffer = Pick<PublishedFlashSaleOffer, "code" | "specs">;
type RoundOffers = Partial<Record<FlashSaleOfferId, RoundOffer>>;

const offersByRoundStart: Partial<Record<string, RoundOffers>> = {
  "2026-11-30T15:00:00+07:00": {
    freeAmd: { code: "CYBER26-VPS-QO7LFREE" },
    freePlatinum: { code: "CYBER26-VPS-ZI4CFREE" },
    free: { code: "CYBER26-DOMAIN-TE8YFREE" },
    vps99: { code: "CYBER26-VPS-CK5O1L99" },
    vps70: { code: "CYBER26-VPS-WU2J9A70" },
    vps60: { code: "CYBER26-VPS-WK3J8Q60" },
  },
  "2026-11-30T20:00:00+07:00": {
    freeAmd: { code: "BFCYBER26-VPS-QLCOOA0D", specs: eveningVpsFlashSaleSpecs },
    freePlatinum: {
      code: "BFCYBER26-VPS-WK3JB0D",
      specs: eveningVpsFlashSaleSpecs,
    },
    free: { code: "CYBERFLASH26-MO5LAC0D" },
    vps99: { code: "BFCYBER26-VPS-ER3U8W99", specs: eveningVpsFlashSaleSpecs },
    vps70: { code: "BFCYBER26-VPS-VA6Q4P70" },
    vps60: { code: "BFCYBER26-VPS-QE4M8O60" },
  },
};

const visibleOfferIds = [
  ...blackFridayFlashSaleFreeOffers.map(({ id }) => id),
  ...blackFridayFlashSaleGroups.flatMap(({ offers }) =>
    offers.map(({ id }) => id),
  ),
];

export function getBlackFridayFlashSaleRelease(
  now = Date.now(),
): FlashSaleRelease {
  const startsAt = blackFridayFlashSale.startsAt ?? "";
  const endsAt = blackFridayFlashSale.endsAt;
  const start = Date.parse(startsAt);
  const nextStartsAt =
    blackFridayFlashSaleUpcomingDates.find(
      (date) => Date.parse(date) > start,
    ) ?? null;
  const ended =
    blackFridayFlashSale.mode !== "hidden" && now >= Date.parse(endsAt ?? "");
  const live =
    !ended &&
    (blackFridayFlashSale.mode === "preview"
      ? /(?:Z|[+-]\d{2}:\d{2})$/.test(startsAt) && now >= start
      : getFlashSaleState(blackFridayFlashSale, now).phase === "live");
  const nextRound =
    (live || ended) && nextStartsAt && now >= Date.parse(nextStartsAt);
  const roundStartsAt = nextRound ? nextStartsAt : startsAt;
  const roundOffers = live ? offersByRoundStart[roundStartsAt] : undefined;
  return {
    serverNow: now,
    startsAt: roundStartsAt,
    nextStartsAt: nextRound ? null : nextStartsAt,
    endsAt,
    status: ended ? "ended" : live ? "live" : "upcoming",
    offers: roundOffers
      ? Object.fromEntries(
          visibleOfferIds.flatMap((id) => {
            const offer = roundOffers[id];
            return offer ? [[id, { ...offerDetails[id], ...offer }]] : [];
          }),
        )
      : {},
  };
}
