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
} from "@/data/black-friday-flash-sale";
import { getFlashSaleState } from "./flash-sale";

const openingRoundCodes: Partial<Record<FlashSaleOfferId, string>> = {
  freeAmd: "CYBER26-VPS-QO7LFREE",
  freePlatinum: "CYBER26-VPS-ZI4CFREE",
  free: "CYBER26-DOMAIN-TE8YFREE",
  vps99: "CYBER26-VPS-CK5O1L99",
  vps70: "CYBER26-VPS-WU2J9A70",
  vps60: "CYBER26-VPS-WK3J8Q60",
};

const visibleOfferIds = [
  ...blackFridayFlashSaleFreeOffers.map(({ id }) => id),
  ...blackFridayFlashSaleGroups.flatMap(({ offers }) =>
    offers.map(({ id }) => id),
  ),
];
const visibleOffers = Object.fromEntries(
  visibleOfferIds.flatMap((id) => {
    const code = openingRoundCodes[id];
    return code ? [[id, { code }] as const] : [];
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
